import clsx from "clsx";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={clsx("cp-skeleton rounded-xl", className)}
    />
  );
}

export function PageHeaderSkeleton({
  hasActions = true,
  actionCount = 1,
}: {
  hasActions?: boolean;
  actionCount?: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56 rounded-lg" />
        <Skeleton className="h-4 w-80 max-w-[75vw] rounded-lg" />
      </div>
      {hasActions && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: actionCount }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-36 rounded-xl" />
          ))}
        </div>
      )}
    </div>
  );
}

export function KpiGridSkeleton({
  count = 6,
  cols = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div className={clsx("grid gap-4", cols)}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
            <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          </div>
          <Skeleton className="mt-3 h-3 w-36 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function RevenueChartSkeleton() {
  const barHeights = ["38%", "64%", "48%", "82%", "56%", "92%"];
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]">
      <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-48 rounded-md" />
          <Skeleton className="h-3 w-64 rounded-md" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="p-6">
        <div className="flex h-48 items-end justify-between gap-3 border-b border-stone-100 px-2 pb-2">
          {barHeights.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
              <div className="w-full max-w-12 rounded-t-xl cp-skeleton" style={{ height: h }} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between px-2">
          {barHeights.map((_, i) => (
            <Skeleton key={i} className="h-3 w-10 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DonutChartSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]">
      <div className="border-b border-stone-100 px-6 py-4 space-y-1.5">
        <Skeleton className="h-5 w-48 rounded-md" />
        <Skeleton className="h-3 w-52 rounded-md" />
      </div>
      <div className="flex flex-col items-center gap-6 p-6 sm:flex-row">
        <Skeleton className="h-40 w-40 shrink-0 rounded-full" />
        <div className="w-full flex-1 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="space-y-1.5">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-24 rounded-md" />
                <Skeleton className="h-3 w-12 rounded-md" />
              </div>
              <Skeleton className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 6,
  withHeader = false,
}: {
  rows?: number;
  columns?: number;
  withHeader?: boolean;
}) {
  return (
    <div className="space-y-4">
      {withHeader && <PageHeaderSkeleton />}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]">
        <div className="border-b border-stone-100 bg-stone-50/70 px-5 py-3.5 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton key={idx} className="h-3 w-2/3 rounded-md" />
          ))}
        </div>
        <div className="divide-y divide-stone-100">
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              className="grid items-center gap-4 px-5 py-4"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((_, c) => (
                <Skeleton
                  key={c}
                  className={clsx(
                    "h-4 rounded-md",
                    c === 0 ? "w-20" : c === columns - 1 ? "h-6 w-20 rounded-full" : "w-4/5"
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  cols = "sm:grid-cols-2 lg:grid-cols-3",
  withImage = true,
  withHeader = false,
}: {
  count?: number;
  cols?: string;
  withImage?: boolean;
  withHeader?: boolean;
}) {
  return (
    <div className="space-y-5">
      {withHeader && <PageHeaderSkeleton />}
      <div className={clsx("grid gap-5", cols)}>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]"
          >
            {withImage && <Skeleton className="aspect-[16/10] w-full rounded-none" />}
            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <Skeleton className="h-5 w-3/4 rounded-md" />
              <Skeleton className="h-3.5 w-full rounded-md" />
              <Skeleton className="h-3.5 w-2/3 rounded-md" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-9 flex-1 rounded-xl" />
                <Skeleton className="h-9 w-24 rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ManagerPackagesSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)] sm:flex-row"
        >
          <Skeleton className="h-44 w-full rounded-none sm:h-auto sm:w-40 shrink-0" />
          <div className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div className="space-y-2.5">
              <div className="flex justify-between gap-2">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-2/3 rounded-md" />
              <Skeleton className="h-3.5 w-4/5 rounded-md" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-8 w-24 rounded-xl" />
              <Skeleton className="h-8 w-32 rounded-xl" />
              <Skeleton className="h-8 w-9 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EventListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20 rounded-md" />
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-5 w-56 rounded-md" />
              <Skeleton className="h-3.5 w-72 max-w-[70vw] rounded-md" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-9 w-28 rounded-xl" />
              <Skeleton className="h-9 w-36 rounded-xl" />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex flex-1 items-center gap-2">
                <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                <Skeleton className="h-1.5 flex-1 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookingDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28 rounded-md" />
          <div className="flex flex-wrap items-center gap-2.5">
            <Skeleton className="h-8 w-64 rounded-lg" />
            <Skeleton className="h-6 w-20 rounded-md" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      {/* Stepper Card */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-1 items-center gap-2">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
              <Skeleton className="h-2 flex-1 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 space-y-4">
            <Skeleton className="h-5 w-44 rounded-md" />
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-1.5">
                  <Skeleton className="h-3 w-24 rounded-md" />
                  <Skeleton className="h-4 w-44 rounded-md" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 space-y-3">
            <Skeleton className="h-5 w-40 rounded-md" />
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center justify-between rounded-xl border border-stone-100 p-3">
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-48 rounded-md" />
                  <Skeleton className="h-3 w-64 rounded-md" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 space-y-4">
            <Skeleton className="h-5 w-36 rounded-md" />
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex justify-between">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="h-3.5 w-20 rounded-md" />
              </div>
            ))}
            <Skeleton className="h-10 w-full rounded-xl mt-2" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileFormSkeleton() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton hasActions={false} />
      <div className="rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]">
        <div className="border-b border-stone-100 px-6 py-4 space-y-1.5">
          <Skeleton className="h-5 w-36 rounded-md" />
          <Skeleton className="h-3.5 w-60 rounded-md" />
        </div>
        <div className="max-w-2xl space-y-5 p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-9 w-36 rounded-xl" />
              <Skeleton className="h-3 w-52 rounded-md" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-32 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-36 rounded-md" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function BecomeManagerSkeleton() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton actionCount={1} />
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]">
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-52 rounded-md" />
            <Skeleton className="h-3.5 w-64 rounded-md" />
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-3 border-b border-stone-100 bg-stone-50/70 px-6 py-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-10 rounded-xl" />
          ))}
        </div>
        <div className="max-w-3xl space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <div className="flex justify-end pt-3">
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200/80 bg-white overflow-hidden">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-start gap-3.5 p-5">
          <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-48 rounded-md" />
              <Skeleton className="h-3 w-20 rounded-md" />
            </div>
            <Skeleton className="h-3.5 w-4/5 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ManagerCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_6px_20px_-14px_rgba(28,25,23,0.12)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-44 rounded-md" />
              <Skeleton className="h-3.5 w-60 rounded-md" />
              <Skeleton className="h-3 w-36 rounded-md" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="flex gap-2 border-t border-stone-100 pt-3">
            <Skeleton className="h-8 w-36 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardOverviewSkeleton({
  kpiCount = 6,
  kpiCols = "sm:grid-cols-2 lg:grid-cols-3",
  showBottomTable = false,
}: {
  kpiCount?: number;
  kpiCols?: string;
  showBottomTable?: boolean;
}) {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton actionCount={2} />
      <KpiGridSkeleton count={kpiCount} cols={kpiCols} />
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChartSkeleton />
        <DonutChartSkeleton />
      </div>
      {showBottomTable ? (
        <TableSkeleton rows={4} columns={6} />
      ) : (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 space-y-3">
          <Skeleton className="h-5 w-48 rounded-md" />
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-1.5 pt-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-52 rounded-md" />
                <Skeleton className="h-4 w-28 rounded-md" />
              </div>
              <Skeleton className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
