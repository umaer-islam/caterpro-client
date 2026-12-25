"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  Check,
  GitCompareArrows,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { PackageCard } from "@/components/packages/PackageCard";
import {
  CatalogAiBanner,
  CatalogCompareBar,
  CatalogFaqSection,
  CatalogInsightsSection,
  CatalogListRow,
  CatalogPartnerCta,
} from "@/components/packages/PackagesCatalogSections";
import Aurora from "@/components/react-bits/Aurora";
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

  const spotlightPackages = useMemo(
    () => packages.filter((pkg) => Boolean(pkg.coverImage)).slice(0, 4),
    [packages]
  );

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
    <div className="bg-[#faf8f5] dark:bg-[#12100e]">
      {/* Scroll Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* 1. Redesigned Editorial Catalog Hero */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={9}
        sparkRadius={22}
        sparkCount={7}
        duration={420}
      >
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-[#faf8f5] dark:border-[#2a241f] dark:bg-[#12100e]">
          {/* Subtle Ambient Aurora Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-25 dark:opacity-35"
          >
            <Aurora
              colorStops={
                isDark
                  ? ["#78350f", "#d97706", "#292524"]
                  : ["#fde68a", "#fbbf24", "#f5f2ed"]
              }
              amplitude={0.65}
              blend={0.75}
              speed={0.28}
              dpr={1}
              layers={2}
              lightMode={!isDark}
              mouseInteraction={false}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-gradient-to-b from-transparent via-[#faf8f5]/45 to-[#faf8f5] dark:via-[#12100e]/50 dark:to-[#12100e]"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-14 sm:pt-18 lg:px-8 lg:pb-16 lg:pt-22">
            {/* Centered Editorial Header Stack */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-3xl text-center"
            >
              <Badge tone="amber" className="mb-5 px-3.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                <ShinyText
                  text="Verified Kitchen Catalog · 0% Advance Required"
                  color={isDark ? "#fcd34d" : "#92400e"}
                  shineColor={isDark ? "#fffbeb" : "#f59e0b"}
                  speed={3.4}
                />
              </Badge>

              <h1 className="font-serif text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] text-stone-900 sm:text-6xl lg:text-[4.25rem] dark:text-[#f5f0e8]">
                Find the{" "}
                <AnnotationText
                  type="underline"
                  color="#d97706"
                  strokeWidth={3.5}
                  delay={0.35}
                >
                  Perfect Menu
                </AnnotationText>{" "}
                for Every Event
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base md:text-[17px] dark:text-stone-400">
                Compare fixed per-person menus from vetted Dhaka kitchens with
                server-backed filtering, embedded course previews, and verified
                SSLCommerz payments after service completion.
              </p>
            </motion.div>

            {/* Unified Floating Search & Category Command Bar */}
            <motion.form
              onSubmit={handleApplyFilters}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-3xl border border-stone-200/90 bg-white p-2 shadow-[0_22px_54px_-24px_rgba(28,25,23,0.22)] sm:flex-row sm:items-center sm:rounded-full dark:border-[#332c26] dark:bg-[#1c1917] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dish, cuisine, or package (e.g. Kacchi, Buffet)..."
                  aria-label="Search catering packages"
                  className="h-12 w-full rounded-2xl border-0 bg-transparent pl-11 pr-9 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none sm:rounded-full dark:bg-transparent! dark:text-[#f5f0e8]"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {categories.length > 0 && (
                <>
                  <div
                    aria-hidden="true"
                    className="hidden h-7 w-px bg-stone-200 sm:block dark:bg-[#332c26]"
                  />
                  <div className="sm:w-48">
                    <StyledSelect
                      value={category || "__all__"}
                      onValueChange={(nextId) => {
                        const nextCat = nextId === "__all__" ? "" : nextId;
                        setCategory(nextCat);
                        setPage(1);
                        syncUrl(1, { category: nextCat });
                      }}
                      className="h-11 rounded-2xl border-0 bg-stone-100/80 text-sm font-medium sm:rounded-full sm:bg-transparent dark:bg-[#24201d] sm:dark:bg-transparent"
                      options={[
                        { value: "__all__", label: "All Categories" },
                        ...categories.map((c) => ({
                          value: c.slug,
                          label: c.name,
                        })),
                      ]}
                    />
                  </div>
                </>
              )}

              <Button
                type="submit"
                size="lg"
                className="h-12 shrink-0 rounded-2xl px-7 sm:rounded-full"
              >
                Search Menus
              </Button>
            </motion.form>

            {/* Live Compact Metrics Rule */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mx-auto mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-semibold text-stone-600 sm:text-sm dark:text-stone-400"
            >
              <span className="inline-flex items-center gap-2">
                <span className="font-serif text-lg font-bold text-stone-900 tabular-nums dark:text-[#f5f0e8]">
                  <CountUp to={pagination.total} duration={0.9} trigger="load" />
                </span>
                <span>matching packages</span>
              </span>
              <span aria-hidden="true" className="hidden h-4 w-px bg-stone-300 sm:block dark:bg-[#332c26]" />
              <span className="inline-flex items-center gap-2">
                <span className="font-serif text-lg font-bold text-stone-900 tabular-nums dark:text-[#f5f0e8]">
                  <CountUp to={categories.length} duration={0.9} trigger="load" />
                </span>
                <span>event categories</span>
              </span>
              <span aria-hidden="true" className="hidden h-4 w-px bg-stone-300 sm:block dark:bg-[#332c26]" />
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {lowestRate ? (
                  <span>
                    From{" "}
                    <strong className="font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                      {formatBDT(lowestRate)}
                    </strong>
                    /guest
                  </span>
                ) : (
                  <span>Pay After Service</span>
                )}
              </span>
              <span aria-hidden="true" className="hidden h-4 w-px bg-stone-300 sm:block dark:bg-[#332c26]" />
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Compare up to 3 menus</span>
              </span>
            </motion.div>

            {/* Live Editorial Menu Preview Strip (real MongoDB packages only) */}
            {(loading || spotlightPackages.length > 0) && (
              <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {loading && spotlightPackages.length === 0
                  ? Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="cp-skeleton aspect-[4/3] w-full rounded-3xl"
                      />
                    ))
                  : spotlightPackages.map((pkg, idx) => (
                      <motion.div
                        key={pkg._id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: 0.22 + idx * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Link
                          href={`/packages/${pkg.slug || pkg._id}`}
                          className="group relative block aspect-[4/3] w-full overflow-hidden rounded-3xl border border-stone-200/80 bg-stone-200 shadow-[0_18px_40px_-24px_rgba(28,25,23,0.35)] dark:border-[#302923] dark:bg-[#1c1917]"
                        >
                          <img
                            src={pkg.coverImage}
                            alt={pkg.title}
                            loading={idx < 2 ? "eager" : "lazy"}
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/25 to-transparent"
                          />
                          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                            <span className="truncate rounded-full bg-stone-950/55 px-2.5 py-1 text-[10.5px] font-semibold text-amber-200 backdrop-blur-md">
                              {pkg.categoryName || "Catering"}
                            </span>
                            {pkg.ratingCount > 0 && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-950/55 px-2 py-1 text-[10.5px] font-semibold text-white backdrop-blur-md">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {pkg.ratingAverage.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-serif text-sm font-bold text-white sm:text-base">
                                {pkg.title}
                              </p>
                              <p className="mt-0.5 text-xs font-semibold text-amber-300 tabular-nums">
                                {formatBDT(pkg.pricePerPerson)}
                                <span className="font-normal text-stone-300">
                                  /guest
                                </span>
                              </p>
                            </div>
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors group-hover:bg-amber-600">
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
              </div>
            )}
          </div>
        </section>
      </ClickSpark>

      {/* 2. Interactive Category PillTabs Strip */}
      {categories.length > 0 && (
        <div className="border-b border-stone-200/80 bg-[#f6f3ee] dark:border-[#2a241f] dark:bg-[#171411]">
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
              className="border border-stone-200/80 bg-stone-100 dark:border-[#302923] dark:bg-[#221d19]"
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
