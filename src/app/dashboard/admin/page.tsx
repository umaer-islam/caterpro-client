"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  Package,
  PartyPopper,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  MonthlyRevenueChart,
  PackageStatusCard,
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
    return (
      <DashboardOverviewSkeleton
        kpiCount={6}
        kpiCols="sm:grid-cols-2 lg:grid-cols-3"
      />
    );
  }

  const completedEvents =
    analytics?.statusDistribution.find((s) => s.status === "Completed")?.count ??
    0;

  const kpis = [
    {
      label: "Registered Customers",
      value: analytics?.usersByRole?.customer ?? 0,
      icon: Users,
      iconWrap: "bg-amber-100 text-amber-800",
      valueColor: "text-stone-900",
      sub: `${analytics?.totalUsers ?? 0} total platform accounts`,
    },
    {
      label: "Catering Managers",
      value: analytics?.usersByRole?.manager ?? 0,
      icon: ChefHat,
      iconWrap: "bg-amber-50 text-amber-700",
      valueColor: "text-stone-900",
      sub: "Authorized vendor partners",
    },
    {
      label: "Catering Packages",
      value: analytics?.totalPackages ?? 0,
      icon: Package,
      iconWrap: "bg-stone-100 text-stone-700",
      valueColor: "text-stone-900",
      sub: `Across ${analytics?.totalCategories ?? 0} categories`,
    },
    {
      label: "Total Bookings",
      value: analytics?.totalBookings ?? 0,
      icon: CalendarCheck,
      iconWrap: "bg-blue-50 text-blue-700",
      valueColor: "text-blue-700",
      sub: "All-time platform volume",
    },
    {
      label: "Completed Events",
      value: completedEvents,
      icon: PartyPopper,
      iconWrap: "bg-emerald-50 text-emerald-700",
      valueColor: "text-emerald-700",
      sub: `${analytics?.completedAwaitingPaymentCount ?? 0} awaiting payment (${formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)})`,
    },
    {
      label: "Total Revenue Received",
      value: analytics?.totalRevenue ?? 0,
      isCurrency: true,
      icon: Wallet,
      iconWrap: "bg-emerald-100 text-emerald-800",
      valueColor: "text-emerald-700",
      sub: `${analytics?.verifiedTransactions ?? 0} verified transactions`,
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-gradient-to-r from-stone-900 via-stone-900 to-amber-950 p-6 text-white shadow-lg"
      >
        <div>
          <Badge tone="amber" className="mb-2 bg-amber-500/20 text-amber-200 border-amber-400/30">
            <ShieldCheck className="h-3 w-3" />
            Live MongoDB Aggregation
          </Badge>
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-stone-300">
            Real-time intelligence across users, catering partners, bookings, and verified transactions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/admin/managers?tab=applications">
            <Button>
              Review Applications <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard/admin/transactions">
            <Button
              variant="secondary"
              className="border border-stone-600/80 !bg-stone-800/90 text-white hover:!bg-stone-700"
            >
              Transactions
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

      {/* Collection Health + Catalog Health */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <RevenueCollectionCard
            received={analytics?.totalRevenue ?? 0}
            awaitingAmount={analytics?.completedAwaitingPaymentAmount ?? 0}
            awaitingCount={analytics?.completedAwaitingPaymentCount ?? 0}
            verifiedTransactions={analytics?.verifiedTransactions ?? 0}
          />
        </div>
        <div className="lg:col-span-4">
          <PackageStatusCard data={analytics?.packagesByStatus ?? []} />
        </div>
      </div>

      {/* Charts */}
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

      {/* Ranked Leaderboard */}
      <PopularPackagesChart
        data={analytics?.popularPackages ?? []}
        title="Top Performing Packages Across Platform"
      />
    </div>
  );
}
