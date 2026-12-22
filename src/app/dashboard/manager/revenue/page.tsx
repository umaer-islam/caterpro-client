"use client";

import { ShieldCheck, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { MonthlyRevenueChart } from "@/components/charts/AnalyticsCharts";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ManagerAnalytics, PaymentRecord } from "@/lib/types";

export default function ManagerRevenuePage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [analytics, setAnalytics] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.payments.listManager({ limit: 50 }), api.analytics.manager()])
      .then(([payRes, anaRes]) => {
        setPayments(payRes.items);
        setAnalytics(anaRes);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Verified Revenue Ledger
          </h1>
          <p className="text-sm text-stone-500">
            Read-only ledger of SSLCommerz payments verified by the server.
          </p>
        </div>
        <Badge tone="emerald">
          <ShieldCheck className="h-3.5 w-3.5" />
          Gateway-verified only
        </Badge>
      </div>

      <MonthlyRevenueChart data={analytics?.monthlyRevenue ?? []} />

      {payments.length === 0 ? (
        <EmptyState
          icon={<TrendingUp className="h-6 w-6" />}
          title="No verified payments yet"
          description="Revenue appears automatically once customers pay for Completed events."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Booking</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Channel</th>
                  <th className="px-5 py-3.5">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{p.tranId}</td>
                    <td className="px-5 py-3.5 font-semibold">{p.bookingCode}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {p.cardType || "SSLCommerz"}
                    </td>
                    <td className="px-5 py-3.5 text-stone-500">
                      {formatDate(p.verifiedAt || p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
