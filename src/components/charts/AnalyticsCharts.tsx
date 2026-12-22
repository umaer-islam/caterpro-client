import { formatBDT } from "@/lib/format";
import { Card, CardHeader } from "../ui/Card";

export function MonthlyRevenueChart({
  data,
  title = "Monthly Verified Revenue",
}: {
  data: Array<{ month: string; revenue: number; transactions: number }>;
  title?: string;
}) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <Card>
      <CardHeader
        title={title}
        description="Calculated exclusively from verified SSLCommerz transactions"
      />
      <div className="p-6">
        {data.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500">
            No verified payment transactions recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {data.map((item) => {
              const widthPct = Math.max(
                6,
                Math.round((item.revenue / maxRevenue) * 100)
              );
              return (
                <div key={item.month} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone-700">{item.month}</span>
                    <span className="text-stone-900">
                      {formatBDT(item.revenue)} ({item.transactions} tx)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-amber-700 transition-all"
                      style={{ width: `${widthPct}%` }}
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

export function StatusDistributionChart({
  data,
  title = "Booking Status Distribution",
}: {
  data: Array<{ status: string; count: number }>;
  title?: string;
}) {
  const total = Math.max(
    data.reduce((sum, item) => sum + item.count, 0),
    1
  );

  return (
    <Card>
      <CardHeader
        title={title}
        description="Aggregated across live booking states"
      />
      <div className="p-6">
        {data.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500">
            No bookings recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {data.map((item) => {
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone-700">{item.status}</span>
                    <span className="text-stone-900">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${Math.max(5, pct)}%` }}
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
