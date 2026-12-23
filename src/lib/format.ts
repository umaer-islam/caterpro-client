import type { BookingStatus, PaymentStatus } from "./types";

export function formatBDT(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type BadgeTone =
  | "neutral"
  | "amber"
  | "blue"
  | "purple"
  | "emerald"
  | "rose";

export function getBookingStatusTone(status: BookingStatus | string): BadgeTone {
  switch (status) {
    case "Pending":
      return "amber";
    case "Confirmed":
      return "blue";
    case "Preparation":
      return "purple";
    case "In Progress":
      return "blue";
    case "Completed":
      return "emerald";
    case "Rejected":
    case "Cancelled":
      return "rose";
    default:
      return "neutral";
  }
}

export function getPaymentDisplayLabel(
  bookingStatus: BookingStatus | string,
  paymentStatus: PaymentStatus | string
): string {
  if (paymentStatus === "paid") return "Paid";
  if (bookingStatus === "Completed") return "Awaiting Payment";
  return paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1);
}

export function getPaymentStatusTone(status: PaymentStatus | string): BadgeTone {
  switch (status) {
    case "paid":
      return "emerald";
    case "pending":
    case "initiated":
      return "amber";
    case "failed":
    case "cancelled":
      return "rose";
    default:
      return "neutral";
  }
}
