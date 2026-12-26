"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Printer,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  getPaymentStatusTone,
} from "@/lib/format";
import type { PaginationMeta, PaymentRecord } from "@/lib/types";

const DEFAULT_LIMIT = 12;

function CustomerPaymentsInner() {
  const prefersReduced = useReducedMotion();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const tranIdParam = searchParams.get("tranId");

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [copiedTran, setCopiedTran] = useState(false);

  useEffect(() => {
    let active = true;
    api.payments
      .listMy({ page, limit })
      .then((res) => {
        if (!active) return;
        setPayments(res.items);
        setPagination(res.pagination);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, limit]);

  const matchedPayment = useMemo(() => {
    if (!tranIdParam) return null;
    return payments.find((p) => p.tranId === tranIdParam) ?? null;
  }, [payments, tranIdParam]);

  const totalPaid = useMemo(
    () =>
      payments
        .filter((p) => p.status === "paid")
        .reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const handleCopyTran = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedTran(true);
      setTimeout(() => setCopiedTran(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Full post-completion payments processed securely via SSLCommerz.
          </p>
        </div>

        {!loading && totalPaid > 0 && (
          <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 sm:self-auto">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span className="text-xs font-medium text-emerald-800">
              Total Paid:
            </span>
            <span className="text-sm font-extrabold text-emerald-900 tabular-nums">
              {formatBDT(totalPaid)}
            </span>
          </div>
        )}
      </div>

      {/* Dedicated Paid / Payment Success Receipt Screen */}
      {statusParam === "success" && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Card className="relative overflow-hidden border-emerald-200/90 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 p-6 shadow-md sm:p-8 print:shadow-none">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-400/15 blur-2xl"
            />

            <div className="relative flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-6">
              {/* Animated Emerald Checkmark Seal */}
              <motion.div
                initial={prefersReduced ? false : { scale: 0.5, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 18,
                  delay: 0.08,
                }}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_14px_32px_-12px_rgba(5,150,105,0.65)] ring-8 ring-emerald-100"
              >
                <CheckCircle2 className="h-8 w-8" />
              </motion.div>

              <div className="mt-4 min-w-0 flex-1 sm:mt-0">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <Badge tone="emerald">Paid &amp; Server-Verified</Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500">
                    <BrandIcon className="h-4 w-4" /> SSLCommerz Receipt
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                  Payment Successful!
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Thank you—your full catering settlement has been verified
                  directly with SSLCommerz and your booking is now marked{" "}
                  <strong className="text-emerald-700">Paid</strong>.
                </p>

                {/* Receipt Summary Grid */}
                <div className="mt-5 grid gap-3 rounded-2xl border border-emerald-200/70 bg-white/90 p-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Amount Paid
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-emerald-700 tabular-nums">
                      {matchedPayment
                        ? formatBDT(matchedPayment.amount)
                        : loading
                          ? "Loading…"
                          : "Verified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Booking Code
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-stone-900">
                      {matchedPayment?.bookingCode || "Confirmed"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Payment Method
                    </p>
                    <p className="mt-1 text-sm font-semibold text-stone-800">
                      {matchedPayment?.cardType || "SSLCommerz"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Verified At
                    </p>
                    <p className="mt-1 text-xs font-medium text-stone-700">
                      {matchedPayment
                        ? formatDateTime(
                            matchedPayment.verifiedAt || matchedPayment.createdAt
                          )
                        : "Just now"}
                    </p>
                  </div>

                  {tranIdParam && (
                    <div className="border-t border-stone-100 pt-3 sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                          Transaction ID
                        </p>
                        <p className="break-all font-mono text-xs font-semibold text-stone-700">
                          {tranIdParam}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyTran(tranIdParam)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-amber-400 hover:text-amber-800 print:hidden"
                      >
                        {copiedTran ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy ID
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap print:hidden">
                  {matchedPayment?.bookingId ? (
                    <Link href={`/dashboard/customer/bookings/${matchedPayment.bookingId}`}>
                      <Button className="w-full sm:w-auto">
                        <CalendarCheck className="h-4 w-4" />
                        View Booking &amp; Leave Review
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/dashboard/customer/bookings">
                      <Button className="w-full sm:w-auto">
                        <CalendarCheck className="h-4 w-4" />
                        Go to My Bookings
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.print()}
                    className="w-full sm:w-auto"
                  >
                    <Printer className="h-4 w-4" />
                    Print Receipt
                  </Button>

                  <Link href="/packages">
                    <Button variant="ghost" className="w-full sm:w-auto">
                      Explore More Menus
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Failed / Cancelled / Error Banner */}
      {(statusParam === "failed" ||
        statusParam === "cancelled" ||
        statusParam === "error") && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-rose-200 bg-rose-50/90 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
                <div>
                  <p className="font-serif text-lg font-bold text-rose-900">
                    Payment Not Completed ({statusParam})
                  </p>
                  <p className="mt-0.5 text-sm text-rose-800/90">
                    No charge was recorded for this attempt. You can retry full
                    payment anytime from your Completed booking.
                  </p>
                  {tranIdParam && (
                    <p className="mt-1 break-all font-mono text-xs text-rose-700">
                      Ref: {tranIdParam}
                    </p>
                  )}
                </div>
              </div>
              <Link href="/dashboard/customer/bookings" className="shrink-0">
                <Button variant="outline" className="w-full border-rose-300 text-rose-900 hover:bg-rose-100 sm:w-auto">
                  Retry from My Bookings
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      )}

      {/* History List: Mobile Cards + Desktop Table */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No payment transactions yet"
          description="Payments become available once your catering event reaches Completed status."
        />
      ) : (
        <>
          {/* Mobile / Small Tablet Cards */}
          <div className="space-y-3 md:hidden">
            {payments.map((p) => (
              <Card key={p._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900">
                      {p.bookingCode}
                    </p>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-stone-500">
                      {p.tranId}
                    </p>
                  </div>
                  <Badge tone={getPaymentStatusTone(p.status)}>
                    {p.status}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                  <span className="text-stone-500">
                    {p.cardType || "SSLCommerz"} ·{" "}
                    {formatDate(p.verifiedAt || p.createdAt)}
                  </span>
                  <span className="text-sm font-bold text-stone-900 tabular-nums">
                    {formatBDT(p.amount)}
                  </span>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">Transaction ID</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Booking</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Amount</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Method</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {payments.map((p) => (
                    <tr
                      key={p._id}
                      className={
                        p.tranId === tranIdParam
                          ? "bg-emerald-50/50"
                          : "hover:bg-stone-50/60"
                      }
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-stone-700">
                        {p.tranId}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-stone-900">
                        <Link
                          href={`/dashboard/customer/bookings/${p.bookingId}`}
                          className="hover:text-amber-800 hover:underline"
                        >
                          {p.bookingCode}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-bold text-stone-900 tabular-nums">
                        {formatBDT(p.amount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {p.cardType || "SSLCommerz"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone={getPaymentStatusTone(p.status)}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-500">
                        {formatDate(p.verifiedAt || p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[12, 24, 50]}
            itemLabel="payments"
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}

export default function CustomerPaymentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} columns={5} withHeader />}>
      <CustomerPaymentsInner />
    </Suspense>
  );
}
