import { Suspense } from "react";
import { PackagesCatalogClient } from "@/components/packages/PackagesCatalogClient";

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />
        </div>
      }
    >
      <PackagesCatalogClient />
    </Suspense>
  );
}
