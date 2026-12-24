"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  ChefHat,
  Clock,
  CreditCard,
  Download,
  FolderTree,
  Gauge,
  Package,
  PartyPopper,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  MonthlyRevenueChart,
  PackageStatusCard,
  PopularPackagesChart,
  RevenueCollectionCard,
  StatusDistributionChart,
} from "@/components/charts/AnalyticsCharts";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import CountUp from "@/components/react-bits/CountUp";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardOverviewSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type {
  AdminAnalytics,
  AuditLogEntry,
  Booking,
  ManagerApplication,
  PaymentRecord,
} from "@/lib/types";

const noopSubscribe = () => () => {};

const QUICK_ACTIONS = [
  { href: "/dashboard/admin/bookings", label: "Bookings", keyHint: "G B", icon: CalendarCheck },
  { href: "/dashboard/admin/transactions", label: "Transactions", keyHint: "G T", icon: CreditCard },
  { href: "/dashboard/admin/managers", label: "Managers", keyHint: "G M", icon: ChefHat },
  { href: "/dashboard/admin/customers", label: "Customers", keyHint: "G C", icon: Users },
  { href: "/dashboard/admin/categories", label: "Categories", keyHint: "G K", icon: FolderTree },
  { href: "/dashboard/admin/packages", label: "Packages", keyHint: "G P", icon: Package },
  { href: "/dashboard/admin/audit-logs", label: "Audit Logs", keyHint: "G A", icon: ShieldAlert },
  { href: "/assistant", label: "CaterPro AI", keyHint: "Ctrl K", icon: Sparkles },
];

