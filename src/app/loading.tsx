import { BrandLoader } from "@/components/brand/BrandLoader";
import { CardGridSkeleton, PageHeaderSkeleton } from "@/components/ui/Skeleton";

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex justify-center pb-2">
        <BrandLoader
          size="md"
          label="Setting the table..."
          sublabel="Loading live catering menus & availability"
        />
      </div>
      <PageHeaderSkeleton actionCount={2} />
      <CardGridSkeleton count={6} cols="sm:grid-cols-2 lg:grid-cols-3" />
    </div>
  );
}
