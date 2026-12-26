"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  ChefHat,
  CreditCard,
  Layers,
  Lock,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BudgetEstimator } from "@/components/home/BudgetEstimator";
import {
  BookingJourneyTimeline,
  ComparisonCard,
  HomeFaqSection,
  StakeholderShowcase,
} from "@/components/home/HomeSections";
import { AvatarTestimonial } from "@/components/motion-brew/avatar-testimonial";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { PackageCard } from "@/components/packages/PackageCard";
import Aurora from "@/components/react-bits/Aurora";
import BlurText from "@/components/react-bits/BlurText";
import CountUp from "@/components/react-bits/CountUp";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AnimatedMarqueeHero } from "@/components/ui/hero-3";
import { Input } from "@/components/ui/input";
import { CardGridSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { Category, CateringPackage, Review } from "@/lib/types";

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    desc: "Every catering manager is reviewed and authorized by platform administrators before publishing menus.",
  },
  {
    icon: Layers,
    title: "Curated Multi-Course Packages",
    desc: "Discover tiered options spanning weddings, corporate events, birthdays, outdoor lounges, and family dinners.",
  },
  {
    icon: Utensils,
    title: "Transparent Fixed Pricing",
    desc: "Fixed per-person BDT rates with server-calculated totals—no hidden surcharges or endless negotiation.",
  },
  {
    icon: CalendarCheck,
    title: "Live Milestone Tracking",
    desc: "Follow every stage from Pending through Confirmed, Preparation, In Progress, and Completed in one portal.",
  },
  {
    icon: Lock,
    title: "Verified SSLCommerz Payments",
    desc: "Pay in full with server-side gateway validation and duplicate-payment guards only after service completion.",
  },
];

const QUICK_JUMPS = [
  { href: "#featured-packages", label: "Featured Menus" },
  { href: "#how-it-works", label: "Lifecycle" },
  { href: "#budget-estimator", label: "Estimator" },
  { href: "#categories", label: "Categories" },
  { href: "#faq", label: "FAQ" },
];

const noopSubscribe = () => () => {};

