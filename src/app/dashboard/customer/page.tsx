"use client";

import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  PartyPopper,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusDistributionChart } from "@/components/charts/AnalyticsCharts";
import CountUp from "@/components/react-bits/CountUp";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/lib/format";
import type { Booking, CustomerAnalytics } from "@/lib/types";

export default function CustomerOverviewPage() {
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.analytics.customer(), api.bookings.listMy({ limit: 5 })])
      .then(([analyticsData, bookingData]) => {
        if (!active) return;
        setAnalytics(analyticsData);
        setRecentBookings(bookingData.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  const countByStatus = (status: string) =>
    analytics?.statusDistribution.find((s) => s.status === status)?.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Customer Overview
          </h1>
          <p className="text-sm text-stone-500">
            Track your catering events, pending requests, and verified payments.
          </p>
        </div>
        <Link href="/dashboard/customer/packages">
          <Button>
            Explore Catering Packages <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* 5 Required Overview KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Bookings
            </span>
            <CalendarCheck className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-stone-900">
            <CountUp to={analytics?.totalBookings ?? 0} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Pending Requests
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-700">
            <CountUp to={countByStatus("Pending")} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Confirmed Bookings
            </span>
            <CheckCircle2 className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-blue-700">
            <CountUp to={countByStatus("Confirmed")} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Completed Events
            </span>
            <PartyPopper className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {countByStatus("Completed")}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Amount Paid
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBDT(analytics?.totalVerifiedSpent ?? 0)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.verifiedPaymentsCount ?? 0} verified payments
          </p>
        </Card>
      </div>

      {(analytics?.completedAwaitingPaymentCount ?? 0) > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <div>
            <h3 className="font-bold text-amber-950">
              Completed Events Ready for Payment
            </h3>
            <p className="text-sm text-amber-900">
              You have {analytics?.completedAwaitingPaymentCount} completed
              booking(s) totaling{" "}
              {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)}.
            </p>
          </div>
          <Link href="/dashboard/customer/bookings">
            <Button size="sm">Pay Now</Button>
          </Link>
        </div>
      )}

      {/* Recent Bookings Section */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-6 py-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Recent Bookings
            </h2>
            <p className="text-xs text-stone-500">
              Your latest catering requests and live statuses.
            </p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className="text-sm font-semibold text-amber-800 hover:underline"
          >
            View all bookings →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CalendarCheck className="h-6 w-6" />}
              title="No bookings yet"
              description="Explore our published catering packages to submit your first event request."
              action={
                <Link href="/dashboard/customer/packages">
                  <Button size="sm">Explore Packages</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Package</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3">Guests</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Booking Status</th>
                  <th className="px-5 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3 font-mono text-xs">
                      <Link
                        href={`/dashboard/customer/bookings/${booking._id}`}
                        className="font-bold text-amber-800 hover:underline"
                      >
                        {booking.bookingCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-semibold text-stone-900">
                      {booking.packageSnapshot.title}
                    </td>
                    <td className="px-5 py-3 text-stone-600">
                      {formatDate(booking.eventDate)}
                    </td>
                    <td className="px-5 py-3 text-stone-600">
                      {booking.guestCount}
                    </td>
                    <td className="px-5 py-3 font-bold text-stone-900">
                      {formatBDT(booking.totalAmount)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={getBookingStatusTone(booking.status)}>
                        {booking.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={getPaymentStatusTone(booking.paymentStatus)}>
                        {booking.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <StatusDistributionChart
        data={analytics?.statusDistribution ?? []}
        title="My Booking Status Breakdown"
      />
    </div>
  );
}
