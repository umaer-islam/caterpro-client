"use client";

import { Clock, CreditCard, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  getPaymentStatusTone,
} from "@/lib/format";
import type {
  AdminAnalytics,
  Booking,
  PaginationMeta,
  PaymentRecord,
} from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [awaitingBookings, setAwaitingBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [selectedTxn, setSelectedTxn] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.payments.listAdmin({
        status: statusFilter || undefined,
        page,
        limit,
      }),
      api.analytics.admin(),
      api.bookings.listAdmin({ status: "Completed", limit: 50 }),
    ])
      .then(([payRes, anaRes, bookRes]) => {
        if (!active) return;
        setPayments(payRes.items);
        setPagination(payRes.pagination);
        setAnalytics(anaRes);
        setAwaitingBookings(
          bookRes.items.filter((b) => b.paymentStatus !== "paid")
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, page, limit]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            SSLCommerz Transactions
          </h1>
          <p className="text-sm text-stone-500">
            Audit platform revenue, payment attempts, verified settlements, and
            completed bookings awaiting payment.
          </p>
        </div>

        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="All Statuses"
          className="w-full sm:w-52"
          options={[
            { value: "", label: "All Statuses" },
            { value: "paid", label: "Paid (Verified)" },
            { value: "initiated", label: "Pending / Initiated" },
            { value: "failed", label: "Failed" },
            { value: "cancelled", label: "Cancelled" },
            { value: "refunded", label: "Refunded" },
          ]}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Platform Revenue
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {formatBDT(analytics?.totalRevenue ?? 0)}
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Verified Transactions
            </span>
            <CreditCard className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900 tabular-nums">
            {analytics?.verifiedTransactions ?? 0}
          </p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Completed Awaiting Payment
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-800 tabular-nums">
            {analytics?.completedAwaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)} pending
          </p>
        </Card>
      </div>

      {awaitingBookings.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-amber-200 bg-amber-50/70 px-5 py-3.5 sm:px-6">
            <h2 className="font-serif text-base font-bold text-amber-950 sm:text-lg">
              Completed Bookings With Pending Payments ({awaitingBookings.length})
            </h2>
          </div>

          {/* Mobile Awaiting Cards */}
          <div className="divide-y divide-stone-100 md:hidden">
            {awaitingBookings.map((b) => (
              <Link
                key={b._id}
                href={`/dashboard/bookings/${b._id}`}
                className="block p-4 hover:bg-amber-50/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-amber-800">
                      {b.bookingCode}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-stone-900">
                      {b.customerName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {b.packageSnapshot.managerName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-amber-800 tabular-nums">
                      {formatBDT(b.totalAmount)}
                    </p>
                    <Badge tone={getPaymentStatusTone(b.paymentStatus)} className="mt-1">
                      {b.paymentStatus}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3">Booking</th>
                  <th className="whitespace-nowrap px-5 py-3">Customer</th>
                  <th className="whitespace-nowrap px-5 py-3">Manager</th>
                  <th className="whitespace-nowrap px-5 py-3">Amount Due</th>
                  <th className="whitespace-nowrap px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {awaitingBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs">
                      <Link
                        href={`/dashboard/bookings/${b._id}`}
                        className="font-bold text-amber-800 hover:underline"
                      >
                        {b.bookingCode}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold">
                      {b.customerName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-stone-600">
                      {b.packageSnapshot.managerName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-amber-800 tabular-nums">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                        {b.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {loading ? (
        <Card className="space-y-3 p-4 sm:p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No transactions found"
          description="Try switching the status filter above."
        />
      ) : (
        <>
          {/* Mobile Transaction Cards */}
          <div className="space-y-3 md:hidden">
            {payments.map((p) => (
              <Card key={p._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-stone-900">
                      {p.customerName || "Customer"}
                    </p>
                    <p className="break-all font-mono text-[11px] text-stone-500">
                      {p.tranId}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {p.managerName || "Partner"} · {p.cardType || "SSLCommerz"}
                    </p>
                  </div>
                  <Badge tone={getPaymentStatusTone(p.status)}>
                    {p.status}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                  <div>
                    <p className="text-sm font-bold text-stone-900 tabular-nums">
                      {formatBDT(p.amount)}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {formatDate(p.verifiedAt || p.createdAt)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedTxn(p)}
                  >
                    Details
                  </Button>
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
                    <th className="whitespace-nowrap px-5 py-3.5">Tran ID</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Customer</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Manager</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Amount</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Method</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Date</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-stone-50/60">
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                        {p.tranId}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold">
                        {p.customerName || "Customer"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {p.managerName || "Partner"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-bold tabular-nums">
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
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedTxn(p)}
                        >
                          View
                        </Button>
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
            itemLabel="transactions"
            disabled={loading}
          />
        </>
      )}

      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title="Transaction Details"
        description={selectedTxn?.tranId}
      >
        {selectedTxn && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Status</span>
              <Badge tone={getPaymentStatusTone(selectedTxn.status)}>
                {selectedTxn.status}
              </Badge>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Booking</span>
              <Link
                href={`/dashboard/bookings/${selectedTxn.bookingId}`}
                className="font-mono font-bold text-amber-800 hover:underline"
                onClick={() => setSelectedTxn(null)}
              >
                {selectedTxn.bookingCode}
              </Link>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Customer</span>
              <span className="text-right font-semibold">
                {selectedTxn.customerName || "Customer"}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Manager</span>
              <span className="text-right font-semibold">
                {selectedTxn.managerName || "Partner"}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Amount</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatBDT(selectedTxn.amount)}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Method</span>
              <span className="text-right">
                {selectedTxn.cardType || "SSLCommerz"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-stone-500">Timestamp</span>
              <span className="text-right text-xs">
                {formatDateTime(selectedTxn.verifiedAt || selectedTxn.createdAt)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
