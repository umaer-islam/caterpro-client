"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import type { Category, CateringPackage, PaginationMeta } from "@/lib/types";

export function PackagesCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState<
    "price_asc" | "price_desc" | "rating_desc" | "newest"
  >(
    (searchParams.get("sort") as
      | "price_asc"
      | "price_desc"
      | "rating_desc"
      | "newest") || "newest"
  );
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.categories
      .list()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const fetchPackages = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      setError("");
      try {
        const res = await api.packages.search({
          search: search.trim() || undefined,
          category: category || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          sort,
          page: targetPage,
          limit: 9,
        });
        setPackages(res.items);
        setPagination(res.pagination);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load packages"
        );
      } finally {
        setLoading(false);
      }
    },
    [search, category, minPrice, maxPrice, sort]
  );

  useEffect(() => {
    let active = true;
    api.packages
      .search({
        search: search.trim() || undefined,
        category: category || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
        page,
        limit: 9,
      })
      .then((res) => {
        if (!active) return;
        setPackages(res.items);
        setPagination(res.pagination);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load packages"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, minPrice, maxPrice, sort, page]);

  const syncUrl = (nextPage: number, overrides?: Record<string, string>) => {
    const params = new URLSearchParams();
    const s = overrides?.search ?? search;
    const c = overrides?.category ?? category;
    const min = overrides?.minPrice ?? minPrice;
    const max = overrides?.maxPrice ?? maxPrice;
    const srt = overrides?.sort ?? sort;

    if (s.trim()) params.set("search", s.trim());
    if (c) params.set("category", c);
    if (min) params.set("minPrice", min);
    if (max) params.set("maxPrice", max);
    if (srt && srt !== "newest") params.set("sort", srt);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.replace(qs ? `/packages?${qs}` : "/packages", { scroll: false });
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    syncUrl(1);
    void fetchPackages(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    router.replace("/packages", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">
            Explore Catering Packages
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Search menus, compare fixed per-person pricing, and book with zero advance fees.
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700">
          {loading
            ? "Searching..."
            : `${pagination.total} ${pagination.total === 1 ? "package" : "packages"} found`}
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleApplyFilters}
        className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Package or Dish Name
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="e.g. Kacchi, Corporate, Wedding..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
                syncUrl(1, { category: e.target.value });
              }}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Min Price (BDT)
            </label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
              Max Price (BDT)
            </label>
            <input
              type="number"
              min={0}
              placeholder="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-1 flex items-end">
            <Button type="submit" className="w-full" size="md">
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-stone-600">Sort by:</label>
            <select
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value as typeof sort;
                setSort(nextSort);
                setPage(1);
                syncUrl(1, { sort: nextSort });
              }}
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium focus:border-amber-600 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        </div>
      </form>

      {/* Results Grid */}
      <div className="mt-8">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No catering packages match your filters"
            description="Try broadening your price range or clearing your category and keyword filters."
            action={
              <Button variant="outline" onClick={handleClearFilters}>
                Clear All Filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    const prev = pagination.page - 1;
                    setPage(prev);
                    syncUrl(prev);
                  }}
                >
                  Previous
                </Button>
                <span className="px-3 text-sm font-semibold text-stone-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => {
                    const next = pagination.page + 1;
                    setPage(next);
                    syncUrl(next);
                  }}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
