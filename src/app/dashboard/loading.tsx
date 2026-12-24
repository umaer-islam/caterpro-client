import { BrandLoader } from "@/components/brand/BrandLoader";
import { DashboardOverviewSkeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center rounded-2xl border border-stone-200/80 bg-white/80 py-6">
        <BrandLoader
          size="sm"
          label="Preparing your dashboard..."
          showProgress
        />
      </div>
      <DashboardOverviewSkeleton kpiCount={6} />
    </div>
  );
}
