"use client";

import { CheckCircle2, CreditCard, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatBDT, formatDate, getPaymentStatusTone } from "@/lib/format";
import type { PaymentRecord } from "@/lib/types";

function CustomerPaymentsInner() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const tranIdParam = searchParams.get("tranId");

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.payments
      .listMy({ limit: 30 })
      .then((res) => setPayments(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Payment History
        </h1>
        <p className="text-sm text-stone-500">
          Full post-completion payments processed securely via SSLCommerz.
        </p>
      </div>

      {statusParam === "success" && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">Payment Verified Successfully</p>
            <p>
              Transaction <span className="font-mono">{tranIdParam}</span> has
              been validated with SSLCommerz.
            </p>
          </div>
        </div>
      )}

      {(statusParam === "failed" || statusParam === "cancelled" || statusParam === "error") && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">Payment Not Completed ({statusParam})</p>
            <p>
              You can retry full payment anytime from your Completed booking in My Bookings.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No payment transactions yet"
          description="Payments become available once your catering event reaches Completed status."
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
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs text-stone-700">
                      {p.tranId}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-stone-900">
                      {p.bookingCode}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-stone-900">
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

export default function CustomerPaymentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} columns={5} withHeader />}>
      <CustomerPaymentsInner />
    </Suspense>
  );
}