const STATUS_BADGE_TONE = (status: string): "emerald" | "amber" | "rose" | "neutral" | "blue" => {
  if (status === "Completed" || status === "paid" || status === "approved") return "emerald";
  if (status === "Pending" || status === "Preparation" || status === "pending" || status === "initiated") return "amber";
  if (status === "Confirmed" || status === "In Progress") return "blue";
  if (status === "Rejected" || status === "Cancelled" || status === "failed" || status === "cancelled" || status === "rejected") return "rose";
  return "neutral";
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const { resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentPayments, setRecentPayments] = useState<PaymentRecord[]>([]);
  const [pendingApps, setPendingApps] = useState<ManagerApplication[]>([]);
  const [pendingAppCount, setPendingAppCount] = useState(0);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [opsTab, setOpsTab] = useState("bookings");

  const loadAll = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [statsRes, bookingsRes, paymentsRes, appsRes, auditRes] =
        await Promise.allSettled([
          api.analytics.admin(),
          api.bookings.listAdmin({ limit: 8 }),
          api.payments.listAdmin({ limit: 8 }),
          api.managerApplications.listAdmin({ status: "pending", limit: 6 }),
          api.auditLogs.list({ limit: 8 }),
        ]);

      if (statsRes.status === "fulfilled") setAnalytics(statsRes.value);
      if (bookingsRes.status === "fulfilled") setRecentBookings(bookingsRes.value.items);
      if (paymentsRes.status === "fulfilled") setRecentPayments(paymentsRes.value.items);
      if (appsRes.status === "fulfilled") {
        setPendingApps(appsRes.value.items);
        setPendingAppCount(appsRes.value.pendingCount);
      }
      if (auditRes.status === "fulfilled") setAuditLogs(auditRes.value.items);

      setLastUpdated(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
      if (isManual) showToast("Admin dashboard refreshed with live data", "success");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.analytics.admin(),
      api.bookings.listAdmin({ limit: 8 }),
      api.payments.listAdmin({ limit: 8 }),
      api.managerApplications.listAdmin({ status: "pending", limit: 6 }),
      api.auditLogs.list({ limit: 8 }),
    ])
      .then(([statsRes, bookingsRes, paymentsRes, appsRes, auditRes]) => {
        if (!active) return;
        if (statsRes.status === "fulfilled") setAnalytics(statsRes.value);
        if (bookingsRes.status === "fulfilled") setRecentBookings(bookingsRes.value.items);
        if (paymentsRes.status === "fulfilled") setRecentPayments(paymentsRes.value.items);
        if (appsRes.status === "fulfilled") {
          setPendingApps(appsRes.value.items);
          setPendingAppCount(appsRes.value.pendingCount);
        }
        if (auditRes.status === "fulfilled") setAuditLogs(auditRes.value.items);
        setLastUpdated(
          new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Listen to global hotkey `R` / Command Palette refresh event
  useEffect(() => {
    const handler = () => void loadAll(true);
    window.addEventListener("caterpro:dashboard-refresh", handler);
    return () => window.removeEventListener("caterpro:dashboard-refresh", handler);
  }, [loadAll]);

  const completedEvents =
    analytics?.statusDistribution.find((s) => s.status === "Completed")?.count ?? 0;
  const pendingBookingsCount =
    analytics?.statusDistribution.find((s) => s.status === "Pending")?.count ?? 0;

  const derivedMetrics = useMemo(() => {
    const tx = analytics?.verifiedTransactions ?? 0;
    const rev = analytics?.totalRevenue ?? 0;
    const awaiting = analytics?.completedAwaitingPaymentAmount ?? 0;
    const avgOrder = tx > 0 ? Math.round(rev / tx) : 0;
    const collectionRate =
      rev + awaiting > 0 ? Math.round((rev / (rev + awaiting)) * 100) : 100;
    const activeTotal = (analytics?.statusDistribution ?? [])
      .filter((s) => s.status !== "Cancelled" && s.status !== "Rejected")
      .reduce((acc, s) => acc + s.count, 0);
    const completionRate =
      activeTotal > 0 ? Math.round((completedEvents / activeTotal) * 100) : 0;
    const guestsServed = (analytics?.popularPackages ?? []).reduce(
      (acc, p) => acc + (p.totalGuests || 0),
      0
    );
    return { avgOrder, collectionRate, completionRate, guestsServed };
  }, [analytics, completedEvents]);

  const handleExportCsv = () => {
    if (!analytics) return;
    const rows: string[][] = [
      ["Metric", "Value"],
      ["Total Users", String(analytics.totalUsers)],
      ["Registered Customers", String(analytics.usersByRole?.customer ?? 0)],
      ["Catering Managers", String(analytics.usersByRole?.manager ?? 0)],
      ["Total Packages", String(analytics.totalPackages)],
      ["Total Categories", String(analytics.totalCategories)],
      ["Total Bookings", String(analytics.totalBookings)],
      ["Completed Events", String(completedEvents)],
      ["Verified Revenue (BDT)", String(analytics.totalRevenue)],
      ["Verified Transactions", String(analytics.verifiedTransactions)],
      ["Awaiting Payment Count", String(analytics.completedAwaitingPaymentCount)],
      ["Awaiting Payment Amount (BDT)", String(analytics.completedAwaitingPaymentAmount)],
      ["Pending Manager Applications", String(pendingAppCount)],
      [],
      ["Month", "Revenue (BDT)", "Transactions"],
      ...analytics.monthlyRevenue.map((m) => [m.month, String(m.revenue), String(m.transactions)]),
      [],
      ["Popular Package", "Bookings", "Total Guests"],
      ...analytics.popularPackages.map((p) => [p.title, String(p.bookingCount), String(p.totalGuests)]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `caterpro-admin-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported analytics CSV snapshot", "success");
  };

  if (loading) {
    return (
      <DashboardOverviewSkeleton
        kpiCount={6}
        kpiCols="sm:grid-cols-2 lg:grid-cols-3"
      />
    );
  }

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
      sub: `${pendingAppCount} pending applications`,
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
      sub: `${pendingBookingsCount} awaiting confirmation`,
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

  const opsTabs = [
    { id: "bookings", label: "Recent Bookings", badge: recentBookings.length },
    { id: "payments", label: "Transactions", badge: recentPayments.length },
    { id: "applications", label: "Pending Apps", badge: pendingAppCount },
    { id: "audit", label: "Audit Feed", badge: auditLogs.length },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-gradient-to-r from-stone-900 via-stone-900 to-amber-950 p-6 text-white shadow-lg"
      >
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge
              tone="amber"
              className="border-amber-400/30 bg-amber-500/20 text-amber-200"
            >
              <ShieldCheck className="h-3 w-3" />
              Live MongoDB Aggregation
            </Badge>
            {lastUpdated && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-stone-300">
                <Clock className="h-3 w-3 text-emerald-400" />
                Synced {lastUpdated}
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-stone-300">
            Real-time intelligence, live queues, and keyboard-first operations. Press{" "}
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
              Ctrl K
            </kbd>{" "}
            to jump anywhere or{" "}
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
              ?
            </kbd>{" "}
            for hotkeys.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadAll(true)}
            disabled={refreshing}
            className="border border-stone-600/80 !bg-stone-800/90 text-white hover:!bg-stone-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            className="border border-stone-600/80 !bg-stone-800/90 text-white hover:!bg-stone-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Link href="/dashboard/admin/managers?tab=applications">
            <Button size="sm">
              Review Applications <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Action-Required Alerts Strip */}
      {(pendingAppCount > 0 ||
        (analytics?.completedAwaitingPaymentCount ?? 0) > 0 ||
        pendingBookingsCount > 0) && (
        <div className="grid gap-3 md:grid-cols-3">
          {pendingAppCount > 0 && (
            <Link
              href="/dashboard/admin/managers?tab=applications"
              className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm transition hover:border-amber-400"
            >
              <span className="flex items-center gap-2.5 font-semibold text-amber-950">
                <UserCheck className="h-4.5 w-4.5 text-amber-700" />
                {pendingAppCount} manager {pendingAppCount === 1 ? "application" : "applications"} awaiting review
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-amber-700" />
            </Link>
          )}
          {(analytics?.completedAwaitingPaymentCount ?? 0) > 0 && (
            <Link
              href="/dashboard/admin/bookings?status=Completed"
              className="flex items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50/80 px-4 py-3 text-sm transition hover:border-orange-400"
            >
              <span className="flex items-center gap-2.5 font-semibold text-stone-900">
                <AlertCircle className="h-4.5 w-4.5 text-orange-600" />
                {analytics?.completedAwaitingPaymentCount} unpaid completed ({formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)})
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-orange-600" />
            </Link>
          )}
          {pendingBookingsCount > 0 && (
            <Link
              href="/dashboard/admin/bookings?status=Pending"
              className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-3 text-sm transition hover:border-blue-400"
            >
              <span className="flex items-center gap-2.5 font-semibold text-blue-950">
                <Clock className="h-4.5 w-4.5 text-blue-700" />
                {pendingBookingsCount} pending {pendingBookingsCount === 1 ? "booking" : "bookings"} need response
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-blue-700" />
            </Link>
          )}
        </div>
      )}

      {/* Quick Action Shortcut Dock */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-8">
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between gap-2 rounded-xl border border-stone-200/90 bg-white px-3 py-2.5 transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Icon className="h-4 w-4 shrink-0 text-amber-700" />
                <span className="truncate text-xs font-semibold text-stone-800">
                  {item.label}
                </span>
              </span>
              <kbd className="hidden xl:inline-block shrink-0 rounded border border-stone-200 bg-stone-50 px-1 py-0.5 font-mono text-[9px] font-bold text-stone-400 group-hover:border-amber-300 group-hover:text-amber-700">
                {item.keyHint}
              </kbd>
            </Link>
          );
        })}
      </div>

      {/* 6 Animated KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <SpotlightCard
                theme={isDark ? "dark" : "light"}
                spotlightColor="#d97706"
                intensity={isDark ? 0.2 : 0.14}
                borderGlow={0.45}
                className="h-full rounded-2xl border border-stone-200/90 p-5 shadow-[0_8px_24px_-16px_rgba(28,25,23,0.16)]"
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

      {/* 4 Derived Intelligence Micro-Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            <TrendingUp className="h-3.5 w-3.5 text-amber-700" />
            Avg Order Value
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-stone-900">
            {formatBDT(derivedMetrics.avgOrder)}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            <Gauge className="h-3.5 w-3.5 text-emerald-700" />
            Collection Rate
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-emerald-700">
            {derivedMetrics.collectionRate}%
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            <Activity className="h-3.5 w-3.5 text-blue-700" />
            Completion Rate
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-blue-700">
            {derivedMetrics.completionRate}%
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            <Users className="h-3.5 w-3.5 text-amber-700" />
            Guests (Top Packages)
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-stone-900">
            {derivedMetrics.guestsServed.toLocaleString()}
          </p>
        </div>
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

      {/* Interactive Tabbed Live Operations Center */}
      <section className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              Live Operations Center
            </h2>
            <p className="text-xs text-stone-500">
              Real-time bookings, SSLCommerz transactions, partner applications, and security audit logs
            </p>
          </div>
          <div className="overflow-x-auto">
            <PillTabs
              tabs={opsTabs}
              value={opsTab}
              onValueChange={setOpsTab}
              label="Operations feed tabs"
              className="border border-stone-200/80 bg-stone-100"
            />
          </div>
        </div>

        <div className="mt-5">
          <AnimatePresence mode="wait">
            {opsTab === "bookings" && (
              <motion.div
                key="bookings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="overflow-x-auto"
              >
                {recentBookings.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500">
                    No bookings recorded yet.
                  </p>
                ) : (
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-100 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        <th className="pb-2.5 pr-4">Code</th>
                        <th className="pb-2.5 pr-4">Customer</th>
                        <th className="pb-2.5 pr-4">Package</th>
                        <th className="pb-2.5 pr-4">Event Date</th>
                        <th className="pb-2.5 pr-4 text-right">Amount</th>
                        <th className="pb-2.5 pr-4">Status</th>
                        <th className="pb-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {recentBookings.map((b) => (
                        <tr key={b._id} className="hover:bg-stone-50/70">
                          <td className="py-3 pr-4 font-mono text-xs font-semibold text-stone-700">
                            {b.bookingCode}
                          </td>
                          <td className="py-3 pr-4 font-medium text-stone-900">
                            {b.customerName}
                          </td>
                          <td className="py-3 pr-4 text-stone-600 max-w-52 truncate">
                            {b.packageSnapshot?.title}
                          </td>
                          <td className="py-3 pr-4 text-xs text-stone-500">
                            {formatDate(b.eventDate)}
                          </td>
                          <td className="py-3 pr-4 text-right font-bold text-stone-900">
                            {formatBDT(b.totalAmount)}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge tone={STATUS_BADGE_TONE(b.status)}>
                              {b.status}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              href={`/dashboard/bookings/${b._id}`}
                              className="text-xs font-semibold text-amber-800 hover:underline"
                            >
                              View →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </motion.div>
            )}

            {opsTab === "payments" && (
              <motion.div
                key="payments"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="overflow-x-auto"
              >
                {recentPayments.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500">
                    No payment transactions yet.
                  </p>
                ) : (
                  <table className="w-full min-w-[660px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-100 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        <th className="pb-2.5 pr-4">Transaction ID</th>
                        <th className="pb-2.5 pr-4">Booking</th>
                        <th className="pb-2.5 pr-4">Customer</th>
                        <th className="pb-2.5 pr-4 text-right">Amount</th>
                        <th className="pb-2.5 pr-4">Status</th>
                        <th className="pb-2.5 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {recentPayments.map((p) => (
                        <tr key={p._id} className="hover:bg-stone-50/70">
                          <td className="py-3 pr-4 font-mono text-xs text-stone-700">
                            {p.tranId}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-stone-500">
                            {p.bookingCode}
                          </td>
                          <td className="py-3 pr-4 font-medium text-stone-900">
                            {p.customerName || "—"}
                          </td>
                          <td className="py-3 pr-4 text-right font-bold text-emerald-700">
                            {formatBDT(p.amount)}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge tone={STATUS_BADGE_TONE(p.status)}>
                              {p.status}
                            </Badge>
                          </td>
                          <td className="py-3 text-right text-xs text-stone-500">
                            {formatDate(p.verifiedAt || p.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </motion.div>
            )}

            {opsTab === "applications" && (
              <motion.div
                key="applications"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                {pendingApps.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500">
                    All manager applications have been reviewed.
                  </p>
                ) : (
                  pendingApps.map((app) => (
                    <div
                      key={app._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-[#faf8f5] p-4"
                    >
                      <div>
                        <p className="font-bold text-stone-900">
                          {app.businessName}{" "}
                          <span className="font-normal text-xs text-stone-500">
                            by {app.userName} ({app.userEmail})
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-stone-600">
                          {app.yearsExperience} yrs exp · Up to {app.maxGuestCapacity} guests ·{" "}
                          {app.specialties.slice(0, 3).join(", ")}
                        </p>
                      </div>
                      <Link href="/dashboard/admin/managers?tab=applications">
                        <Button size="sm">Review</Button>
                      </Link>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {opsTab === "audit" && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="divide-y divide-stone-100"
              >
                {auditLogs.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500">
                    No audit log entries recorded yet.
                  </p>
                ) : (
                  auditLogs.map((log) => (
                    <div
                      key={log._id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="amber">{log.action}</Badge>
                        <span className="text-xs font-semibold uppercase text-stone-500">
                          {log.actorRole}
                        </span>
                        <span className="text-xs text-stone-500">
                          on {log.targetType}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-stone-400">
                        {formatDate(log.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
