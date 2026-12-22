"use client";

import { ArrowRight, CalendarCheck, CreditCard, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusDistributionChart } from "@/components/charts/AnalyticsCharts";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CustomerAnalytics } from "@/lib/types";

export default function CustomerOverviewPage() {
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.analytics
      .customer()
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Customer Overview
          </h1>
          <p className="text-sm text-stone-500">
            Track your catering events, pending settlements, and verified spending.
          </p>
        </div>
        <Link href="/packages">
          <Button>
            Browse Packages <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Bookings
            </span>
            <CalendarCheck className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-stone-900">
            {analytics?.totalBookings ?? 0}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Awaiting Payment
            </span>
            <CreditCard className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-800">
            {analytics?.completedAwaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Due: {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Verified Spend
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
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
              You have {analytics?.completedAwaitingPaymentCount} completed booking(s) totaling{" "}
              {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)}.
            </p>
          </div>
          <Link href="/dashboard/customer/bookings">
            <Button size="sm">Pay Now</Button>
          </Link>
        </div>
      )}

      <StatusDistributionChart
        data={analytics?.statusDistribution ?? []}
        title="My Booking Status Breakdown"
      />
    </div>
  );
}
