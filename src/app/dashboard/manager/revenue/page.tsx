"use client";

import {
  Clock,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MonthlyRevenueChart } from "@/components/charts/AnalyticsCharts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import {
  KpiGridSkeleton,
  PageHeaderSkeleton,
  RevenueChartSkeleton,
  TableSkeleton,
} from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  getPaymentStatusTone,
} from "@/lib/format";
import type {
  Booking,
  ManagerAnalytics,
  PaginationMeta,
  PaymentRecord,
} from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function ManagerRevenuePage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [awaitingBookings, setAwaitingBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<ManagerAnalytics | null>(null);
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
  const [tableLoading, setTableLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.payments.listManager({ page, limit }),
      api.analytics.manager(),
      api.bookings.listManager({ status: "Completed", limit: 50 }),
    ])
      .then(([payRes, anaRes, bookingRes]) => {
        if (!active) return;
        setPayments(payRes.items);
        setPagination(payRes.pagination);
        setAnalytics(anaRes);
        setAwaitingBookings(
          bookingRes.items.filter((b) => b.paymentStatus !== "paid")
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          setLoading(false);
          setTableLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [page, limit]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeaderSkeleton actionCount={1} />
        <KpiGridSkeleton count={3} cols="sm:grid-cols-3" />
        <RevenueChartSkeleton />
        <TableSkeleton rows={5} columns={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Payment &amp; Revenue Overview
          </h1>
          <p className="text-sm text-stone-500">
            Read-only ledger of server-verified SSLCommerz transactions and
            completed bookings awaiting customer payment.
          </p>
        </div>
        <Badge tone="emerald">
          <ShieldCheck className="h-3.5 w-3.5" />
          Gateway-verified only
        </Badge>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Revenue Received
            </span>
            <Wallet className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBDT(analytics?.totalRevenue ?? 0)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Successful Transactions
            </span>
            <CreditCard className="h-5 w-5 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {analytics?.verifiedTransactions ?? 0}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Pending Payments
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-800">
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {analytics?.completedAwaitingPaymentCount ?? 0} completed bookings awaiting payment
          </p>
        </Card>
      </div>

      <MonthlyRevenueChart data={analytics?.monthlyRevenue ?? []} />

      {/* Completed Bookings Awaiting Customer Payment */}
      {awaitingBookings.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-amber-200 bg-amber-50/70 px-6 py-4">
            <h2 className="font-serif text-lg font-bold text-amber-950">
              Completed Bookings Awaiting Customer Payment (
              {awaitingBookings.length})
            </h2>
            <p className="text-xs text-amber-900">
              Payment status updates automatically once the customer completes
              SSLCommerz checkout and the server verifies it.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Package</th>
                  <th className="px-5 py-3">Amount Due</th>
                  <th className="px-5 py-3">Payment Status</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {awaitingBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3 font-mono text-xs">{b.bookingCode}</td>
                    <td className="px-5 py-3 font-semibold text-stone-900">
                      {b.customerName}
                    </td>
                    <td className="px-5 py-3 text-stone-600">
                      {b.packageSnapshot.title}
                    </td>
                    <td className="px-5 py-3 font-bold text-amber-800">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={getPaymentStatusTone(b.paymentStatus)}>
                        {b.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Link href={`/dashboard/bookings/${b._id}`}>
                        <Button variant="outline" size="sm">
                          View Booking
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Verified Payment Records Table */}
      {payments.length === 0 ? (
        <EmptyState
          icon={<TrendingUp className="h-6 w-6" />}
          title="No verified payments yet"
          description="Revenue appears automatically once customers pay for Completed events."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="border-b border-stone-200 px-6 py-4">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Verified Payment Records
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Booking</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Verified At</th>
                  <th className="px-5 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{p.tranId}</td>
                    <td className="px-5 py-3.5 font-semibold text-stone-900">
                      {p.customerName || "Customer"}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {p.bookingCode}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {p.cardType || "SSLCommerz"}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getPaymentStatusTone(p.status)}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-stone-500">
                      {formatDate(p.verifiedAt || p.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTxn(p)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {payments.length > 0 && (
        <Pagination
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={(next) => {
            setLimit(next);
            setPage(1);
          }}
          limitOptions={[12, 24, 50]}
          itemLabel="transactions"
          disabled={tableLoading}
        />
      )}

      {/* Transaction Details Modal */}
      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title="Transaction Details"
        description={selectedTxn?.tranId}
      >
        {selectedTxn && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Status</span>
              <Badge tone={getPaymentStatusTone(selectedTxn.status)}>
                {selectedTxn.status}
              </Badge>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Customer</span>
              <span className="font-semibold text-stone-900">
                {selectedTxn.customerName || "Customer"}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Package</span>
              <span className="font-semibold text-stone-900">
                {selectedTxn.packageTitle || "Catering Package"}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Booking Code</span>
              <span className="font-mono text-xs font-bold">
                {selectedTxn.bookingCode}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Amount</span>
              <span className="font-bold text-emerald-700">
                {formatBDT(selectedTxn.amount)} ({selectedTxn.currency})
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Payment Method</span>
              <span>{selectedTxn.cardType || "SSLCommerz"}</span>
            </div>
            {selectedTxn.bankTranId && (
              <div className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-stone-500">Bank Tran ID</span>
                <span className="font-mono text-xs">
                  {selectedTxn.bankTranId}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-500">Verified At</span>
              <span>
                {formatDateTime(selectedTxn.verifiedAt || selectedTxn.createdAt)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
