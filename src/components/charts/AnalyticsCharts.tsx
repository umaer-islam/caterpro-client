"use client";

import { motion, useReducedMotion } from "motion/react";
import { Award, CheckCircle2, Clock, TrendingUp, Users } from "lucide-react";
import { useState } from "react";
import { formatBDT } from "@/lib/format";
import { Badge } from "../ui/Badge";
import { Card, CardHeader } from "../ui/Card";

const STATUS_COLORS: Record<string, { stroke: string; dot: string; bar: string }> = {
  Pending: { stroke: "#d97706", dot: "bg-amber-600", bar: "bg-amber-500" },
  Confirmed: { stroke: "#2563eb", dot: "bg-blue-600", bar: "bg-blue-500" },
  Preparation: { stroke: "#4f46e5", dot: "bg-indigo-600", bar: "bg-indigo-500" },
  "In Progress": { stroke: "#7c3aed", dot: "bg-violet-600", bar: "bg-violet-500" },
  Completed: { stroke: "#059669", dot: "bg-emerald-600", bar: "bg-emerald-500" },
  Rejected: { stroke: "#e11d48", dot: "bg-rose-600", bar: "bg-rose-500" },
  Cancelled: { stroke: "#78716c", dot: "bg-stone-500", bar: "bg-stone-400" },
};

const FALLBACK_COLOR = { stroke: "#b45309", dot: "bg-amber-700", bar: "bg-amber-700" };

