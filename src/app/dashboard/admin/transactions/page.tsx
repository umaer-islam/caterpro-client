"use client";

import { Clock, CreditCard, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  getPaymentStatusTone,
} from "@/lib/format";
import type { AdminAnalytics, Booking, PaymentRecord } from "@/lib/types";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [awaitingBookings, setAwaitingBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedTxn, setSelectedTxn] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.payments.listAdmin({ status: statusFilter || undefined, limit: 50 }),
      api.analytics.admin(),
      api.bookings.listAdmin({ status: "Completed", limit: 50 }),
    ])
      .then(([payRes, anaRes, bookRes]) => {
        if (!active) return;
        setPayments(payRes.items);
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
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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
          onValueChange={setStatusFilter}
          placeholder="All Statuses"
          className="w-48"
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
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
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
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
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
          <p className="mt-2 text-2xl font-extrabold text-amber-800">
            {analytics?.completedAwaitingPaymentCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {formatBDT(analytics?.completedAwaitingPaymentAmount ?? 0)} pending
          </p>
        </Card>
      </div>

      {awaitingBookings.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-amber-200 bg-amber-50/70 px-6 py-4">
            <h2 className="font-serif text-lg font-bold text-amber-950">
              Completed Bookings With Pending Payments (
              {awaitingBookings.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Manager</th>
                  <th className="px-5 py-3">Amount Due</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {awaitingBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3 font-mono text-xs">
                      <Link
                        href={`/dashboard/bookings/${b._id}`}
                        className="font-bold text-amber-800 hover:underline"
                      >
                        {b.bookingCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-semibold">{b.customerName}</td>
                    <td className="px-5 py-3 text-stone-600">
                      {b.packageSnapshot.managerName}
                    </td>
                    <td className="px-5 py-3 font-bold text-amber-800">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3">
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

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Tran ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Manager</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, r) => (
                  <tr key={r}>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-16 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-8 w-20 rounded-xl" /></td>
                  </tr>
                ))
              ) : (
                payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{p.tranId}</td>
                    <td className="px-5 py-3.5 font-semibold">
                      {p.customerName || "Customer"}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {p.managerName || "Partner"}
                    </td>
                    <td className="px-5 py-3.5 font-bold">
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
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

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
              <span className="font-semibold">
                {selectedTxn.customerName || "Customer"}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Catering Manager</span>
              <span>{selectedTxn.managerName || "Catering Partner"}</span>
            </div>
            <div className="flex justify-between border-b border-stone-100 pb-2">
              <span className="text-stone-500">Package</span>
              <span>{selectedTxn.packageTitle || "Catering Package"}</span>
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
            <div className="flex justify-between">
              <span className="text-stone-500">Timestamp</span>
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
