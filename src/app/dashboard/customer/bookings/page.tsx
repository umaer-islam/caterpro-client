"use client";

import {
  Calendar,
  CreditCard,
  MapPin,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BookingStatusStepper } from "@/components/bookings/BookingStatusStepper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { StyledSelect } from "@/components/ui/select";
import { Pagination } from "@/components/ui/Pagination";
import { EventListSkeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentDisplayLabel,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 10;

export default function CustomerBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [snapshotBooking, setSnapshotBooking] = useState<Booking | null>(null);
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.bookings.listMy({
        status: statusFilter || undefined,
        page,
        limit,
      });
      setBookings(res.items);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load bookings",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    api.bookings
      .listMy({ status: statusFilter || undefined, page, limit })
      .then((res) => {
        if (!active) return;
        setBookings(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load bookings",
            "error"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, page, limit, showToast]);

  const handleCancel = async (bookingId: string) => {
    setBusyId(bookingId);
    try {
      await api.bookings.updateStatus(
        bookingId,
        "Cancelled",
        "Cancelled by customer"
      );
      showToast("Booking cancelled", "success");
      await loadBookings();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to cancel booking",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePayNow = async (bookingId: string) => {
    setBusyId(bookingId);
    try {
      const res = await api.payments.init(bookingId);
      window.location.assign(res.gatewayUrl);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Unable to initiate payment",
        "error"
      );
      setBusyId(null);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      await api.reviews.create({
        bookingId: reviewBooking._id,
        rating,
        comment,
      });
      showToast("Thank you! Your review has been published.", "success");
      setReviewBooking(null);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            My Bookings
          </h1>
          <p className="text-sm text-stone-500">
            Track live event progress, pay after completion, and share your review.
          </p>
        </div>
        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="All Statuses"
          className="w-44 font-medium"
          options={[
            { value: "", label: "All Statuses" },
            { value: "Pending", label: "Pending" },
            { value: "Confirmed", label: "Confirmed" },
            { value: "Preparation", label: "Preparation" },
            { value: "In Progress", label: "In Progress" },
            { value: "Completed", label: "Completed" },
            { value: "Rejected", label: "Rejected" },
            { value: "Cancelled", label: "Cancelled" },
          ]}
        />
      </div>

      {loading ? (
        <EventListSkeleton count={3} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-6 w-6" />}
          title="No bookings found"
          description="Explore our published catering packages to schedule your next event."
          action={
            <Link href="/packages">
              <Button>Browse Packages</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-stone-500">
                      {booking.bookingCode}
                    </span>
                    <Badge tone={getBookingStatusTone(booking.status)}>
                      {booking.status}
                    </Badge>
                    <Badge tone={getPaymentStatusTone(booking.paymentStatus)}>
                      Payment: {getPaymentDisplayLabel(booking.status, booking.paymentStatus)}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-stone-900">
                    {booking.packageSnapshot.title}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Catered by {booking.packageSnapshot.managerName}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-stone-500">
                    {formatBDT(booking.pricePerPerson)} × {booking.guestCount} guests
                  </p>
                  <p className="text-xl font-extrabold text-amber-800">
                    {formatBDT(booking.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-amber-700" />
                  {formatDate(booking.eventDate)} at {booking.eventTime}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-amber-700" />
                  {booking.guestCount} guests ({booking.eventType})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-700" />
                  {booking.venueAddress}
                </span>
              </div>

              <div className="mt-4 border-t border-stone-100 pt-4">
                <BookingStatusStepper status={booking.status} />
                {booking.rejectionReason && (
                  <p className="mt-2 text-xs text-rose-700">
                    Rejection note: {booking.rejectionReason}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
                <Link href={`/dashboard/customer/bookings/${booking._id}`}>
                  <Button variant="outline" size="sm">
                    View Quotation &amp; Details
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSnapshotBooking(booking)}
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  Menu Snapshot ({booking.packageSnapshot.menuItems.length})
                </Button>

                {booking.status === "Pending" && (
                  <Button
                    variant="danger"
                    size="sm"
                    loading={busyId === booking._id}
                    onClick={() => setCancelBooking(booking)}
                  >
                    Cancel Request
                  </Button>
                )}

                {booking.status === "Completed" &&
                  booking.paymentStatus !== "paid" && (
                    <Button
                      size="sm"
                      loading={busyId === booking._id}
                      onClick={() => void handlePayNow(booking._id)}
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      Pay {formatBDT(booking.totalAmount)} via SSLCommerz
                    </Button>
                  )}

                {booking.status === "Completed" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setReviewBooking(booking)}
                  >
                    <Star className="h-3.5 w-3.5" />
                    Leave Review
                  </Button>
                )}
              </div>
            </Card>
          ))}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[10, 20, 40]}
            itemLabel="bookings"
            disabled={loading}
          />
        </div>
      )}

      {/* Snapshot Modal */}
      <Modal
        open={Boolean(snapshotBooking)}
        onClose={() => setSnapshotBooking(null)}
        title="Locked Menu Snapshot"
        description={
          snapshotBooking
            ? `${snapshotBooking.packageSnapshot.title} (${snapshotBooking.bookingCode})`
            : undefined
        }
      >
        {snapshotBooking && (
          <div className="space-y-3">
            {snapshotBooking.packageSnapshot.menuItems.map((item, idx) => (
              <div
                key={item._id || idx}
                className="rounded-xl border border-stone-200 bg-stone-50 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-900">{item.name}</span>
                  <Badge tone="neutral">{item.course}</Badge>
                </div>
                <p className="mt-1 text-xs text-stone-600">{item.description}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        title="Rate Your Catering Experience"
        description={reviewBooking?.packageSnapshot.title}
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

      <ConfirmDialog
        open={Boolean(cancelBooking)}
        onClose={() => setCancelBooking(null)}
        title="Cancel Pending Booking Request?"
        description={
          cancelBooking
            ? `Are you sure you want to cancel booking ${cancelBooking.bookingCode} for "${cancelBooking.packageSnapshot.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Cancel Booking"
        loading={Boolean(cancelBooking && busyId === cancelBooking._id)}
        onConfirm={async () => {
          if (!cancelBooking) return;
          const id = cancelBooking._id;
          await handleCancel(id);
          setCancelBooking(null);
        }}
      />
    </div>
  );
}
