"use client";

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  ShieldCheck,
  Star,
  User,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BookingStatusStepper } from "@/components/bookings/BookingStatusStepper";
import { HoldToConfirm } from "@/components/motion-brew/hold-to-confirm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { ApiError, api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  getBookingStatusTone,
  getPaymentDisplayLabel,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, BookingStatus, UserProfile } from "@/lib/types";

const NEXT_MANAGER_STAGE: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};

export default function BookingQuotationDetailsPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id ?? "";
  const { showToast } = useToast();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [viewer, setViewer] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const reloadBooking = useCallback(async () => {
    if (!bookingId) return;
    try {
      const data = await api.bookings.getById(bookingId);
      setBooking(data);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Unable to load booking & quotation details."
      );
    }
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    Promise.all([api.bookings.getById(bookingId), api.users.getMe()])
      .then(([bookingData, me]) => {
        if (!active) return;
        setBooking(bookingData);
        setViewer(me);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Unable to load booking & quotation details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  const handleStatusUpdate = async (
    nextStatus: BookingStatus,
    defaultNote?: string
  ) => {
    if (!booking) return;
    const note =
      nextStatus === "Rejected"
        ? window.prompt("Optional reason for declining this request:") ||
          undefined
        : defaultNote;

    setBusyAction(true);
    try {
      await api.bookings.updateStatus(booking._id, nextStatus, note);
      showToast(`Booking updated to ${nextStatus}`, "success");
      await reloadBooking();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update booking status",
        "error"
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handlePayNow = async () => {
    if (!booking) return;
    setBusyAction(true);
    try {
      const res = await api.payments.init(booking._id);
      window.location.assign(res.gatewayUrl);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Unable to initiate payment",
        "error"
      );
      setBusyAction(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSubmittingReview(true);
    try {
      await api.reviews.create({
        bookingId: booking._id,
        rating,
        comment,
      });
      showToast("Thank you! Your verified review has been published.", "success");
      setReviewOpen(false);
      setComment("");
      setRating(5);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit review",
        "error"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const backHref =
    viewer?.role === "admin"
      ? "/dashboard/admin/bookings"
      : viewer?.role === "manager"
        ? "/dashboard/manager/bookings"
        : "/dashboard/customer/bookings";

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (errorMsg || !booking) {
    return (
      <Card className="p-8 text-center">
        <h1 className="font-serif text-xl font-bold text-stone-900">
          Booking Details Unavailable
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {errorMsg || "This booking could not be found or you do not have access."}
        </p>
        <Link href={backHref} className="mt-5 inline-block">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Back to Bookings
          </Button>
        </Link>
      </Card>
    );
  }

  const isCustomerOwner = viewer?.id === booking.customerId;
  const isManagerOrAdmin =
    (viewer?.role === "manager" && viewer.id === booking.managerId) ||
    viewer?.role === "admin";
  const nextStage = NEXT_MANAGER_STAGE[booking.status];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-amber-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bookings
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              Booking &amp; Quotation Details
            </h1>
            <span className="rounded-lg bg-stone-200/70 px-2.5 py-0.5 font-mono text-xs font-bold text-stone-800">
              {booking.bookingCode}
            </span>
            <Badge tone={getBookingStatusTone(booking.status)}>
              {booking.status}
            </Badge>
            <Badge tone={getPaymentStatusTone(booking.paymentStatus)}>
              Payment: {getPaymentDisplayLabel(booking.status, booking.paymentStatus)}
            </Badge>
          </div>
        </div>

        {/* Role-Aware Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {isCustomerOwner && booking.status === "Pending" && (
            <Button
              variant="danger"
              size="sm"
              loading={busyAction}
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="h-4 w-4" />
              Cancel Request
            </Button>
          )}

          {isCustomerOwner &&
            booking.status === "Completed" &&
            booking.paymentStatus !== "paid" && (
              <Button
                size="sm"
                loading={busyAction}
                onClick={() => void handlePayNow()}
              >
                <CreditCard className="h-4 w-4" />
                Pay {formatBDT(booking.totalAmount)} via SSLCommerz
              </Button>
            )}

          {isCustomerOwner && booking.status === "Completed" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReviewOpen(true)}
            >
              <Star className="h-4 w-4" />
              Leave Review
            </Button>
          )}

          {isManagerOrAdmin && booking.status === "Pending" && (
            <>
              <Button
                size="sm"
                loading={busyAction}
                onClick={() =>
                  void handleStatusUpdate(
                    "Confirmed",
                    "Booking confirmed by catering manager"
                  )
                }
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Booking
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={busyAction}
                onClick={() => void handleStatusUpdate("Rejected")}
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}

          {isManagerOrAdmin && nextStage && (
            <Button
              size="sm"
              loading={busyAction}
              onClick={() =>
                void handleStatusUpdate(
                  nextStage,
                  `Advanced event status to ${nextStage}`
                )
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark as {nextStage}
            </Button>
          )}
        </div>
      </div>

      {/* Live Progress Stepper */}
      <Card className="p-6">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
          Event Service Lifecycle
        </p>
        <BookingStatusStepper status={booking.status} />
        {booking.rejectionReason && (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
            <strong>Rejection reason:</strong> {booking.rejectionReason}
          </p>
        )}
        {booking.cancellationReason && (
          <p className="mt-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-700">
            <strong>Cancellation note:</strong> {booking.cancellationReason}
          </p>
        )}
      </Card>

      {/* Event Details + Fixed-Price Quotation Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <FileText className="h-4 w-4 text-amber-700" />
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Event &amp; Stakeholder Summary
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase text-stone-400">
                Catering Package
              </p>
              <Link
                href={`/packages/${booking.packageSnapshot.packageId}`}
                className="mt-0.5 block font-bold text-stone-900 hover:text-amber-800"
              >
                {booking.packageSnapshot.title}
              </Link>
              <p className="text-xs text-stone-500">
                {booking.packageSnapshot.categoryName} • Catered by{" "}
                {booking.packageSnapshot.managerName}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-stone-400">
                Customer
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-stone-900">
                <User className="h-3.5 w-3.5 text-amber-700" />
                {booking.customerName}
              </p>
              <p className="text-xs text-stone-500">{booking.customerEmail}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-stone-400">
                Event Date &amp; Time
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-stone-900">
                <Calendar className="h-3.5 w-3.5 text-amber-700" />
                {formatDate(booking.eventDate)} at {booking.eventTime}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-stone-400">
                Guest Count &amp; Occasion
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-stone-900">
                <Users className="h-3.5 w-3.5 text-amber-700" />
                {booking.guestCount} guests ({booking.eventType})
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-stone-400">
                Event Venue Address
              </p>
              <p className="mt-0.5 flex items-start gap-1.5 font-medium text-stone-800">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                {booking.venueAddress}
              </p>
            </div>

            {booking.specialNotes && (
              <div className="sm:col-span-2 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-stone-500">
                  Special Requirements &amp; Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  {booking.specialNotes}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Official Fixed-Price Quotation Card */}
        <Card className="p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                Quotation Breakdown
              </h2>
              <Badge tone="amber">Fixed Rate</Badge>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-stone-600">
                <span>Locked Rate per Person</span>
                <span className="font-semibold text-stone-900">
                  {formatBDT(booking.pricePerPerson)}
                </span>
              </div>
              <div className="flex items-center justify-between text-stone-600">
                <span>Confirmed Guest Count</span>
                <span className="font-semibold text-stone-900">
                  × {booking.guestCount} guests
                </span>
              </div>
              <div className="flex items-center justify-between text-stone-600">
                <span>Advance Deposit Required</span>
                <span className="font-semibold text-emerald-700">BDT 0</span>
              </div>

              <div className="border-t border-stone-200 pt-3 flex items-baseline justify-between">
                <span className="font-bold text-stone-900">
                  Total Payable Amount
                </span>
                <span className="text-2xl font-extrabold text-amber-800">
                  {formatBDT(booking.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
            <p className="flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                {booking.paymentStatus === "paid"
                  ? "Full payment has been verified via SSLCommerz."
                  : booking.status === "Completed"
                    ? "Service is Completed! Full online payment via SSLCommerz is now unlocked."
                    : "Post-completion protection: online payment unlocks only after your catering service is marked Completed."}
              </span>
            </p>
          </div>
        </Card>
      </div>

      {/* Locked Menu Snapshot */}
      <Card className="p-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-amber-700" />
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Locked Menu Snapshot ({booking.packageSnapshot.menuItems.length}{" "}
              Items)
            </h2>
          </div>
          <span className="text-xs text-stone-500">
            Historical menu preserved at booking time
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {booking.packageSnapshot.menuItems.map((item, idx) => (
            <div
              key={item._id || idx}
              className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-stone-900">
                  {item.name}
                </span>
                <div className="flex items-center gap-1.5">
                  {item.isSignature && (
                    <Badge tone="amber">Chef&apos;s Signature</Badge>
                  )}
                  <Badge tone="neutral">{item.course}</Badge>
                </div>
              </div>
              <p className="mt-1 text-xs text-stone-600">{item.description}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Status History Log */}
      <Card className="p-6">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Clock className="h-4 w-4 text-amber-700" />
          <h2 className="font-serif text-lg font-bold text-stone-900">
            Status Timeline &amp; Activity Log
          </h2>
        </div>

        <ol className="mt-4 space-y-3">
          {booking.statusHistory.map((entry, idx) => (
            <li
              key={`${entry.status}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50/60 px-4 py-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={getBookingStatusTone(entry.status)}>
                  {entry.status}
                </Badge>
                <span className="font-semibold uppercase text-stone-500">
                  by {entry.changedByRole}
                </span>
                {entry.note && (
                  <span className="text-stone-700">— {entry.note}</span>
                )}
              </div>
              <span className="text-stone-400">
                {formatDateTime(entry.changedAt)}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      {/* Review Modal */}
      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Rate Your Catering Experience"
        description={booking.packageSnapshot.title}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600">
              Rating (1–5 Stars)
            </label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold cursor-pointer ${
                    rating >= star
                      ? "border-amber-400 bg-amber-50 text-amber-700"
                      : "border-stone-200 text-stone-400"
                  }`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      rating >= star ? "fill-amber-400 text-amber-400" : ""
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600">
              Review Comment
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share feedback on food quality, punctuality, and service..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <Button type="submit" loading={submittingReview} className="w-full">
            Submit Verified Review
          </Button>
        </form>
      </Modal>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Pending Booking Request?"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-stone-600">
            Are you sure you want to cancel booking{" "}
            <span className="font-mono font-semibold text-stone-900">
              {booking.bookingCode}
            </span>{" "}
            for &ldquo;{booking.packageSnapshot.title}&rdquo;? Hold the button
            below to confirm — this action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busyAction}
              onClick={() => setCancelOpen(false)}
            >
              Keep Booking
            </Button>
            <HoldToConfirm
              duration={1100}
              confirmedLabel="Cancelled"
              disabled={busyAction}
              fillClassName="bg-rose-600"
              className="border border-rose-200 bg-rose-50 text-rose-800 shadow-[0_8px_20px_-10px_rgba(225,29,72,0.35)]"
              onConfirm={() => {
                void handleStatusUpdate("Cancelled", "Cancelled by customer").then(
                  () => setCancelOpen(false)
                );
              }}
            >
              Hold to cancel
            </HoldToConfirm>
          </div>
        </div>
      </Modal>
    </div>
  );
}
