"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  PartyPopper,
  Sparkles,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusDistributionChart } from "@/components/charts/AnalyticsCharts";
import CountUp from "@/components/react-bits/CountUp";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { DashboardOverviewSkeleton } from "@/components/ui/Skeleton";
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
      <DashboardOverviewSkeleton
        kpiCount={5}
        kpiCols="sm:grid-cols-2 lg:grid-cols-5"
        showBottomTable
      />
    );
  }

  const countByStatus = (status: string) =>
    analytics?.statusDistribution.find((s) => s.status === status)?.count ?? 0;

  const kpis = [
    {
      label: "Total Bookings",
      value: analytics?.totalBookings ?? 0,
      icon: CalendarCheck,
      iconWrap: "bg-amber-100 text-amber-800",
      valueColor: "text-stone-900",
      sub: "All event requests",
    },
    {
      label: "Pending Requests",
      value: countByStatus("Pending"),
      icon: Clock,
      iconWrap: "bg-amber-50 text-amber-700",
      valueColor: "text-amber-700",
      sub: "Awaiting confirmation",
    },
    {
      label: "Confirmed Bookings",
      value: countByStatus("Confirmed"),
      icon: CheckCircle2,
      iconWrap: "bg-blue-50 text-blue-700",
      valueColor: "text-blue-700",
      sub: "Scheduled events",
    },
    {
      label: "Completed Events",
      value: countByStatus("Completed"),
      icon: PartyPopper,
      iconWrap: "bg-emerald-50 text-emerald-700",
      valueColor: "text-emerald-700",
      sub: "Delivered services",
    },
    {
      label: "Total Amount Paid",
      value: analytics?.totalVerifiedSpent ?? 0,
      isCurrency: true,
      icon: Wallet,
      iconWrap: "bg-emerald-100 text-emerald-800",
      valueColor: "text-emerald-700",
      sub: `${analytics?.verifiedPaymentsCount ?? 0} verified payments`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-gradient-to-r from-amber-50/90 via-white to-white p-6 shadow-[0_10px_30px_-20px_rgba(28,25,23,0.16)]"
      >
        <div>
          <Badge tone="amber" className="mb-2">
            <Sparkles className="h-3 w-3" />
            Customer Portal
          </Badge>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Customer Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track your catering events, pending requests, and post-completion payments in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/assistant">
            <Button variant="outline">Ask CaterPro AI</Button>
          </Link>
          <Link href="/dashboard/customer/packages">
            <Button>
              Explore Packages <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* 5 Animated KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                    {kpi.label}
                  </span>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${kpi.iconWrap}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className={`mt-3 text-2xl font-extrabold ${kpi.valueColor}`}>
                  {kpi.isCurrency ? (
                    <>
                      BDT{" "}
                      <CountUp
                        to={kpi.value}
                        separator=","
                        duration={0.95}
                        trigger="load"
                      />
                    </>
                  ) : (
                    <CountUp to={kpi.value} duration={0.85} trigger="load" />
                  )}
                </p>
                <p className="mt-1 text-xs text-stone-500">{kpi.sub}</p>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Awaiting Payment Callout */}
      {(analytics?.completedAwaitingPaymentCount ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/70 p-5 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-amber-950">
                Completed Events Ready for Payment
              </h3>
              <p className="text-sm text-amber-900">
                You have {analytics?.completedAwaitingPaymentCount} completed
                booking(s) totaling{" "}
                <strong>{formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)}</strong>.
              </p>
            </div>
          </div>
          <Link href="/dashboard/customer/bookings">
            <Button size="sm">
              Pay Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      )}

      {/* Main Analytics Split: Recent Bookings + Interactive Donut */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="h-full overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-6 py-4">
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
                className="text-xs font-bold text-amber-800 hover:underline"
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
                  <thead className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                    <tr>
                      <th className="px-5 py-3">Code</th>
                      <th className="px-5 py-3">Package</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {recentBookings.map((booking) => (
                      <tr
                        key={booking._id}
                        className="transition hover:bg-amber-50/40"
                      >
                        <td className="px-5 py-3 font-mono text-xs">
                          <Link
                            href={`/dashboard/customer/bookings/${booking._id}`}
                            className="font-bold text-amber-800 hover:underline"
                          >
                            {booking.bookingCode}
                          </Link>
                        </td>
                        <td className="max-w-44 truncate px-5 py-3 font-semibold text-stone-900">
                          {booking.packageSnapshot.title}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-xs text-stone-600">
                          {formatDate(booking.eventDate)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 font-bold text-stone-900">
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
        </div>

        <div className="lg:col-span-5">
          <StatusDistributionChart
            data={analytics?.statusDistribution ?? []}
            title="My Booking Breakdown"
          />
        </div>
      </div>
    </div>
  );
}
