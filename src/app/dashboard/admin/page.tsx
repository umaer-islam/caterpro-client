"use client";

import { CreditCard, Package, ShieldCheck, Users, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Platform Administration
        </h1>
        <p className="text-sm text-stone-500">
          Platform-wide revenue, user distribution, bookings, and pending settlements.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Platform Revenue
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

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Users
            </span>
            <Users className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {analytics?.totalUsers ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.usersByRole?.manager ?? 0} managers ·{" "}
            {analytics?.usersByRole?.customer ?? 0} customers
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Packages &amp; Categories
            </span>
            <Package className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {analytics?.totalPackages ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Across {analytics?.totalCategories ?? 0} categories
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Awaiting Payment
            </span>
            <CreditCard className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-800">
            {analytics?.completedAwaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)} due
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