export function MonthlyRevenueChart({
  data,
  title = "Monthly Verified Revenue",
}: {
  data: Array<{ month: string; revenue: number; transactions: number }>;
  title?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalTx = data.reduce((sum, d) => sum + d.transactions, 0);
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const avgMonthly = data.length > 0 ? Math.round(totalRevenue / data.length) : 0;
  const peakItem = data.reduce<(typeof data)[number] | null>(
    (best, cur) => (!best || cur.revenue > best.revenue ? cur : best),
    null
  );

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={title}
        description="Calculated exclusively from server-verified SSLCommerz transactions"
        action={
          peakItem ? (
            <Badge tone="amber">
              <TrendingUp className="h-3.5 w-3.5" />
              Peak: {peakItem.month}
            </Badge>
          ) : undefined
        }
      />
      <div className="p-6">
        {data.length === 0 ? (
          <p className="py-12 text-center text-sm text-stone-500">
            No verified payment transactions recorded yet.
          </p>
        ) : (
          <div className="space-y-5">
            {/* Animated Vertical Bar Stage */}
            <div className="relative pt-8">
              {/* Subtle horizontal guide lines */}
              <div className="pointer-events-none absolute inset-x-0 bottom-7 top-8 flex flex-col justify-between">
                {[1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="w-full border-t border-dashed border-stone-200/80"
                  />
                ))}
              </div>

              <div className="relative flex h-52 items-end justify-between gap-2 sm:gap-3 px-1">
                {data.map((item, idx) => {
                  const pct = Math.max(8, Math.round((item.revenue / maxRevenue) * 100));
                  const isHovered = hoveredIdx === idx;
                  const shortMonth = item.month.slice(5) || item.month;
                  return (
                    <div
                      key={item.month}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      tabIndex={0}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end outline-none"
                    >
                      {/* Floating Tooltip */}
                      {isHovered && (
                        <motion.div
                          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute -top-8 z-20 whitespace-nowrap rounded-lg bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg"
                        >
                          {formatBDT(item.revenue)} · {item.transactions} tx
                        </motion.div>
                      )}

                      <div className="flex h-[calc(100%-24px)] w-full items-end justify-center">
                        <motion.div
                          initial={reduceMotion ? false : { height: 0, opacity: 0.4 }}
                          animate={{ height: `${pct}%`, opacity: 1 }}
                          transition={{
                            duration: 0.65,
                            delay: idx * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-full max-w-12 rounded-t-xl transition-all duration-200 ${
                            isHovered
                              ? "bg-gradient-to-t from-amber-800 to-amber-400 shadow-[0_-4px_16px_-2px_rgba(217,119,6,0.45)]"
                              : "bg-gradient-to-t from-amber-700 to-amber-500/90"
                          }`}
                        />
                      </div>

                      <span
                        className={`mt-2 text-[11px] font-semibold transition-colors ${
                          isHovered ? "text-amber-800" : "text-stone-500"
                        }`}
                      >
                        {shortMonth}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Analytical Footer Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-stone-100 bg-stone-50/80 p-3.5 text-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  Total Revenue
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-stone-900">
                  {formatBDT(totalRevenue)}
                </p>
              </div>
              <div className="border-x border-stone-200/80">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  Avg / Month
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-amber-800">
                  {formatBDT(avgMonthly)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  Verified Tx
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-emerald-700">
                  {totalTx}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export function StatusDistributionChart({
  data,
  title = "Booking Status Distribution",
}: {
  data: Array<{ status: string; count: number }>;
  title?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const totalCount = data.reduce((sum, item) => sum + item.count, 0);
  const safeTotal = Math.max(totalCount, 1);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce<
    Array<{
      status: string;
      count: number;
      pct: number;
      dashLength: number;
      offset: number;
      color: { stroke: string; dot: string; bar: string };
    }>
  >((acc, item) => {
    const used = acc.reduce((sum, s) => sum + s.dashLength, 0);
    const pct = Math.round((item.count / safeTotal) * 100);
    const dashLength = (item.count / safeTotal) * circumference;
    acc.push({
      status: item.status,
      count: item.count,
      pct,
      dashLength,
      offset: -used,
      color: STATUS_COLORS[item.status] ?? FALLBACK_COLOR,
    });
    return acc;
  }, []);

  const activeItem = hoveredStatus
    ? segments.find((s) => s.status === hoveredStatus)
    : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={title}
        description="Live MongoDB aggregation across booking states"
      />
      <div className="p-6">
        {data.length === 0 ? (
          <p className="py-12 text-center text-sm text-stone-500">
            No bookings recorded yet.
          </p>
        ) : (
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            {/* Animated Donut Ring */}
            <div className="relative h-44 w-44 shrink-0">
              <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#f0ece6"
                  strokeWidth="16"
                />
                {segments.map((seg, idx) => {
                  const isDimmed = hoveredStatus !== null && hoveredStatus !== seg.status;
                  return (
                    <motion.circle
                      key={seg.status}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={seg.color.stroke}
                      strokeWidth={hoveredStatus === seg.status ? 20 : 16}
                      strokeDasharray={`${seg.dashLength} ${circumference}`}
                      strokeDashoffset={seg.offset}
                      strokeLinecap="butt"
                      opacity={isDimmed ? 0.3 : 1}
                      initial={
                        reduceMotion
                          ? false
                          : { strokeDasharray: `0 ${circumference}` }
                      }
                      animate={{
                        strokeDasharray: `${seg.dashLength} ${circumference}`,
                      }}
                      transition={{
                        duration: 0.75,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={() => setHoveredStatus(seg.status)}
                      onMouseLeave={() => setHoveredStatus(null)}
                      className="cursor-pointer transition-all duration-200"
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold text-stone-900">
                  {activeItem ? activeItem.count : totalCount}
                </span>
                <span className="max-w-20 truncate text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {activeItem ? activeItem.status : "Total"}
                </span>
              </div>
            </div>

            {/* Interactive Legend Bars */}
            <div className="w-full flex-1 space-y-3">
              {segments.map((seg) => (
                <div
                  key={seg.status}
                  onMouseEnter={() => setHoveredStatus(seg.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  className={`cursor-pointer rounded-xl px-2.5 py-1.5 transition ${
                    hoveredStatus === seg.status ? "bg-stone-100/80" : ""
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-stone-700">
                      <span className={`h-2.5 w-2.5 rounded-full ${seg.color.dot}`} />
                      {seg.status}
                    </span>
                    <span className="text-stone-900">
                      {seg.count} <span className="text-stone-400">({seg.pct}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      initial={reduceMotion ? false : { width: 0 }}
                      animate={{ width: `${Math.max(4, seg.pct)}%` }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${seg.color.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export function RevenueCollectionCard({
  received,
  awaitingAmount,
  awaitingCount,
  verifiedTransactions,
}: {
  received: number;
  awaitingAmount: number;
  awaitingCount: number;
  verifiedTransactions: number;
}) {
  const reduceMotion = useReducedMotion();
  const totalCompletedValue = received + awaitingAmount;
  const collectionPct =
    totalCompletedValue > 0
      ? Math.round((received / totalCompletedValue) * 100)
      : 0;

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-900">
            Payment Collection Health
          </h2>
          <p className="text-xs text-stone-500">
            Compares server-verified SSLCommerz revenue against completed unpaid bookings.
          </p>
        </div>
        <Badge tone="emerald">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {collectionPct}% Collected
        </Badge>
      </div>

      {/* Animated Collection Progress Bar */}
      <div className="mt-5">
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-stone-100">
          <motion.div
            initial={reduceMotion ? false : { width: 0 }}
            animate={{ width: `${collectionPct}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400"
          />
          {awaitingAmount > 0 && (
            <motion.div
              initial={reduceMotion ? false : { width: 0 }}
              animate={{ width: `${100 - collectionPct}%` }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-amber-400/90"
            />
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
            Revenue Received
          </span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-800">
            {formatBDT(received)}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-amber-800">
            <Clock className="h-3 w-3" />
            Awaiting Payment
          </span>
          <p className="mt-1 text-2xl font-extrabold text-amber-800">
            {formatBDT(awaitingAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-700">
            {awaitingCount} completed booking{awaitingCount === 1 ? "" : "s"}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wide text-stone-600">
            Successful Transactions
          </span>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">
            {verifiedTransactions}
          </p>
          <p className="mt-0.5 text-[11px] text-stone-500">
            Verified via gateway
          </p>
        </div>
      </div>
    </Card>
  );
}

export function PopularPackagesChart({
  data,
  title = "Top Performing Packages",
}: {
  data: Array<{
    packageId: string;
    title: string;
    bookingCount: number;
    totalGuests: number;
  }>;
  title?: string;
}) {
  const reduceMotion = useReducedMotion();
  const maxBookings = Math.max(...data.map((d) => d.bookingCount), 1);

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={title}
        description="Ranked by non-cancelled booking volume & total guests served"
        action={
          <Badge tone="amber">
            <Award className="h-3.5 w-3.5" />
            Leaderboard
          </Badge>
        }
      />
      <div className="p-6">
        {data.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500">
            No bookings recorded yet.
          </p>
        ) : (
          <div className="space-y-4">
            {data.map((pkg, idx) => {
              const widthPct = Math.max(8, Math.round((pkg.bookingCount / maxBookings) * 100));
              return (
                <div key={pkg.packageId} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          idx === 0
                            ? "bg-amber-700 text-white"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate font-bold text-stone-900">
                        {pkg.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-stone-600">
                      <span>{pkg.bookingCount} bookings</span>
                      <span className="inline-flex items-center gap-1 text-stone-500">
                        <Users className="h-3.5 w-3.5 text-amber-700" />
                        {pkg.totalGuests} guests
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      initial={reduceMotion ? false : { width: 0 }}
                      animate={{ width: `${widthPct}%` }}
                      transition={{
                        duration: 0.7,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-full ${
                        idx === 0
                          ? "bg-gradient-to-r from-amber-700 to-amber-500"
                          : "bg-stone-700"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}

export function PackageStatusCard({
  data,
}: {
  data: Array<{ status: string; count: number }>;
}) {
  const reduceMotion = useReducedMotion();
  const total = Math.max(
    data.reduce((sum, d) => sum + d.count, 0),
    1
  );

  const toneFor = (st: string) =>
    st === "published"
      ? "bg-emerald-600"
      : st === "draft"
        ? "bg-amber-500"
        : "bg-stone-400";

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-900">
            Catalog Health
          </h2>
          <p className="text-xs text-stone-500">
            Package visibility across the marketplace
          </p>
        </div>
        <span className="text-sm font-extrabold text-stone-900">
          {data.reduce((s, d) => s + d.count, 0)} total
        </span>
      </div>

      <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-stone-100">
        {data.map((item, idx) => (
          <motion.div
            key={item.status}
            initial={reduceMotion ? false : { width: 0 }}
            animate={{ width: `${(item.count / total) * 100}%` }}
            transition={{ duration: 0.7, delay: idx * 0.1 }}
            className={`h-full ${toneFor(item.status)}`}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {["published", "draft", "archived"].map((st) => {
          const val = data.find((d) => d.status === st)?.count ?? 0;
          return (
            <div key={st} className="rounded-xl bg-stone-50 p-2.5">
              <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold capitalize text-stone-500">
                <span className={`h-2 w-2 rounded-full ${toneFor(st)}`} />
                {st}
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-stone-900">
                {val}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
