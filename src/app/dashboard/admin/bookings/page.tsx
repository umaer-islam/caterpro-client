"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/date-picker";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, UserProfile } from "@/lib/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [managerFilter, setManagerFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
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
        limit: 50,
      })
      .then((res) => {
        if (active) setBookings(res.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter, paymentFilter, managerFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          All Platform Bookings
        </h1>
        <p className="text-sm text-stone-500">
          Filter by customer, catering manager, event date, booking status, or
          payment state across all vendors.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search booking code, customer, or package..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <StyledSelect
          value={managerFilter}
          onValueChange={setManagerFilter}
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
          onChange={setDateFilter}
          clearable
          placeholder="Filter by event date"
        />

        <div className="flex gap-2">
          <StyledSelect
            value={statusFilter}
            onValueChange={setStatusFilter}
            placeholder="Status"
            className="text-xs"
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
            onValueChange={setPaymentFilter}
            placeholder="Payment"
            className="text-xs"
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
      </div>

      {(search || statusFilter || paymentFilter || managerFilter || dateFilter) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSearch("");
            setStatusFilter("");
            setPaymentFilter("");
            setManagerFilter("");
            setDateFilter("");
          }}
        >
          Clear All Filters
        </Button>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Event Date</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Booking</th>
                <th className="px-5 py-3.5">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, r) => (
                  <tr key={r}>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-36 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-24 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-20 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-16 rounded-full" /></td>
                  </tr>
                ))
              ) : (
                bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      <Link
                        href={`/dashboard/bookings/${b._id}`}
                        className="font-bold text-amber-800 hover:underline"
                      >
                        {b.bookingCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {b.packageSnapshot.title}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {b.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {formatDate(b.eventDate)}
                    </td>
                    <td className="px-5 py-3.5 font-bold">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getBookingStatusTone(b.status)}>
                        {b.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                        {b.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
