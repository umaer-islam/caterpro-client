import { Suspense } from "react";
import { BrandLoader } from "@/components/brand/BrandLoader";
import { PackagesCatalogClient } from "@/components/packages/PackagesCatalogClient";
import { CardGridSkeleton } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Catering Packages & Menus | CaterPro",
  description:
    "Search, filter, sort, and compare verified catering packages with fixed per-person BDT pricing and post-completion SSLCommerz payments.",
};

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            <BrandLoader
              size="md"
              label="Loading catering catalog..."
              sublabel="Fetching live menus & pricing"
            />
          </div>
          <CardGridSkeleton count={6} cols="sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      }
    >
      <PackagesCatalogClient />
    </Suspense>
  );
}
