"use client";

import { Calendar, CheckCircle2, ClipboardList, XCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { EventListSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 10;

export default function ManagerBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("Pending");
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

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.bookings.listManager({
        status: statusFilter || undefined,
        page,
        limit,
      });
      setBookings(res.items);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load booking requests",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    api.bookings
      .listManager({ status: statusFilter || undefined, page, limit })
      .then((res) => {
        if (!active) return;
        setBookings(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load booking requests",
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

  const handleDecision = async (
    bookingId: string,
    status: "Confirmed" | "Rejected"
  ) => {
    const note =
      status === "Rejected"
        ? window.prompt("Optional reason for declining this request:") ||
          undefined
        : "Booking confirmed by catering manager";

    setBusyId(bookingId);
    try {
      await api.bookings.updateStatus(bookingId, status, note);
      showToast(`Booking ${status.toLowerCase()}`, "success");
      await loadBookings();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Action failed",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Booking Requests
          </h1>
          <p className="text-sm text-stone-500">
            Approve or decline incoming catering requests for your packages.
          </p>
        </div>

        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="Pending Requests"
          className="w-48 font-medium"
          options={[
            { value: "Pending", label: "Pending Requests" },
            { value: "", label: "All Bookings" },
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
          icon={<ClipboardList className="h-6 w-6" />}
          title="No matching booking requests"
          description="Incoming customer requests for your packages will appear here."
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-stone-500">
                      {b.bookingCode}
                    </span>
                    <Badge tone={getBookingStatusTone(b.status)}>
                      {b.status}
                    </Badge>
                    <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                      Payment: {b.paymentStatus}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-stone-900">
                    {b.packageSnapshot.title}
                  </h3>
                  <p className="text-sm text-stone-600">
                    Customer: <span className="font-semibold">{b.customerName}</span>{" "}
                    ({b.customerEmail})
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-stone-500">
                    {b.guestCount} guests × {formatBDT(b.pricePerPerson)}
                  </p>
                  <p className="text-xl font-extrabold text-amber-800">
                    {formatBDT(b.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-amber-700" />
                  {formatDate(b.eventDate)} at {b.eventTime}
                </span>
                <span>Venue: {b.venueAddress}</span>
              </div>

              {b.specialNotes && (
                <p className="mt-2 rounded-lg bg-stone-50 p-2.5 text-xs text-stone-600">
                  Notes: {b.specialNotes}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                <Link href={`/dashboard/bookings/${b._id}`}>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </Link>
                {b.status === "Pending" && (
                  <>
                    <Button
                      size="sm"
                      loading={busyId === b._id}
                      onClick={() => void handleDecision(b._id, "Confirmed")}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Booking
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={busyId === b._id}
                      onClick={() => void handleDecision(b._id, "Rejected")}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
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
    </div>
  );
}