export function HomeClient() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [totalPackages, setTotalPackages] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [activeCategoryTab, setActiveCategoryTab] = useState("all");
  const [quickSearch, setQuickSearch] = useState("");

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    let active = true;

    api.packages
      .search({ limit: 12, sort: "rating_desc" })
      .then((res) => {
        if (!active) return;
        setPackages(res.items);
        setTotalPackages(res.pagination.total);
      })
      .catch(() => {
        if (active) {
          setPackages([]);
          setTotalPackages(0);
        }
      })
      .finally(() => {
        if (active) setLoadingPackages(false);
      });

    api.categories
      .list()
      .then((res) => {
        if (active) setCategories(res);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoadingCategories(false);
      });

    api.reviews
      .listRecent(6)
      .then((res) => {
        if (active) setTestimonials(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const packageTabs = useMemo(() => {
    const base = [{ id: "all", label: "All Menus", badge: packages.length }];
    const withPackages = categories
      .filter((cat) =>
        packages.some(
          (p) =>
            p.categoryId === cat._id ||
            p.categorySlug === cat.slug ||
            p.categoryName === cat.name
        )
      )
      .slice(0, 4)
      .map((cat) => ({
        id: cat._id,
        label: cat.name,
        badge: packages.filter(
          (p) =>
            p.categoryId === cat._id ||
            p.categorySlug === cat.slug ||
            p.categoryName === cat.name
        ).length,
      }));
    return [...base, ...withPackages];
  }, [categories, packages]);

  const visiblePackages = useMemo(() => {
    const filtered =
      activeCategoryTab === "all"
        ? packages
        : packages.filter((p) => {
            const cat = categories.find((c) => c._id === activeCategoryTab);
            return (
              p.categoryId === activeCategoryTab ||
              (cat && (p.categorySlug === cat.slug || p.categoryName === cat.name))
            );
          });
    return filtered.slice(0, 6);
  }, [activeCategoryTab, categories, packages]);

  const averageRating = useMemo(() => {
    if (testimonials.length === 0) return null;
    const sum = testimonials.reduce((acc, r) => acc + r.rating, 0);
    return (sum / testimonials.length).toFixed(1);
  }, [testimonials]);

  const marqueeItems = useMemo(() => {
    if (categories.length === 0) return [];
    const base = categories.length < 5 ? [...categories, ...categories] : categories;
    return [...base, ...base];
  }, [categories]);

  const heroImages = useMemo(
    () =>
      packages
        .filter((pkg) => Boolean(pkg.coverImage))
        .map((pkg) => ({
          src: pkg.coverImage,
          alt: pkg.title,
        })),
    [packages]
  );

  const heroTagline = useMemo(() => {
    const pkgCount = totalPackages || packages.length;
    if (pkgCount > 0) {
      return (
        <>
          <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
          <span>
            {pkgCount} verified catering {pkgCount === 1 ? "menu" : "menus"} · 0% advance required
          </span>
        </>
      );
    }
    return (
      <>
        <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
        <span>Pay After Service Completion Guarantee</span>
      </>
    );
  }, [packages.length, totalPackages]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    router.push(q ? `/packages?search=${encodeURIComponent(q)}` : "/packages");
  };

  return (
    <div className="overflow-x-clip bg-[#faf8f5] dark:bg-[#12100e]">
      {/* Scroll Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* 1. Animated Marquee Hero (hero-3 exact layout in CaterPro theme) */}
      <AnimatedMarqueeHero
        tagline={heroTagline}
        title={
          <>
            Curated Catering
            <br />
            for Every Table
          </>
        }
        description="Discover verified catering kitchens, lock fixed per-person BDT pricing, and pay via SSLCommerz only after your event is delivered."
        ctaText="Explore Catering Menus"
        ctaHref="/packages"
        images={heroImages}
        loading={loadingPackages}
      />

      {/* Live Platform Metrics Strip & Quick Section Jump Pills */}
      <section className="border-b border-stone-200/80 bg-[#faf8f5] pb-12 pt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:grid-cols-4 sm:p-6">
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-3xl font-bold text-stone-900">
                <CountUp to={totalPackages || packages.length} duration={1.1} trigger="load" />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Published Packages
              </p>
            </div>
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-3xl font-bold text-stone-900">
                <CountUp to={categories.length} duration={1.1} trigger="load" />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Event Categories
              </p>
            </div>
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-3xl font-bold text-amber-700">
                {averageRating ?? "Live"}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                {averageRating ? `Avg (${testimonials.length} Reviews)` : "Verified Reviews"}
              </p>
            </div>
            <div className="text-center">
              <p className="font-serif text-3xl font-bold text-emerald-700">100%</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Post-Event Payment
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-widest text-stone-400">
              Jump to
            </span>
            {QUICK_JUMPS.map((jump) => (
              <a
                key={jump.href}
                href={jump.href}
                className="rounded-full border border-stone-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-stone-600 transition hover:border-amber-400 hover:text-amber-800"
              >
                {jump.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Infinite Live Category Marquee */}
      {marqueeItems.length > 0 && (
        <div
          aria-label="Event categories marquee"
          className="cp-marquee overflow-hidden border-b border-stone-200/80 bg-white py-4"
        >
          <div className="cp-marquee-track items-center gap-3">
            {marqueeItems.map((cat, idx) => (
              <Link
                key={`${cat._id}-${idx}`}
                href={`/packages?category=${encodeURIComponent(cat.slug)}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-stone-200 bg-[#faf8f5] px-4 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
              >
                <UtensilsCrossed className="h-3.5 w-3.5 text-amber-700" />
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 3. Editorial Manifesto (Motion Brew HighlightText) */}
      <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-28">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-800">
          The CaterPro Standard
        </span>
        <HighlightText
          text="Great hospitality deserves total clarity. CaterPro locks your fixed per-person price, tracks every live kitchen milestone, and unlocks payment only after the final plate is served."
          highlights={[
            "fixed per-person price",
            "live kitchen milestone",
            "after the final plate is served",
          ]}
          color={isDark ? "rgba(217, 119, 6, 0.34)" : "rgba(251, 191, 36, 0.42)"}
          duration={0.65}
          className="mt-5 font-serif text-2xl font-semibold leading-snug tracking-tight text-stone-900 sm:text-3xl lg:text-[2.35rem]"
        />
      </section>

      {/* 4. Interactive Featured Packages Showcase (PillTabs + Search + GlareHover) */}
      <section
        id="featured-packages"
        data-gsap-reveal
        className="border-y border-stone-200/80 bg-[#f6f3ee] py-20 lg:py-24 dark:border-[#2a241f] dark:bg-[#171411]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
                Handpicked Live Catalog
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                <BlurText
                  text="Featured Catering Packages"
                  animateBy="words"
                  direction="top"
                  delay={60}
                />
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 sm:text-base">
                Filter top-rated menus published directly by verified catering kitchens.
              </p>
            </div>

            <form
              onSubmit={handleQuickSearch}
              className="flex w-full max-w-md items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <Input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search menus, dishes..."
                  aria-label="Search catering packages"
                  className="pl-9"
                />
              </div>
              <Button type="submit" size="md">
                Search
              </Button>
            </form>
          </div>

          {packageTabs.length > 1 && (
            <div className="mt-7">
              {/* Mobile: clean wrapping filter chips — zero right-edge clipping */}
              <div
                role="tablist"
                aria-label="Filter featured packages by category"
                className="flex flex-wrap gap-2 md:hidden"
              >
                {packageTabs.map((tab) => {
                  const active = activeCategoryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategoryTab(tab.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-amber-600 bg-amber-600 text-white shadow-xs dark:border-amber-500 dark:bg-amber-600"
                          : "border-stone-200 bg-white text-stone-700 hover:border-amber-400 dark:border-[#302923] dark:bg-[#221d19] dark:text-stone-300"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-stone-100 text-stone-600 dark:bg-white/10 dark:text-stone-300"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Desktop / Tablet: animated sliding PillTabs */}
              <div className="hidden overflow-x-auto pb-1 md:block">
                <PillTabs
                  tabs={packageTabs}
                  value={activeCategoryTab}
                  onValueChange={setActiveCategoryTab}
                  label="Filter featured packages by category"
                  className="border border-stone-200/80 bg-stone-100 dark:border-[#302923] dark:bg-[#221d19]"
                />
              </div>
            </div>
          )}

          {loadingPackages ? (
            <div className="mt-8">
              <CardGridSkeleton count={3} cols="sm:grid-cols-2 lg:grid-cols-3" />
            </div>
          ) : visiblePackages.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategoryTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
              >
                {visiblePackages.map((pkg, idx) => (
                  <motion.div
                    key={pkg._id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="h-full min-w-0"
                  >
                    <PackageCard pkg={pkg} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-[#faf8f5] p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-serif text-lg font-bold text-stone-900">
                No Catering Packages Published Yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
                Featured menus appear here automatically once our catering partners
                publish their packages.
              </p>
              <Link href="/packages" className="mt-5 inline-block">
                <Button variant="outline" size="sm">
                  View Full Catalog
                </Button>
              </Link>
            </div>
          )}

          <div className="mt-12 text-center">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.16}
              onClick={() => router.push("/packages")}
              className="rounded-xl bg-stone-900 px-7 text-white hover:bg-amber-700 dark:bg-amber-600 dark:text-white dark:hover:bg-amber-500"
            >
              Browse All {totalPackages > 0 ? totalPackages : ""} Catering Packages
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 5. Scroll-Linked Event Lifecycle Timeline */}
      <BookingJourneyTimeline />

      {/* 6. Interactive Live Package Budget Estimator */}
      <div className="border-y border-stone-200/80 bg-[#f6f3ee] dark:border-[#2a241f] dark:bg-[#171411]">
        <BudgetEstimator packages={packages} loading={loadingPackages} />
      </div>

      {/* 7. Popular Catering Categories Bento Grid */}
      <section
        id="categories"
        data-gsap-reveal
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
              Tailored for Every Occasion
            </span>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Explore by Event Style
            </h2>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1 text-sm font-semibold text-amber-800 hover:underline"
          >
            All categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingCategories ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="space-y-3 rounded-3xl border border-stone-200 bg-white p-6"
              >
                <Skeleton className="h-11 w-11 rounded-2xl" />
                <Skeleton className="h-5 w-1/2 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
              </div>
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((cat, idx) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={idx === 0 && categories.length >= 4 ? "sm:col-span-2 lg:col-span-2" : ""}
              >
                <Link
                  href={`/packages?category=${encodeURIComponent(cat.slug)}`}
                  className="group block h-full"
                >
                  <SpotlightCard
                    theme={isDark ? "dark" : "light"}
                    spotlightColor="#d97706"
                    intensity={isDark ? 0.18 : 0.13}
                    borderGlow={0.45}
                    className="flex h-full flex-col justify-between rounded-3xl border border-stone-200 p-6 transition duration-300 group-hover:-translate-y-1 sm:p-7"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 transition group-hover:bg-amber-700 group-hover:text-white">
                        <Utensils className="h-5 w-5" />
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-500 transition group-hover:border-amber-600 group-hover:bg-amber-600 group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="font-serif text-xl font-bold text-stone-900">
                        {cat.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">
                        {cat.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-stone-700">
              No catering categories available yet.
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Categories created by platform administrators appear here automatically.
            </p>
          </div>
        )}
      </section>

      {/* 8. Interactive Stakeholder Role Showcase */}
      <StakeholderShowcase isDark={isDark} />

      {/* 9. Platform Advantages & Comparison Matrix */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Platform Advantages
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Why Hosts &amp; Kitchens Choose CaterPro
          </h2>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            Built around financial safety, transparent workflows, and live operational data.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <SpotlightCard
                  theme={isDark ? "dark" : "light"}
                  spotlightColor="#d97706"
                  intensity={isDark ? 0.2 : 0.14}
                  borderGlow={0.5}
                  className="h-full rounded-3xl border border-stone-200 p-6 sm:p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-bold text-stone-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {benefit.desc}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}

          {/* Signature AI Concierge Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-amber-700 via-amber-800 to-stone-950 p-7 text-white shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <BrandIcon tone="light" animated className="h-12 w-12" />
                <Badge tone="amber" className="bg-amber-400/20 text-amber-200 border-amber-400/30">
                  <Sparkles className="h-3 w-3" /> Gemini AI
                </Badge>
              </div>
              <h3 className="mt-5 font-serif text-2xl font-bold">
                CaterPro AI Concierge
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-amber-100/90">
                Describe your event type, guest count, budget, and dietary needs
                to receive grounded recommendations from real published menus.
              </p>
            </div>
            <Link
              href="/assistant"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-200 transition hover:text-white"
            >
              Launch AI Assistant
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        {/* Comparison Table */}
        <div className="mt-16">
          <div className="mb-6 text-center">
            <h3 className="font-serif text-2xl font-bold text-stone-900">
              Traditional Booking vs. CaterPro
            </h3>
          </div>
          <ComparisonCard />
        </div>
      </section>

      {/* 10. Dynamic Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-y border-stone-200/80 bg-[#f6f3ee] py-20 lg:py-24 dark:border-[#2a241f] dark:bg-[#171411]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
                Verified Reviews
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                What Our Event Hosts Say
              </h2>
            </div>

            <div className="mt-10 flex justify-center">
              <AvatarTestimonial
                items={testimonials.map((review) => ({
                  quote: review.comment,
                  name: review.customerName,
                  role: review.packageTitle || "Verified Catering Order",
                  rating: review.rating,
                  color: "#b45309",
                }))}
                className="w-full max-w-2xl border-stone-200 bg-[#faf8f5] shadow-[0_18px_42px_-18px_rgba(28,25,23,0.14)]"
              />
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((review, idx) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-[#faf8f5] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-4 w-4 ${
                              starIdx < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-stone-300"
                            }`}
                          />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-amber-300" />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-stone-700">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-stone-200/80 pt-3">
                    <p className="text-sm font-bold text-stone-900">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {review.packageTitle || "Verified Catering Order"}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 11. Interactive FAQ (Motion Brew BlurAccordion) */}
      <HomeFaqSection />

      {/* 12. Grand Finale Partner CTA (React Bits Aurora) */}
      <section className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[2rem] bg-stone-950 p-8 text-white shadow-xl sm:p-14 lg:flex-row lg:items-center"
        >
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <Aurora
              colorStops={["#b45309", "#f59e0b", "#78350f"]}
              amplitude={0.85}
              blend={0.65}
              speed={0.45}
              dpr={1}
              layers={2}
              mouseInteraction={false}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-8 opacity-15"
          >
            <BrandIcon tone="light" animated className="h-56 w-56" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-600/20 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-xs">
              <ChefHat className="h-3.5 w-3.5" />
              For Catering Businesses
            </div>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl">
              Bring Your Kitchen to Modern Event Hosts
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-200 sm:text-base">
              Publish fixed-price menus, manage event schedules, receive verified
              SSLCommerz settlements, and grow your catering business with full
              operational clarity.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.22}
              onClick={() => router.push("/contact")}
              className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500 dark:bg-amber-600 dark:text-white dark:hover:bg-amber-500 shadow-[0_12px_28px_-12px_rgba(245,158,11,0.5)]"
            >
              Become a Catering Partner
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <Link href="/register">
              <Button
                variant="secondary"
                size="lg"
                className="border border-stone-600/80 !bg-stone-900/80 text-white hover:!bg-stone-800"
              >
                <CreditCard className="h-4 w-4" />
                Create Account
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
