"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Check,
  GitCompareArrows,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { TiltCard } from "@/components/motion-brew/tilt-card";
import { PackageCard } from "@/components/packages/PackageCard";
import {
  CatalogAiBanner,
  CatalogCompareBar,
  CatalogFaqSection,
  CatalogInsightsSection,
  CatalogListRow,
  CatalogPartnerCta,
} from "@/components/packages/PackagesCatalogSections";
import BlurText from "@/components/react-bits/BlurText";
import ClickSpark from "@/components/react-bits/ClickSpark";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { StyledSelect } from "@/components/ui/select";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Category, CateringPackage, PaginationMeta } from "@/lib/types";

type SortKey = "price_asc" | "price_desc" | "rating_desc" | "newest";
type ViewMode = "grid" | "list";

const noopSubscribe = () => () => {};

export function PackagesCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState<SortKey>(
    (searchParams.get("sort") as SortKey) || "newest"
  );
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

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

  // Interactive side-by-side comparison state (max 3)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareMap, setCompareMap] = useState<Record<string, CateringPackage>>({});
  const [compareOpen, setCompareOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    api.categories
      .list()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const fetchPackages = useCallback(
    async (targetPage: number, overrides?: { minPrice?: string; maxPrice?: string }) => {
      setLoading(true);
      setError("");
      const minP = overrides?.minPrice ?? minPrice;
      const maxP = overrides?.maxPrice ?? maxPrice;
      try {
        const res = await api.packages.search({
          search: search.trim() || undefined,
          category: category || undefined,
          minPrice: minP ? Number(minP) : undefined,
          maxPrice: maxP ? Number(maxP) : undefined,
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
    document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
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

  const handleApplyPriceRange = (min: string, max: string) => {
    setMinPrice(min);
    setMaxPrice(max);
    setPage(1);
    syncUrl(1, { minPrice: min, maxPrice: max });
    document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleCompare = (pkg: CateringPackage) => {
    setCompareIds((prev) => {
      if (prev.includes(pkg._id)) {
        return prev.filter((id) => id !== pkg._id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, pkg._id];
    });
    setCompareMap((prev) => ({ ...prev, [pkg._id]: pkg }));
  };

  const selectedPackages = useMemo(
    () => compareIds.map((id) => compareMap[id]).filter(Boolean),
    [compareIds, compareMap]
  );

  const categoryTabs = useMemo(
    () => [
      { id: "__all__", label: "All Categories" },
      ...categories.map((c) => ({ id: c.slug, label: c.name })),
    ],
    [categories]
  );

  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (search.trim()) {
      chips.push({
        key: "search",
        label: `Search: "${search.trim()}"`,
        onRemove: () => {
          setSearch("");
          setPage(1);
          syncUrl(1, { search: "" });
        },
      });
    }
    if (category) {
      const name = categories.find((c) => c.slug === category)?.name || category;
      chips.push({
        key: "category",
        label: `Category: ${name}`,
        onRemove: () => {
          setCategory("");
          setPage(1);
          syncUrl(1, { category: "" });
        },
      });
    }
    if (minPrice) {
      chips.push({
        key: "min",
        label: `Min: ${formatBDT(Number(minPrice))}`,
        onRemove: () => {
          setMinPrice("");
          setPage(1);
          syncUrl(1, { minPrice: "" });
        },
      });
    }
    if (maxPrice) {
      chips.push({
        key: "max",
        label: `Max: ${formatBDT(Number(maxPrice))}`,
        onRemove: () => {
          setMaxPrice("");
          setPage(1);
          syncUrl(1, { maxPrice: "" });
        },
      });
    }
    return chips;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, categories, minPrice, maxPrice, sort]);

  const lowestRate = useMemo(() => {
    if (packages.length === 0) return null;
    return Math.min(...packages.map((p) => p.pricePerPerson));
  }, [packages]);

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages;
    const current = pagination.page;
    const pages: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  }, [pagination.page, pagination.totalPages]);

  const rangeStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="bg-[#faf8f5]">
      {/* Scroll Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* 1. Editorial Catalog Hero */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={9}
        sparkRadius={22}
        sparkCount={7}
        duration={420}
      >
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-amber-50/90 via-[#faf8f5] to-stone-100">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-400/12 blur-3xl"
          />

          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8"
            >
              <Badge tone="amber" className="mb-4">
                <ShieldCheck className="h-3.5 w-3.5" />
                <ShinyText
                  text="Live Verified Kitchen Catalog"
                  color={isDark ? "#fcd34d" : "#92400e"}
                  shineColor="#fef08a"
                  speed={3.2}
                />
              </Badge>

              <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl">
                Find the{" "}
                <AnnotationText
                  type="underline"
                  color="#d97706"
                  strokeWidth={3.5}
                  delay={0.4}
                >
                  Perfect Menu
                </AnnotationText>{" "}
                for Your Event
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
                Browse live catering packages backed by MongoDB server filtering,
                fixed per-person BDT pricing, embedded course previews, and
                side-by-side comparison—with 0% advance deposit required.
              </p>

              {/* Hero Inline Search */}
              <form
                onSubmit={handleApplyFilters}
                className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search package, cuisine, or dish (e.g. Kacchi, Buffet)..."
                    aria-label="Search catering packages"
                    className="h-11 pl-10 pr-9"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setPage(1);
                        syncUrl(1, { search: "" });
                      }}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Button type="submit" size="lg" className="h-11 px-6">
                  Search Menus
                </Button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  0% Advance Payment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Compare up to 3 Menus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Server-Filtered &amp; Sorted
                </span>
              </div>
            </motion.div>

            {/* Right Live Stats Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-4"
            >
              <TiltCard
                maxTilt={6}
                hoverScale={1.015}
                glareOpacity={0.18}
                className="rounded-3xl border border-stone-200 bg-white p-6 shadow-[0_22px_50px_-24px_rgba(28,25,23,0.18)]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
                      Live Catalog
                    </span>
                    <p className="mt-0.5 font-serif text-xl font-bold text-stone-900">
                      Market Snapshot
                    </p>
                  </div>
                  <BrandIcon animated className="h-12 w-12" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-stone-50 p-3.5">
                    <p className="font-serif text-2xl font-bold text-stone-900">
                      <CountUp to={pagination.total} duration={0.9} trigger="load" />
                    </p>
                    <p className="text-[11px] font-medium text-stone-500">
                      Matching Packages
                    </p>
                  </div>
                  <div className="rounded-2xl bg-stone-50 p-3.5">
                    <p className="font-serif text-2xl font-bold text-stone-900">
                      <CountUp to={categories.length} duration={0.9} trigger="load" />
                    </p>
                    <p className="text-[11px] font-medium text-stone-500">
                      Event Categories
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3">
                    <span className="text-xs font-semibold text-emerald-900">
                      {lowestRate ? "Starting in view from" : "Payment Model"}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-800">
                      {lowestRate ? `${formatBDT(lowestRate)}/guest` : "Pay After Event"}
                    </span>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </section>
      </ClickSpark>

      {/* 2. Interactive Category PillTabs Strip */}
      {categories.length > 0 && (
        <div className="border-b border-stone-200/80 bg-white">
          <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-4 sm:px-6 lg:px-8">
            <PillTabs
              tabs={categoryTabs}
              value={category || "__all__"}
              onValueChange={(nextId) => {
                const nextCat = nextId === "__all__" ? "" : nextId;
                setCategory(nextCat);
                setPage(1);
                syncUrl(1, { category: nextCat });
              }}
              label="Filter packages by category"
              className="border border-stone-200/80 bg-stone-100"
            />
          </div>
        </div>
      )}

      {/* 3. Main Catalog Area */}
      <section
        id="catalog-results"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
              Curated Menus
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
              <BlurText
                text="Explore Catering Packages"
                animateBy="words"
                direction="top"
                delay={55}
              />
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700">
              {loading
                ? "Searching..."
                : pagination.total > 0
                  ? `Showing ${rangeStart}–${rangeEnd} of ${pagination.total}`
                  : "0 packages found"}
            </div>

            <div className="flex items-center rounded-xl border border-stone-200 bg-white p-1">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-amber-700 text-white"
                    : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  viewMode === "list"
                    ? "bg-amber-700 text-white"
                    : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <form
          onSubmit={handleApplyFilters}
          className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs"
        >
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Category
              </label>
              <StyledSelect
                value={category}
                onValueChange={(nextCat) => {
                  setCategory(nextCat);
                  setPage(1);
                  syncUrl(1, { category: nextCat });
                }}
                placeholder="All Categories"
                options={[
                  { value: "", label: "All Categories" },
                  ...categories.map((cat) => ({
                    value: cat.slug,
                    label: cat.name,
                  })),
                ]}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Min Price (BDT)
              </label>
              <Input
                type="number"
                min={0}
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Max Price (BDT)
              </label>
              <Input
                type="number"
                min={0}
                placeholder="5000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Sort By
              </label>
              <StyledSelect
                value={sort}
                onValueChange={(val) => {
                  const nextSort = val as SortKey;
                  setSort(nextSort);
                  setPage(1);
                  syncUrl(1, { sort: nextSort });
                }}
                options={[
                  { value: "newest", label: "Newest First" },
                  { value: "price_asc", label: "Price: Low to High" },
                  { value: "price_desc", label: "Price: High to Low" },
                  { value: "rating_desc", label: "Highest Rated" },
                ]}
              />
            </div>

            <div className="flex items-end gap-2 md:col-span-2">
              <Button type="submit" className="flex-1" size="md">
                <SlidersHorizontal className="h-4 w-4" />
                Apply
              </Button>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(activeFilters.length > 0 || sort !== "newest") && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeFilters.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 cursor-pointer"
                  >
                    {chip.label}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear All
              </Button>
            </div>
          )}
        </form>

        {/* Results */}
        <div className="mt-8">
          {error && (
            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {loading ? (
            <CardGridSkeleton count={6} cols="sm:grid-cols-2 lg:grid-cols-3" />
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
              <AnimatePresence mode="wait">
                {viewMode === "grid" ? (
                  <motion.div
                    key={`grid-${page}-${category}-${sort}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24 }}
                    className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    {packages.map((pkg, idx) => {
                      const selected = compareIds.includes(pkg._id);
                      const disabled = !selected && compareIds.length >= 3;
                      return (
                        <motion.div
                          key={pkg._id}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.1 }}
                          transition={{ duration: 0.32, delay: idx * 0.04 }}
                          className="relative flex h-full flex-col"
                        >
                          <PackageCard pkg={pkg} />
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => toggleCompare(pkg)}
                            className={`absolute right-3 top-12 z-20 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                              selected
                                ? "border-amber-600 bg-amber-700 text-white shadow-sm"
                                : "border-white/60 bg-stone-900/70 text-white hover:bg-amber-700"
                            }`}
                          >
                            {selected ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <GitCompareArrows className="h-3 w-3" />
                            )}
                            {selected ? "Added" : "Compare"}
                          </button>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`list-${page}-${category}-${sort}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-5"
                  >
                    {packages.map((pkg, idx) => (
                      <motion.div
                        key={pkg._id}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{ duration: 0.3, delay: idx * 0.04 }}
                      >
                        <CatalogListRow
                          pkg={pkg}
                          selected={compareIds.includes(pkg._id)}
                          compareDisabled={compareIds.length >= 3}
                          onToggleCompare={toggleCompare}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Numbered Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => {
                      const prev = pagination.page - 1;
                      setPage(prev);
                      syncUrl(prev);
                      document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Previous
                  </Button>

                  {pageNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setPage(num);
                        syncUrl(num);
                        document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition cursor-pointer ${
                        num === pagination.page
                          ? "bg-amber-700 text-white shadow-xs"
                          : "border border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:text-amber-800"
                      }`}
                    >
                      {num}
                    </button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => {
                      const next = pagination.page + 1;
                      setPage(next);
                      syncUrl(next);
                      document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 4. Dynamic Price Insights & Built-In Guarantees */}
      <CatalogInsightsSection
        packages={packages}
        isDark={isDark}
        onApplyRange={handleApplyPriceRange}
      />

      {/* 5. Grounded AI Concierge Banner */}
      <CatalogAiBanner isDark={isDark} />

      {/* 6. Catalog FAQ */}
      <CatalogFaqSection />

      {/* 7. Partner Kitchen CTA */}
      <CatalogPartnerCta />

      {/* Floating Side-by-Side Compare Tray & Modal */}
      <CatalogCompareBar
        selected={selectedPackages}
        open={compareOpen}
        onOpen={() => setCompareOpen(true)}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) =>
          setCompareIds((prev) => prev.filter((item) => item !== id))
        }
        onClear={() => setCompareIds([])}
      />
    </div>
  );
}
