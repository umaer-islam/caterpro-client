"use client";

import { CalendarCheck, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/date-picker";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, PaginationMeta, UserProfile } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [managerFilter, setManagerFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.users
      .listAdmin({ role: "manager", limit: 100 })
      .then((res) => setManagers(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    api.bookings
      .listAdmin({
        search: search || undefined,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        managerId: managerFilter || undefined,
        eventDate: dateFilter || undefined,
        page,
        limit,
      })
      .then((res) => {
        if (!active) return;
        setBookings(res.items);
        setPagination(res.pagination);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter, paymentFilter, managerFilter, dateFilter, page, limit]);

  const hasFilters = Boolean(
    search || statusFilter || paymentFilter || managerFilter || dateFilter
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            All Platform Bookings
          </h1>
          <p className="text-sm text-stone-500">
            Filter by customer, catering manager, event date, booking status, or
            payment state across all vendors.
          </p>
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start sm:self-auto"
            onClick={() => {
              setSearch("");
              setStatusFilter("");
              setPaymentFilter("");
              setManagerFilter("");
              setDateFilter("");
              setPage(1);
            }}
          >
            Clear All Filters
          </Button>
        )}
      </div>

      {/* Responsive Filter Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search booking code, customer, or package..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>

        <StyledSelect
          value={managerFilter}
          onValueChange={(v) => {
            setManagerFilter(v);
            setPage(1);
          }}
          placeholder="All Managers"
          options={[
            { value: "", label: "All Managers" },
            ...managers.map((m) => ({
              value: m.id,
              label: m.businessName || m.name,
            })),
          ]}
        />

        <DatePicker
          value={dateFilter}
          onChange={(v) => {
            setDateFilter(v);
            setPage(1);
          }}
          clearable
          placeholder="Event date"
        />

        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="All Status"
          options={[
            { value: "", label: "All Status" },
            { value: "Pending", label: "Pending" },
            { value: "Confirmed", label: "Confirmed" },
            { value: "Preparation", label: "Preparation" },
            { value: "In Progress", label: "In Progress" },
            { value: "Completed", label: "Completed" },
            { value: "Rejected", label: "Rejected" },
            { value: "Cancelled", label: "Cancelled" },
          ]}
        />

        <StyledSelect
          value={paymentFilter}
          onValueChange={(v) => {
            setPaymentFilter(v);
            setPage(1);
          }}
          placeholder="All Payments"
          options={[
            { value: "", label: "All Payments" },
            { value: "unpaid", label: "Unpaid" },
            { value: "pending", label: "Pending" },
            { value: "paid", label: "Paid" },
            { value: "failed", label: "Failed" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
      </div>

      {loading ? (
        <Card className="p-4 sm:p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="No bookings match your filters"
          description="Try clearing filters or broadening your search query."
        />
      ) : (
        <>
          {/* Mobile / Tablet Card View */}
          <div className="space-y-3 md:hidden">
            {bookings.map((b) => (
              <Link
                key={b._id}
                href={`/dashboard/bookings/${b._id}`}
                className="block"
              >
                <Card className="p-4 transition hover:border-amber-400">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-amber-800">
                        {b.bookingCode}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-bold text-stone-900">
                        {b.packageSnapshot.title}
                      </h3>
                      <p className="text-xs text-stone-500">
                        {b.customerName} · {formatDate(b.eventDate)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-stone-900 tabular-nums">
                      {formatBDT(b.totalAmount)}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5">
                    <Badge tone={getBookingStatusTone(b.status)}>
                      {b.status}
                    </Badge>
                    <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                      {b.paymentStatus}
                    </Badge>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {/* Desktop Table View */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">Code</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Package</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Customer</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Event Date</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Total</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Booking</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-stone-50/60">
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                        <Link
                          href={`/dashboard/bookings/${b._id}`}
                          className="font-bold text-amber-800 hover:underline"
                        >
                          {b.bookingCode}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-stone-900">
                        {b.packageSnapshot.title}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {b.customerName}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {formatDate(b.eventDate)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-bold tabular-nums">
                        {formatBDT(b.totalAmount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone={getBookingStatusTone(b.status)}>
                          {b.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                          {b.paymentStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[12, 24, 50]}
            itemLabel="bookings"
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}
