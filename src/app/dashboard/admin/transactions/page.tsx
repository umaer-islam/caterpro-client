"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { formatBDT, formatDate, getPaymentStatusTone } from "@/lib/format";
import type { PaymentRecord } from "@/lib/types";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.payments
      .listAdmin({ status: statusFilter || undefined, limit: 50 })
      .then((res) => {
        if (active) setPayments(res.items);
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
            Audit payment attempts, verified gateway settlements, and transaction IDs.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="paid">Paid (Verified)</option>
          <option value="initiated">Initiated</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Tran ID</th>
                <th className="px-5 py-3.5">Booking</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Channel</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-stone-500">
                    Loading transactions...
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{p.tranId}</td>
                    <td className="px-5 py-3.5 font-semibold">{p.bookingCode}</td>
                    <td className="px-5 py-3.5 font-bold">{formatBDT(p.amount)}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getPaymentStatusTone(p.status)}>{p.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">{p.cardType || "—"}</td>
                    <td className="px-5 py-3.5 text-stone-500">
                      {formatDate(p.verifiedAt || p.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
