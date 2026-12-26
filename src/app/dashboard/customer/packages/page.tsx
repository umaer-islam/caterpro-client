"use client";

import { Search, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { Category, CateringPackage, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 9;

export default function CustomerExplorePackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<
    "newest" | "price_asc" | "price_desc" | "rating_desc"
  >("newest");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.categories
      .list()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    api.packages
      .search({
        search: search.trim() || undefined,
        category: category || undefined,
        sort,
        page,
        limit,
      })
      .then((res) => {
        if (!active) return;
        setPackages(res.items);
        setPagination(res.pagination);
      })
      .catch(() => {
        if (active) setPackages([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, sort, page, limit]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Explore Catering Packages
        </h1>
        <p className="text-sm text-stone-500">
          Browse published packages, compare course menus, and open any package
          to submit a booking request.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search packages or menu dishes..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>

        <StyledSelect
          value={category}
          onValueChange={(v) => {
            setCategory(v);
            setPage(1);
          }}
          placeholder="All Categories"
          className="w-48"
          options={[
            { value: "", label: "All Categories" },
            ...categories.map((cat) => ({
              value: cat.slug,
              label: cat.name,
            })),
          ]}
        />

        <StyledSelect
          value={sort}
          onValueChange={(val) => {
            setSort(
              val as
                | "newest"
                | "price_asc"
                | "price_desc"
                | "rating_desc"
            );
            setPage(1);
          }}
          className="w-48"
          options={[
            { value: "newest", label: "Newest" },
            { value: "price_asc", label: "Price: Low to High" },
            { value: "price_desc", label: "Price: High to Low" },
            { value: "rating_desc", label: "Top Rated" },
          ]}
        />

        {(search || category || sort !== "newest") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setCategory("");
              setSort("newest");
              setPage(1);
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {loading ? (
        <CardGridSkeleton count={6} cols="sm:grid-cols-2 lg:grid-cols-3" />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-6 w-6" />}
          title="No matching catering packages"
          description="Try clearing your search or category filter to view all available menus."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[9, 18, 36]}
            itemLabel="packages"
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}
