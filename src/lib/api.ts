import { authClient } from "./auth-client";
import type {
  AdminAnalytics,
  AiRecommendationResponse,
  AppNotification,
  AuditLogEntry,
  Booking,
  BookingStatus,
  Category,
  CateringPackage,
  ContactInquiry,
  ContactInquiryCounts,
  ContactInquiryStatus,
  ContactInquiryTopic,
  CustomerAnalytics,
  EmbeddedMenuItem,
  ManagerAnalytics,
  ManagerApplication,
  ManagerApplicationPayload,
  ManagerApplicationStatus,
  NewsletterSubscriber,
  NewsletterSubscriberCounts,
  NewsletterSubscriberStatus,
  ManagerReplyTarget,
  PackageStatus,
  PaginatedResult,
  PaymentRecord,
  Review,
  SupportMessageVisibility,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketCounts,
  SupportTicketPriority,
  SupportTicketStatus,
  UserProfile,
  UserRole,
  UserStatus,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let cachedToken: { value: string; expiresAtMs: number } | null = null;

function parseJwtExpMs(token: string): number {
  try {
    const payloadSegment = token.split(".")[1];
    if (!payloadSegment) return 0;
    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64)) as { exp?: number };
    return typeof decoded.exp === "number" ? decoded.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearCachedToken(): void {
  cachedToken = null;
}

async function getClientBearerToken(): Promise<string | null> {
  if (typeof window === "undefined") {
    return null;
  }
  if (cachedToken && cachedToken.expiresAtMs - 30_000 > Date.now()) {
    return cachedToken.value;
  }
  try {
    const result = await authClient.token();
    const token = result.data?.token ?? null;
    if (token) {
      const expMs = parseJwtExpMs(token);
      cachedToken = {
        value: token,
        expiresAtMs: expMs > 0 ? expMs : Date.now() + 60_000,
      };
    } else {
      cachedToken = null;
    }
    return token;
  } catch {
    cachedToken = null;
    return null;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  token?: string | null;
  _retried?: boolean;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    auth = false,
    token: explicitToken,
    headers: customHeaders,
    _retried = false,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (auth || explicitToken) {
    const jwt = explicitToken ?? (await getClientBearerToken());
    if (jwt) {
      headers.set("Authorization", `Bearer ${jwt}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    cache: "no-store",
  });

  if (response.status === 401 && auth && !explicitToken && !_retried) {
    clearCachedToken();
    const freshJwt = await getClientBearerToken();
    if (freshJwt) {
      return apiRequest<T>(path, { ...options, _retried: true });
    }
  } else if (response.status === 401 && !explicitToken) {
    clearCachedToken();
  }

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { code?: string; message?: string };
  } | null;

  if (!response.ok || !json?.success) {
    throw new ApiError(
      json?.error?.message || `Request failed (${response.status})`,
      response.status,
      json?.error?.code || "REQUEST_FAILED"
    );
  }

  return json.data as T;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  users: {
    getMe: (token?: string | null) =>
      apiRequest<UserProfile>("/api/users/me", { auth: true, token }),
    updateMe: (payload: {
      name?: string;
      phone?: string;
      businessName?: string;
      businessDescription?: string;
      businessAddress?: string;
      businessImage?: string | null;
      image?: string | null;
    }) =>
      apiRequest<UserProfile>("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
    listAdmin: (params: {
      page?: number;
      limit?: number;
      role?: string;
      status?: string;
      search?: string;
    } = {}) =>
      apiRequest<PaginatedResult<UserProfile>>(
        `/api/admin/users${buildQuery(params)}`,
        { auth: true }
      ),
    updateRole: (userId: string, role: UserRole) =>
      apiRequest<UserProfile>(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ role }),
      }),
    updateStatus: (userId: string, status: UserStatus) =>
      apiRequest<UserProfile>(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      }),
  },

  categories: {
    list: (includeInactive = false) =>
      apiRequest<Category[]>(
        `/api/categories${buildQuery({ includeInactive: includeInactive ? "true" : undefined })}`,
        { auth: includeInactive }
      ),
    create: (payload: {
      name: string;
      description: string;
      imageUrl?: string;
      isActive?: boolean;
    }) =>
      apiRequest<Category>("/api/categories", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    update: (
      id: string,
      payload: Partial<{
        name: string;
        description: string;
        imageUrl?: string;
        isActive: boolean;
      }>
    ) =>
      apiRequest<Category>(`/api/categories/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      apiRequest<Category>(`/api/categories/${id}`, {
        method: "DELETE",
        auth: true,
      }),
  },

  packages: {
    search: (params: {
      search?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      eventType?: string;
      dietary?: string;
      sort?: "price_asc" | "price_desc" | "rating_desc" | "newest";
      page?: number;
      limit?: number;
      includeAll?: boolean;
      status?: PackageStatus;
    } = {}) =>
      apiRequest<PaginatedResult<CateringPackage>>(
        `/api/packages${buildQuery(params)}`,
        { auth: Boolean(params.includeAll) }
      ),
    getById: (id: string) => apiRequest<CateringPackage>(`/api/packages/${id}`),
    listMine: (params: { page?: number; limit?: number; status?: string } = {}) =>
      apiRequest<PaginatedResult<CateringPackage>>(
        `/api/packages/manager/mine${buildQuery(params)}`,
        { auth: true }
      ),
    create: (payload: {
      categoryId: string;
      title: string;
      slug?: string;
      description: string;
      coverImage: string;
      galleryImages?: string[];
      pricePerPerson: number;
      minGuests: number;
      maxGuests: number;
      eventTypes: string[];
      dietaryTags?: string[];
      menuItems: EmbeddedMenuItem[];
      status?: PackageStatus;
    }) =>
      apiRequest<CateringPackage>("/api/packages", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    update: (id: string, payload: Record<string, unknown>) =>
      apiRequest<CateringPackage>(`/api/packages/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean; id: string }>(`/api/packages/${id}`, {
        method: "DELETE",
        auth: true,
      }),
  },

  bookings: {
    getById: (id: string) =>
      apiRequest<Booking>(`/api/bookings/${id}`, { auth: true }),
    create: (payload: {
      packageId: string;
      eventDate: string;
      eventTime: string;
      eventType: string;
      venueAddress: string;
      guestCount: number;
      specialNotes?: string;
    }) =>
      apiRequest<Booking>("/api/bookings", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    listMy: (params: { page?: number; limit?: number; status?: string } = {}) =>
      apiRequest<PaginatedResult<Booking>>(`/api/bookings/my${buildQuery(params)}`, {
        auth: true,
      }),
    listManager: (
      params: { page?: number; limit?: number; status?: string; view?: string } = {}
    ) =>
      apiRequest<PaginatedResult<Booking>>(
        `/api/bookings/manager${buildQuery(params)}`,
        { auth: true }
      ),
    listAdmin: (
      params: {
        page?: number;
        limit?: number;
        status?: string;
        paymentStatus?: string;
        managerId?: string;
        eventDate?: string;
        search?: string;
      } = {}
    ) =>
      apiRequest<PaginatedResult<Booking>>(
        `/api/bookings/admin${buildQuery(params)}`,
        { auth: true }
      ),
    updateStatus: (id: string, status: BookingStatus, note?: string) =>
      apiRequest<Booking>(`/api/bookings/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status, note }),
      }),
  },

  payments: {
    init: (bookingId: string) =>
      apiRequest<{
        tranId: string;
        amount: number;
        currency: string;
        gatewayUrl: string;
      }>("/api/payments/init", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ bookingId }),
      }),
    listMy: (params: { page?: number; limit?: number } = {}) =>
      apiRequest<PaginatedResult<PaymentRecord>>(
        `/api/payments/my${buildQuery(params)}`,
        { auth: true }
      ),
    listManager: (params: { page?: number; limit?: number } = {}) =>
      apiRequest<PaginatedResult<PaymentRecord>>(
        `/api/payments/manager${buildQuery(params)}`,
        { auth: true }
      ),
    listAdmin: (params: { page?: number; limit?: number; status?: string } = {}) =>
      apiRequest<PaginatedResult<PaymentRecord>>(
        `/api/payments/admin${buildQuery(params)}`,
        { auth: true }
      ),
  },

  reviews: {
    listRecent: (limit = 6) =>
      apiRequest<Review[]>(`/api/reviews/recent?limit=${limit}`),
    listByPackage: (packageId: string, page = 1) =>
      apiRequest<PaginatedResult<Review>>(
        `/api/reviews/package/${packageId}?page=${page}`
      ),
    create: (payload: { bookingId: string; rating: number; comment: string }) =>
      apiRequest<Review>("/api/reviews", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
  },

  notifications: {
    list: (params: { page?: number; limit?: number; unreadOnly?: boolean } = {}) =>
      apiRequest<PaginatedResult<AppNotification> & { unreadCount: number }>(
        `/api/notifications${buildQuery(params)}`,
        { auth: true }
      ),
    markRead: (id: string) =>
      apiRequest<AppNotification>(`/api/notifications/${id}/read`, {
        method: "PATCH",
        auth: true,
      }),
    markAllRead: () =>
      apiRequest<{ modifiedCount: number }>("/api/notifications/read-all", {
        method: "PATCH",
        auth: true,
      }),
  },

  support: {
    create: (payload: {
      subject: string;
      description: string;
      category: SupportTicketCategory;
      priority?: SupportTicketPriority;
      bookingId?: string;
    }) =>
      apiRequest<SupportTicket>("/api/support/tickets", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    listMy: (params: { page?: number; limit?: number; status?: string } = {}) =>
      apiRequest<PaginatedResult<SupportTicket>>(
        `/api/support/tickets/my${buildQuery(params)}`,
        { auth: true }
      ),
    listAssigned: (params: { page?: number; limit?: number; status?: string } = {}) =>
      apiRequest<PaginatedResult<SupportTicket>>(
        `/api/support/tickets/assigned${buildQuery(params)}`,
        { auth: true }
      ),
    listAdmin: (
      params: {
        page?: number;
        limit?: number;
        status?: string;
        category?: string;
        requesterRole?: string;
        search?: string;
        escalated?: string;
      } = {}
    ) =>
      apiRequest<
        PaginatedResult<SupportTicket> & { counts: SupportTicketCounts }
      >(`/api/support/admin/tickets${buildQuery(params)}`, { auth: true }),
    getById: (id: string) =>
      apiRequest<SupportTicket>(`/api/support/tickets/${id}`, { auth: true }),
    reply: (
      id: string,
      payload: { body: string; visibility?: SupportMessageVisibility }
    ) =>
      apiRequest<SupportTicket>(`/api/support/tickets/${id}/reply`, {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    assignManager: (
      id: string,
      payload: {
        managerId: string;
        managerReplyTarget: ManagerReplyTarget;
        note?: string;
      }
    ) =>
      apiRequest<SupportTicket>(`/api/support/admin/tickets/${id}/assign`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
    updateAdmin: (
      id: string,
      payload: {
        status?: SupportTicketStatus;
        priority?: SupportTicketPriority;
        managerReplyTarget?: ManagerReplyTarget;
      }
    ) =>
      apiRequest<SupportTicket>(`/api/support/admin/tickets/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
  },

  analytics: {
    customer: () =>
      apiRequest<CustomerAnalytics>("/api/analytics/customer", { auth: true }),
    manager: () =>
      apiRequest<ManagerAnalytics>("/api/analytics/manager", { auth: true }),
    admin: () =>
      apiRequest<AdminAnalytics>("/api/analytics/admin", { auth: true }),
  },

  ai: {
    recommend: (payload: {
      message: string;
      eventType?: string;
      guestCount?: number;
      budgetTotal?: number;
      budgetPerPerson?: number;
      dietaryPreferences?: string[];
    }) =>
      apiRequest<AiRecommendationResponse>("/api/ai/recommend", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  uploads: {
    getSignature: (folder: "caterpro/packages" | "caterpro/avatars" | "caterpro/categories") =>
      apiRequest<{
        timestamp: number;
        signature: string;
        folder: string;
        cloudName: string;
        apiKey: string;
      }>("/api/uploads/signature", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ folder }),
      }),
  },

  auditLogs: {
    list: (params: { page?: number; limit?: number; targetType?: string } = {}) =>
      apiRequest<PaginatedResult<AuditLogEntry>>(
        `/api/admin/audit-logs${buildQuery(params)}`,
        { auth: true }
      ),
  },

  newsletter: {
    subscribe: (payload: { email: string; source?: string }) =>
      apiRequest<{
        subscribed: boolean;
        alreadySubscribed: boolean;
        reactivated: boolean;
      }>("/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    listAdmin: (
      params: {
        page?: number;
        limit?: number;
        status?: NewsletterSubscriberStatus;
        search?: string;
      } = {}
    ) =>
      apiRequest<
        PaginatedResult<NewsletterSubscriber> & {
          counts: NewsletterSubscriberCounts;
        }
      >(`/api/admin/newsletter${buildQuery(params)}`, { auth: true }),
    updateStatus: (id: string, status: NewsletterSubscriberStatus) =>
      apiRequest<NewsletterSubscriber>(`/api/admin/newsletter/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean; id: string }>(`/api/admin/newsletter/${id}`, {
        method: "DELETE",
        auth: true,
      }),
  },

  inquiries: {
    submit: (payload: {
      name: string;
      email: string;
      topic: ContactInquiryTopic;
      eventDate?: string;
      guests?: number;
      message: string;
    }) =>
      apiRequest<{ submitted: boolean; refCode: string }>("/api/inquiries", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    listAssigned: (
      params: { page?: number; limit?: number; status?: ContactInquiryStatus } = {}
    ) =>
      apiRequest<PaginatedResult<ContactInquiry>>(
        `/api/inquiries/assigned${buildQuery(params)}`,
        { auth: true }
      ),
    listAdmin: (
      params: {
        page?: number;
        limit?: number;
        status?: ContactInquiryStatus;
        topic?: ContactInquiryTopic;
        search?: string;
      } = {}
    ) =>
      apiRequest<
        PaginatedResult<ContactInquiry> & { counts: ContactInquiryCounts }
      >(`/api/admin/inquiries${buildQuery(params)}`, { auth: true }),
    updateAdmin: (
      id: string,
      payload: {
        status?: ContactInquiryStatus;
        adminNote?: string;
        assignedManagerId?: string | null;
      }
    ) =>
      apiRequest<ContactInquiry>(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean; id: string }>(`/api/admin/inquiries/${id}`, {
        method: "DELETE",
        auth: true,
      }),
  },

  managerApplications: {
    submit: (payload: ManagerApplicationPayload) =>
      apiRequest<ManagerApplication>("/api/manager-applications", {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      }),
    getMine: () =>
      apiRequest<{
        latest: ManagerApplication | null;
        history: ManagerApplication[];
      }>("/api/manager-applications/me", { auth: true }),
    listAdmin: (
      params: {
        page?: number;
        limit?: number;
        status?: ManagerApplicationStatus;
        search?: string;
      } = {}
    ) =>
      apiRequest<
        PaginatedResult<ManagerApplication> & { pendingCount: number }
      >(`/api/admin/manager-applications${buildQuery(params)}`, {
        auth: true,
      }),
    review: (
      id: string,
      payload: { decision: "approved" | "rejected"; message?: string }
    ) =>
      apiRequest<ManagerApplication>(
        `/api/admin/manager-applications/${id}/review`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        }
      ),
  },
};

export async function uploadImageToCloudinary(
  file: File,
  folder: "caterpro/packages" | "caterpro/avatars" | "caterpro/categories" = "caterpro/packages"
): Promise<string> {
  const sig = await api.uploads.getSignature(folder);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: formData }
  );
  if (!res.ok) {
    throw new Error("Cloudinary image upload failed");
  }
  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}
