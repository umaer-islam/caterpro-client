"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking } from "@/lib/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.bookings
      .listAdmin({
        search: search || undefined,
        status: statusFilter || undefined,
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
  }, [search, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          All Platform Bookings
        </h1>
        <p className="text-sm text-stone-500">
          Monitor booking statuses, event dates, and payment states across all vendors.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-60">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search booking code, customer, or package..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Preparation">Preparation</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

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
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-stone-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{b.bookingCode}</td>
                    <td className="px-5 py-3.5 font-semibold">{b.packageSnapshot.title}</td>
                    <td className="px-5 py-3.5 text-stone-600">{b.customerName}</td>
                    <td className="px-5 py-3.5 text-stone-600">{formatDate(b.eventDate)}</td>
                    <td className="px-5 py-3.5 font-bold">{formatBDT(b.totalAmount)}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getBookingStatusTone(b.status)}>{b.status}</Badge>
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
