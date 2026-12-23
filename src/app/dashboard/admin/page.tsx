"use client";

import {
  CalendarCheck,
  ChefHat,
  Package,
  PartyPopper,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
import CountUp from "@/components/react-bits/CountUp";
import { Card, CardHeader } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AdminAnalytics } from "@/lib/types";

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.analytics
      .admin()
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-2xl bg-white" />;
  }

  const completedEvents =
    analytics?.statusDistribution.find((s) => s.status === "Completed")?.count ??
    0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Platform Administration
        </h1>
        <p className="text-sm text-stone-500">
          Complete platform-wide overview of customers, catering managers,
          packages, bookings, completed events, and verified revenue.
        </p>
      </div>

      {/* All 6 Required Admin Overview KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Registered Customers
            </span>
            <Users className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            <CountUp to={analytics?.usersByRole?.customer ?? 0} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Catering Managers
            </span>
            <ChefHat className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            <CountUp to={analytics?.usersByRole?.manager ?? 0} duration={0.9} trigger="load" />
          </p>
        </Card>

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
          <p className="mt-1 text-xs text-stone-500">
            Across {analytics?.totalCategories ?? 0} categories
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Bookings
            </span>
            <CalendarCheck className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            <CountUp to={analytics?.totalBookings ?? 0} duration={0.9} trigger="load" />
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Completed Events
            </span>
            <PartyPopper className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            <CountUp to={completedEvents} duration={0.9} trigger="load" />
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.completedAwaitingPaymentCount ?? 0} awaiting payment (
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)})
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Revenue Received
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBDT(analytics?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.verifiedTransactions ?? 0} verified transactions
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyRevenueChart
          data={analytics?.monthlyRevenue ?? []}
          title="Platform Monthly Verified Revenue"
        />
        <StatusDistributionChart
          data={analytics?.statusDistribution ?? []}
          title="Platform Booking Status Distribution"
        />
      </div>

      <Card>
        <CardHeader
          title="Top Performing Packages"
          description="Highest demand packages across all catering partners"
          action={
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Live MongoDB Aggregation
            </span>
          }
        />
        <div className="p-6">
          {(analytics?.popularPackages ?? []).length === 0 ? (
            <p className="text-sm text-stone-500">No bookings yet.</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {analytics?.popularPackages.map((p) => (
                <div
                  key={p.packageId}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-stone-900">{p.title}</p>
                  </div>
                  <span className="text-stone-600">
                    {p.bookingCount} bookings · {p.totalGuests} guests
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
