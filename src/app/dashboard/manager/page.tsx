"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Package,
  PartyPopper,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  PopularPackagesChart,
  RevenueCollectionCard,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
import CountUp from "@/components/react-bits/CountUp";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardOverviewSkeleton } from "@/components/ui/Skeleton";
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
    return (
      <DashboardOverviewSkeleton
        kpiCount={6}
        kpiCols="sm:grid-cols-2 lg:grid-cols-3"
      />
    );
  }

  const countByStatus = (status: string) =>
    analytics?.statusDistribution.find((s) => s.status === status)?.count ?? 0;

  const kpis = [
    {
      label: "Total Catering Packages",
      value: analytics?.totalPackages ?? 0,
      icon: Package,
      iconWrap: "bg-amber-100 text-amber-800",
      valueColor: "text-stone-900",
      sub: "Published & draft menus",
    },
    {
      label: "Pending Booking Requests",
      value: countByStatus("Pending"),
      icon: Clock,
      iconWrap: "bg-amber-50 text-amber-700",
      valueColor: "text-amber-700",
      sub: `${analytics?.totalBookings ?? 0} total bookings overall`,
    },
    {
      label: "Confirmed Bookings",
      value: countByStatus("Confirmed"),
      icon: CheckCircle2,
      iconWrap: "bg-blue-50 text-blue-700",
      valueColor: "text-blue-700",
      sub: "Ready for preparation",
    },
    {
      label: "Completed Events",
      value: countByStatus("Completed"),
      icon: PartyPopper,
      iconWrap: "bg-emerald-50 text-emerald-700",
      valueColor: "text-emerald-700",
      sub: "Successfully delivered",
    },
    {
      label: "Total Verified Revenue",
      value: analytics?.totalRevenue ?? 0,
      isCurrency: true,
      icon: Wallet,
      iconWrap: "bg-emerald-100 text-emerald-800",
      valueColor: "text-emerald-700",
      sub: `${analytics?.verifiedTransactions ?? 0} verified transactions`,
    },
    {
      label: "Completed Awaiting Payment",
      value: analytics?.completedAwaitingPaymentCount ?? 0,
      icon: TrendingUp,
      iconWrap: "bg-orange-50 text-amber-800",
      valueColor: "text-amber-800",
      sub: `${formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)} pending`,
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-gradient-to-r from-amber-50/90 via-white to-white p-6 shadow-[0_10px_30px_-20px_rgba(28,25,23,0.16)]"
      >
        <div>
          <Badge tone="amber" className="mb-2">
            <ChefHat className="h-3 w-3" />
            Manager Command Center
          </Badge>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Manager Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Live analytics for packages, booking requests, event progression, and verified SSLCommerz revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/manager/payments">
            <Button variant="outline">Payment Overview</Button>
          </Link>
          <Link href="/dashboard/manager/packages">
            <Button>
              Manage Packages <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* 6 Animated KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
            >
              <SpotlightCard
                theme="light"
                spotlightColor="#d97706"
                intensity={0.14}
                borderGlow={0.45}
                className="h-full rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(28,25,23,0.16)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                    {kpi.label}
                  </span>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.iconWrap}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className={`mt-3 text-3xl font-extrabold ${kpi.valueColor}`}>
                  {kpi.isCurrency ? (
                    <>
                      BDT{" "}
                      <CountUp
                        to={kpi.value}
                        separator=","
                        duration={1}
                        trigger="load"
                      />
                    </>
                  ) : (
                    <CountUp to={kpi.value} duration={0.9} trigger="load" />
                  )}
                </p>
                <p className="mt-1 text-xs text-stone-500">{kpi.sub}</p>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Collection Health Meter */}
      <RevenueCollectionCard
        received={analytics?.totalRevenue ?? 0}
        awaitingAmount={analytics?.completedAwaitingPaymentAmount ?? 0}
        awaitingCount={analytics?.completedAwaitingPaymentCount ?? 0}
        verifiedTransactions={analytics?.verifiedTransactions ?? 0}
      />

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyRevenueChart data={analytics?.monthlyRevenue ?? []} />
        <StatusDistributionChart data={analytics?.statusDistribution ?? []} />
      </div>

      {/* Ranked Popular Packages */}
      <PopularPackagesChart
        data={analytics?.popularPackages ?? []}
        title="Popular Catering Packages"
      />
    </div>
  );
}
