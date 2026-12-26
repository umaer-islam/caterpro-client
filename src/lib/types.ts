export type UserRole = "customer" | "manager" | "admin";
export type UserStatus = "active" | "suspended";

export type MenuCourse = "starter" | "main" | "dessert" | "beverage" | "side";
export type PackageStatus = "draft" | "published" | "archived";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "cancelled";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  businessName?: string;
  businessDescription?: string;
  businessAddress?: string;
  businessImage?: string | null;
  createdAt?: string | null;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface EmbeddedMenuItem {
  _id?: string;
  name: string;
  description: string;
  imageUrl?: string;
  course: MenuCourse;
  dietaryTags: string[];
  isSignature: boolean;
}

export interface CateringPackage {
  _id: string;
  managerId: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  managerName?: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  eventTypes: string[];
  dietaryTags: string[];
  menuItems: EmbeddedMenuItem[];
  status: PackageStatus;
  ratingAverage: number;
  ratingCount: number;
  recentReviews?: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface BookingStatusHistoryEntry {
  status: BookingStatus;
  changedBy: string;
  changedByRole: UserRole;
  note?: string;
  changedAt: string;
}

export interface Booking {
  _id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  packageId: string;
  packageSnapshot: {
    packageId: string;
    title: string;
    coverImage: string;
    pricePerPerson: number;
    categoryId: string;
    categoryName: string;
    managerId: string;
    managerName: string;
    menuItems: EmbeddedMenuItem[];
  };
  eventDate: string;
  eventTime: string;
  eventType: string;
  venueAddress: string;
  guestCount: number;
  pricePerPerson: number;
  totalAmount: number;
  specialNotes?: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  statusHistory: BookingStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  bookingId: string;
  bookingCode: string;
  customerId: string;
  managerId: string;
  tranId: string;
  valId?: string;
  bankTranId?: string;
  customerName?: string;
  managerName?: string;
  packageTitle?: string;
  amount: number;
  currency: string;
  provider: "sslcommerz";
  status: "initiated" | "paid" | "failed" | "cancelled";
  cardType?: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  bookingId: string;
  packageId: string;
  customerId: string;
  customerName: string;
  packageTitle?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  recipientId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  _id: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface CustomerAnalytics {
  totalBookings: number;
  statusDistribution: Array<{ status: string; count: number }>;
  completedAwaitingPaymentCount: number;
  completedAwaitingPaymentAmount: number;
  totalVerifiedSpent: number;
  verifiedPaymentsCount: number;
}

export interface ManagerAnalytics {
  totalPackages: number;
  totalBookings: number;
  totalRevenue: number;
  verifiedTransactions: number;
  completedAwaitingPaymentCount: number;
  completedAwaitingPaymentAmount: number;
  statusDistribution: Array<{ status: string; count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number; transactions: number }>;
  popularPackages: Array<{
    packageId: string;
    title: string;
    bookingCount: number;
    totalGuests: number;
  }>;
}

export interface AdminAnalytics extends ManagerAnalytics {
  totalUsers: number;
  usersByRole: Record<string, number>;
  totalCategories: number;
  packagesByStatus: Array<{ status: string; count: number }>;
}

export interface GroundedAiPackage {
  id: string;
  title: string;
  categoryName: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  eventTypes: string[];
  dietaryTags: string[];
  ratingAverage: number;
  ratingCount: number;
  coverImage: string;
  menuHighlights: Array<{
    name: string;
    course: string;
    dietaryTags: string[];
    isSignature: boolean;
  }>;
}

export interface AiRecommendationResponse {
  reply: string;
  recommendedPackages: GroundedAiPackage[];
  followUpSuggestions: string[];
  model: string;
  groundedCount: number;
}

export type ManagerApplicationStatus = "pending" | "approved" | "rejected";

export interface ManagerApplication {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  serviceAreas: string;
  yearsExperience: number;
  maxGuestCapacity: number;
  specialties: string[];
  hygieneCertified: boolean;
  whyJoin: string;
  sampleMenuHighlight: string;
  portfolioUrl?: string;
  status: ManagerApplicationStatus;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  adminMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManagerApplicationPayload {
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  serviceAreas: string;
  yearsExperience: number;
  maxGuestCapacity: number;
  specialties: string[];
  hygieneCertified: boolean;
  whyJoin: string;
  sampleMenuHighlight: string;
  portfolioUrl?: string;
}

export type SupportTicketCategory =
  | "booking"
  | "payment"
  | "package"
  | "account"
  | "complaint"
  | "technical"
  | "other";

export type SupportTicketPriority = "low" | "normal" | "high";

export type SupportTicketStatus =
  | "open"
  | "in_progress"
  | "awaiting_manager"
  | "resolved"
  | "closed";

export type ManagerReplyTarget = "admin" | "customer";

export type SupportMessageVisibility = "public" | "admin_manager";

export interface SupportMessage {
  _id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  visibility: SupportMessageVisibility;
  recipientTarget: "all" | "admin" | "customer" | "manager";
  createdAt: string;
}

export interface SupportTicket {
  _id: string;
  ticketCode: string;
  requesterId: string;
  requesterName: string;
  requesterEmail?: string;
  requesterRole: Exclude<UserRole, "admin">;
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  bookingId?: string;
  bookingCode?: string;
  assignedManagerId?: string;
  assignedManagerName?: string;
  assignedAt?: string;
  managerReplyTarget?: ManagerReplyTarget;
  escalationNote?: string;
  messages: SupportMessage[];
  messageCount: number;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
  viewerRelation: "admin" | "assigned_manager" | "requester";
}

export interface SupportTicketCounts {
  total: number;
  open: number;
  in_progress: number;
  awaiting_manager: number;
  resolved: number;
  closed: number;
}

export type NewsletterSubscriberStatus = "active" | "unsubscribed";

export interface NewsletterSubscriber {
  _id: string;
  email: string;
  status: NewsletterSubscriberStatus;
  source: string;
  subscribedAt: string;
  unsubscribedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriberCounts {
  total: number;
  active: number;
  unsubscribed: number;
}

export type ContactInquiryTopic = "booking" | "partnership" | "billing" | "feedback";
export type ContactInquiryStatus = "new" | "in_progress" | "replied" | "archived";

export interface ContactInquiry {
  _id: string;
  refCode: string;
  name: string;
  email: string;
  topic: ContactInquiryTopic;
  eventDate?: string;
  guests?: number;
  message: string;
  status: ContactInquiryStatus;
  adminNote?: string;
  assignedManagerId?: string;
  assignedManagerName?: string;
  assignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiryCounts {
  total: number;
  new: number;
  in_progress: number;
  replied: number;
}
