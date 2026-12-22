"use client";

import { CalendarClock, Package, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Manager Dashboard
          </h1>
          <p className="text-sm text-stone-500">
            Monitor catering packages, event execution, and verified SSLCommerz revenue.
          </p>
        </div>
        <Link href="/dashboard/manager/packages">
          <Button>Manage Packages</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Verified Revenue
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBDT(analytics?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.verifiedTransactions ?? 0} verified payments
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Bookings
            </span>
            <CalendarClock className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {analytics?.totalBookings ?? 0}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Your Packages
            </span>
            <Package className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {analytics?.totalPackages ?? 0}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Awaiting Settlement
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
            <p className="text-sm text-stone-500">No bookings recorded yet.</p>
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
