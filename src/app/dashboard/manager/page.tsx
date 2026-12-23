"use client";

import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Package,
  PartyPopper,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
import CountUp from "@/components/react-bits/CountUp";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { ManagerAnalytics } from "@/lib/types";

export default function ManagerOverviewPage() {
  const [analytics, setAnalytics] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.analytics
      .manager()
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-2xl bg-white" />;
  }

  const countByStatus = (status: string) =>
    analytics?.statusDistribution.find((s) => s.status === status)?.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Manager Dashboard
          </h1>
          <p className="text-sm text-stone-500">
            Monitor catering packages, booking requests, events, and verified
            SSLCommerz revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/manager/payments">
            <Button variant="outline">Payment Overview</Button>
          </Link>
          <Link href="/dashboard/manager/packages">
            <Button>Manage Packages</Button>
          </Link>
        </div>
      </div>

      {/* All 6 Required Overview Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Catering Packages
            </span>
            <Package className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            <CountUp to={analytics?.totalPackages ?? 0} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Booking Requests
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">
            <CountUp to={countByStatus("Pending")} duration={0.9} trigger="load" />
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.totalBookings ?? 0} total bookings overall
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Confirmed Bookings
            </span>
            <CheckCircle2 className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-blue-700">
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
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            <CountUp to={countByStatus("Completed")} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Revenue
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBDT(analytics?.totalRevenue ?? 0)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Completed Awaiting Payment
            </span>
            <TrendingUp className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-800">
            {analytics?.completedAwaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)} pending
          </p>
        </Card>
      </div>

      {/* Payment & Revenue Distinction Card */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Payment &amp; Revenue Overview
            </h2>
            <p className="text-xs text-stone-500">
              Calculated strictly from server-verified SSLCommerz transactions.
            </p>
          </div>
          <Badge tone="emerald">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified only
          </Badge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <span className="text-xs font-semibold uppercase text-emerald-800">
              Total Revenue Received
            </span>
            <p className="mt-1 text-3xl font-extrabold text-emerald-800">
              {formatBDT(analytics?.totalRevenue ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <span className="text-xs font-semibold uppercase text-stone-600">
              Successful Transactions
            </span>
            <p className="mt-1 text-3xl font-extrabold text-stone-900">
              {analytics?.verifiedTransactions ?? 0}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyRevenueChart data={analytics?.monthlyRevenue ?? []} />
        <StatusDistributionChart data={analytics?.statusDistribution ?? []} />
      </div>

      <Card>
        <CardHeader
          title="Popular Catering Packages"
          description="Ranked by non-cancelled booking volume"
        />
        <div className="p-6">
          {(analytics?.popularPackages ?? []).length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-stone-500">
              <CalendarClock className="h-4 w-4" />
              No bookings recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {analytics?.popularPackages.map((pkg) => (
                <div
                  key={pkg.packageId}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-semibold text-stone-900">
                    {pkg.title}
                  </span>
                  <span className="text-stone-600">
                    {pkg.bookingCount} bookings · {pkg.totalGuests} guests
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
