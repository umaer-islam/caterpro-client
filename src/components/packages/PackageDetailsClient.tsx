"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Check,
  ChefHat,
  ClipboardList,
  Copy,
  CreditCard,
  FileCheck2,
  Lock,
  PartyPopper,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { AvatarTestimonial } from "@/components/motion-brew/avatar-testimonial";
import { type BlurAccordionItem } from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { CaterProFaq } from "@/components/shared/CaterProFaq";
import { BookingForm } from "@/components/packages/BookingForm";
import { PackageCard } from "@/components/packages/PackageCard";
import Aurora from "@/components/react-bits/Aurora";
import ClickSpark from "@/components/react-bits/ClickSpark";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { CateringPackage, EmbeddedMenuItem, MenuCourse } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

const COURSE_LABELS: Record<MenuCourse, string> = {
  starter: "Starters",
  main: "Main Courses",
  side: "Sides",
  dessert: "Desserts",
  beverage: "Beverages",
};

const COURSE_FULL_LABELS: Record<MenuCourse, string> = {
  starter: "Starters & Appetizers",
  main: "Main Courses",
  side: "Sides & Accompaniments",
  dessert: "Desserts",
  beverage: "Beverages",
};

const GUARANTEES = [
  {
    icon: Lock,
    title: "Fixed Price Locked",
    desc: "Total amount is calculated exclusively on the backend using this exact per-person rate.",
  },
  {
    icon: FileCheck2,
    title: "Immutable Menu Snapshot",
    desc: "All included dishes and course descriptions are saved permanently on your booking.",
  },
  {
    icon: ShieldCheck,
    title: "Pay After Completion",
    desc: "0% advance deposit. Verified SSLCommerz checkout unlocks strictly once service ends.",
  },
];

const JOURNEY = [
  { step: "01", icon: ClipboardList, title: "Request Submitted", note: "Pending review" },
  { step: "02", icon: FileCheck2, title: "Manager Confirms", note: "Menu snapshot locked" },
  { step: "03", icon: ChefHat, title: "Kitchen Prepares", note: "No payment due yet" },
  { step: "04", icon: PartyPopper, title: "Event Executed", note: "Live status tracking" },
  { step: "05", icon: CreditCard, title: "Completed & Paid", note: "Verified SSLCommerz" },
];

const noopSubscribe = () => () => {};

export function PackageDetailsClient({ pkg }: { pkg: CateringPackage }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const [activeCourse, setActiveCourse] = useState<string>("all");
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copied, setCopied] = useState(false);
  const [related, setRelated] = useState<CateringPackage[]>([]);

  const heroImageRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const journeyBarRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    let active = true;
    api.packages
      .search({
        category: pkg.categorySlug || undefined,
        limit: 4,
        sort: "rating_desc",
      })
      .then((res) => {
        if (!active) return;
        setRelated(res.items.filter((item) => item._id !== pkg._id).slice(0, 3));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pkg._id, pkg.categorySlug]);

  useEffect(() => {
    if (prefersReduced || !heroImageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(heroImageRef.current, {
        yPercent: 8,
        scale: 1.04,
        ease: "none",
        scrollTrigger: {
          trigger: heroImageRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });
    return () => {
      ctx.revert();
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !journeyRef.current || !journeyBarRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        journeyBarRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: journeyRef.current,
            start: "top 75%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        }
      );
    }, journeyRef);
    return () => {
      ctx.revert();
    };
  }, [prefersReduced]);

  const groupedMenu = useMemo(() => {
    return pkg.menuItems.reduce<Record<MenuCourse, EmbeddedMenuItem[]>>(
      (acc, item) => {
        acc[item.course].push(item);
        return acc;
      },
      { starter: [], main: [], side: [], dessert: [], beverage: [] }
    );
  }, [pkg.menuItems]);

  const availableCourses = useMemo(
    () =>
      (Object.keys(COURSE_LABELS) as MenuCourse[]).filter(
        (course) => groupedMenu[course].length > 0
      ),
    [groupedMenu]
  );

  const courseTabs = useMemo(
    () => [
      { id: "all", label: "All Courses", badge: pkg.menuItems.length },
      ...availableCourses.map((course) => ({
        id: course,
        label: COURSE_LABELS[course],
        badge: groupedMenu[course].length,
      })),
    ],
    [availableCourses, groupedMenu, pkg.menuItems.length]
  );

  const displayedCourses =
    activeCourse === "all"
      ? availableCourses
      : availableCourses.filter((c) => c === activeCourse);

  const reviewBreakdown = useMemo(() => {
    const reviews = pkg.recentReviews ?? [];
    if (reviews.length === 0) return [];
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = reviews.filter((r) => r.rating === stars).length;
      return {
        stars,
        count,
        pct: Math.round((count / reviews.length) * 100),
      };
    });
  }, [pkg.recentReviews]);

  const packageFaq: BlurAccordionItem[] = [
    {
      id: "guests",
      title: `How many guests can I book ${pkg.title} for?`,
      content: `This package supports between ${pkg.minGuests} and ${pkg.maxGuests} guests. The backend validates guest count automatically when you submit your request.`,
    },
    {
      id: "price",
      title: "Is the per-person price guaranteed after booking?",
      content: `Yes. The fixed rate of ${formatBDT(pkg.pricePerPerson)} per person and all ${pkg.menuItems.length} embedded menu items are permanently saved in your booking snapshot.`,
    },
    {
      id: "cancel",
      title: "Can I cancel after submitting a request?",
      content:
        "You can cancel any booking freely while its status is Pending. Once the catering manager confirms availability and starts preparation, the event progresses toward completion.",
    },
    {
      id: "payment",
      title: "When do I pay for this package?",
      content:
        "No advance deposit is required. Full payment via SSLCommerz unlocks strictly after your catering manager completes the service and marks your booking Completed.",
    },
  ];

  useEffect(() => {
    const ids = [
      "overview",
      "menu-courses",
      "booking-flow",
      "reviews",
      "package-faq",
      "booking-section",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("Package link copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Unable to copy link", "error");
    }
  };

  return (
    <div className="overflow-x-clip bg-[#faf8f5] pb-28 lg:pb-16 dark:bg-[#12100e]">
      {/* Scroll Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* Top Breadcrumb + Back / Share Toolbar */}
      <div className="border-b border-stone-200/80 bg-white/80 backdrop-blur-sm dark:border-[#2a241f] dark:bg-[#171411]/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-amber-800 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-amber-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Packages
            </Link>
            <Breadcrumb className="hidden min-w-0 sm:block">
              <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/packages">Packages</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="max-w-52 truncate font-semibold text-stone-900 dark:text-[#f5f0e8]">
                    {pkg.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopyLink()}
            className="shrink-0"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span className="hidden xs:inline">{copied ? "Copied" : "Share Menu"}</span>
            <span className="xs:hidden">{copied ? "Copied" : "Share"}</span>
          </Button>
        </div>
      </div>

      {/* Hero Banner — flow-based min-height on mobile so overlay text never clips */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={9}
        sparkRadius={22}
        sparkCount={7}
        duration={420}
      >
        <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
          <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-950 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.28)] sm:rounded-[2rem] dark:border-[#2a241f]">
            <div
              ref={heroImageRef}
              className="absolute inset-0 overflow-hidden"
            >
              {pkg.coverImage ? (
                <img
                  src={pkg.coverImage}
                  alt={pkg.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-900 via-stone-900 to-stone-950 text-amber-200">
                  <BrandIcon tone="light" animated className="h-20 w-20 sm:h-24 sm:w-24" />
                  <span className="mt-2 text-xs font-semibold sm:text-sm">
                    No cover image uploaded
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/55 to-stone-950/20"
              />
            </div>

            <div className="relative z-10 flex min-h-[260px] flex-col justify-end p-5 text-white sm:min-h-[320px] sm:p-8 lg:aspect-[21/9] lg:min-h-0 lg:p-10">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Badge tone="amber" className="border-0 bg-amber-500/95 text-white">
                  {pkg.categoryName || "Catering"}
                </Badge>
                {pkg.dietaryTags.map((tag) => (
                  <Badge
                    key={tag}
                    tone="emerald"
                    className="border border-emerald-400/30 bg-emerald-500/20 text-emerald-200 backdrop-blur-xs"
                  >
                    {tag}
                  </Badge>
                ))}
                {pkg.ratingCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-md">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {pkg.ratingAverage.toFixed(1)} ({pkg.ratingCount})
                  </span>
                )}
              </div>

              <h1 className="mt-3 break-words font-serif text-[1.6rem] font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {pkg.title}
              </h1>
              <p className="mt-1.5 text-xs font-medium text-stone-300 sm:text-sm">
                Catered by{" "}
                <span className="font-semibold text-white">
                  {pkg.managerName || "Verified CaterPro Partner"}
                </span>
              </p>
            </div>
          </div>

          {/* 4 Quick-Scan Spec Pills */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-4 sm:gap-3">
            <div className="min-w-0 rounded-2xl border border-stone-200 bg-white px-3.5 py-3 sm:px-4 sm:py-3.5 dark:border-[#2a241f] dark:bg-[#171411]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400 sm:text-[11px]">
                Price / Person
              </p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-amber-800 tabular-nums sm:text-xl dark:text-amber-400">
                {formatBDT(pkg.pricePerPerson)}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-stone-200 bg-white px-3.5 py-3 sm:px-4 sm:py-3.5 dark:border-[#2a241f] dark:bg-[#171411]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400 sm:text-[11px]">
                Guest Range
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-lg font-extrabold text-stone-900 tabular-nums sm:text-xl dark:text-[#f5f0e8]">
                <Users className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span className="truncate">
                  {pkg.minGuests}–{pkg.maxGuests}
                </span>
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-stone-200 bg-white px-3.5 py-3 sm:px-4 sm:py-3.5 dark:border-[#2a241f] dark:bg-[#171411]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400 sm:text-[11px]">
                Menu Items
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-lg font-extrabold text-stone-900 tabular-nums sm:text-xl dark:text-[#f5f0e8]">
                <UtensilsCrossed className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span className="truncate">{pkg.menuItems.length} courses</span>
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-3 sm:px-4 sm:py-3.5 dark:border-emerald-500/25 dark:bg-emerald-950/25">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 sm:text-[11px] dark:text-emerald-300">
                Upfront Due
              </p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-emerald-800 sm:text-xl dark:text-emerald-300">
                0% Advance
              </p>
            </div>
          </div>

          {/* Section Quick Jumps — clean 3x2 grid on mobile (zero scrollbar/clipping), inline pill rail on sm+ */}
          <nav
            aria-label="Package sections"
            className="mt-4 rounded-2xl border border-stone-200/80 bg-white/85 p-1.5 shadow-2xs backdrop-blur-sm sm:mt-5 sm:inline-flex sm:w-auto sm:rounded-full dark:border-[#2a241f] dark:bg-[#171411]/85"
          >
            <div className="grid grid-cols-3 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-1">
              {[
                { id: "overview", href: "#overview", label: "Overview" },
                { id: "menu-courses", href: "#menu-courses", label: "Menu" },
                { id: "booking-flow", href: "#booking-flow", label: "Timeline" },
                { id: "reviews", href: "#reviews", label: "Reviews" },
                { id: "package-faq", href: "#package-faq", label: "FAQ" },
                { id: "booking-section", href: "#booking-section", label: "Book" },
              ].map((item) => {
                const isBook = item.id === "booking-section";
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveSection(item.id)}
                    className={`relative flex h-9 items-center justify-center whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors sm:h-8 sm:rounded-full ${
                      isBook && !isActive
                        ? "text-amber-800 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/10"
                        : isActive
                          ? "text-white"
                          : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="package-section-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-xl sm:rounded-full ${
                          isBook
                            ? "bg-amber-700 dark:bg-amber-600"
                            : "bg-stone-900 dark:bg-amber-600"
                        }`}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </div>
          </nav>
        </section>
      </ClickSpark>

      {/* Main 2-Column Responsive Layout */}
      <div className="mx-auto mt-8 grid max-w-7xl gap-6 px-4 sm:mt-10 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Content Column */}
        <div className="min-w-0 space-y-8 sm:space-y-10 lg:col-span-8 lg:space-y-12">
          {/* 1. Package Overview */}
          <section
            id="overview"
            data-gsap-reveal
            className="min-w-0 scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:rounded-3xl sm:p-8 dark:border-[#2a241f] dark:bg-[#171411]"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
              Package Overview
            </span>
            <HighlightText
              text={pkg.description}
              highlights={pkg.eventTypes.slice(0, 2)}
              color={isDark ? "rgba(217, 119, 6, 0.3)" : "rgba(251, 191, 36, 0.34)"}
              className="mt-3 text-base leading-relaxed text-stone-700 sm:text-lg"
            />

            {pkg.eventTypes.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-5">
                <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400">
                  <CalendarCheck2 className="h-3.5 w-3.5 text-amber-700" />
                  Ideal for:
                </span>
                {pkg.eventTypes.map((type) => (
                  <span
                    key={type}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold capitalize text-stone-700"
                  >
                    {type}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* 2. Interactive Embedded Menu Explorer */}
          <section
            id="menu-courses"
            data-gsap-reveal
            className="min-w-0 scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:rounded-3xl sm:p-8 dark:border-[#2a241f] dark:bg-[#171411]"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800 dark:text-amber-400">
                  Course-by-Course Breakdown
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl dark:text-[#f5f0e8]">
                  Included Menu Courses
                </h2>
                <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                  Every dish below is locked into your immutable booking snapshot.
                </p>
              </div>
            </div>

            {courseTabs.length > 1 && (
              <div className="mt-5 sm:mt-6">
                {/* Wrapping pills on mobile so nothing clips or forces horizontal scroll */}
                <div className="flex flex-wrap gap-2 md:hidden">
                  {courseTabs.map((tab) => {
                    const active = activeCourse === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveCourse(tab.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-amber-700 bg-amber-700 text-white shadow-xs dark:border-amber-500 dark:bg-amber-600"
                            : "border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400 dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-300"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-stone-200/80 text-stone-600 dark:bg-[#2a241f] dark:text-stone-300"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="hidden md:block">
                  <PillTabs
                    tabs={courseTabs}
                    value={activeCourse}
                    onValueChange={setActiveCourse}
                    label="Filter menu by course"
                    className="border border-stone-200/80 bg-stone-100 dark:border-[#342c24] dark:bg-[#1f1a16]"
                  />
                </div>
              </div>
            )}

            {displayedCourses.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCourse}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-7 space-y-8"
                >
                  {displayedCourses.map((course) => {
                    const items = groupedMenu[course];
                    return (
                      <div key={course}>
                        <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-800">
                            {COURSE_FULL_LABELS[course]}
                          </h3>
                          <span className="text-xs font-semibold text-stone-400">
                            {items.length} {items.length === 1 ? "dish" : "dishes"}
                          </span>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          {items.map((item, idx) => (
                            <motion.div
                              key={item._id || idx}
                              initial={{ opacity: 0, y: 12 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.15 }}
                              transition={{ duration: 0.28, delay: idx * 0.04 }}
                              className="group overflow-hidden rounded-2xl border border-stone-200 bg-[#faf8f5] transition hover:border-amber-300 hover:bg-white hover:shadow-sm"
                            >
                              {item.imageUrl && (
                                <div className="aspect-[16/9] w-full overflow-hidden bg-stone-100">
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                  />
                                </div>
                              )}
                              <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-serif text-base font-bold text-stone-900">
                                    {item.name}
                                  </h4>
                                  {item.isSignature && (
                                    <Badge tone="amber" className="shrink-0">
                                      Signature
                                    </Badge>
                                  )}
                                </div>
                                {item.description && (
                                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                                    {item.description}
                                  </p>
                                )}
                                {item.dietaryTags.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {item.dietaryTags.map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-600"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="mt-6 text-sm text-stone-500">
                No menu items have been listed for this package yet.
              </p>
            )}
          </section>

          {/* 3. Built-In Protections */}
          <div data-gsap-reveal className="grid gap-4 sm:grid-cols-3">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <SpotlightCard
                  key={g.title}
                  theme={isDark ? "dark" : "light"}
                  spotlightColor="#d97706"
                  intensity={isDark ? 0.2 : 0.14}
                  borderGlow={0.45}
                  className="rounded-2xl border border-stone-200 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-base font-bold text-stone-900">
                    {g.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {g.desc}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>

          {/* 4. Scroll-Linked Booking Journey */}
          <section
            id="booking-flow"
            className="min-w-0 scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:rounded-3xl sm:p-8 dark:border-[#2a241f] dark:bg-[#171411]"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800 dark:text-amber-400">
              After You Request
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl dark:text-[#f5f0e8]">
              Your 5-Stage Booking Timeline
            </h2>

            <div ref={journeyRef} className="relative mt-6 pl-9 sm:mt-7 sm:pl-10">
              <div
                aria-hidden="true"
                className="absolute bottom-3 left-3 top-3 w-px bg-stone-200 sm:left-3.5 dark:bg-[#2a241f]"
              />
              <div
                ref={journeyBarRef}
                aria-hidden="true"
                style={{ transformOrigin: "top" }}
                className="absolute bottom-3 left-3 top-3 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-emerald-600 sm:left-3.5"
              />
              <div className="space-y-3 sm:space-y-4">
                {JOURNEY.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, x: prefersReduced ? 0 : 12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="relative flex flex-col items-start gap-2 rounded-2xl border border-stone-200/80 bg-[#faf8f5] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5 dark:border-[#2a241f] dark:bg-[#12100e]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-9 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-amber-600 bg-white text-[9.5px] font-bold text-amber-800 sm:-left-10 sm:top-1/2 sm:h-7 sm:w-7 sm:-translate-y-1/2 sm:text-[10px] dark:bg-[#171411] dark:text-amber-400"
                      >
                        {step.step}
                      </span>
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                        <span className="text-sm font-semibold text-stone-900 sm:text-[15px] dark:text-[#f5f0e8]">
                          {step.title}
                        </span>
                      </div>
                      <Badge tone={idx === 4 ? "emerald" : "amber"} className="shrink-0">
                        {step.note}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. Verified Customer Reviews */}
          <section
            id="reviews"
            data-gsap-reveal
            className="min-w-0 scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:rounded-3xl sm:p-8 dark:border-[#2a241f] dark:bg-[#171411]"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
                  Verified Feedback
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                  Customer Reviews
                </h2>
              </div>
              {pkg.ratingCount > 0 && (
                <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-2">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="font-serif text-xl font-bold text-stone-900">
                    {pkg.ratingAverage.toFixed(1)}
                  </span>
                  <span className="text-xs text-stone-500">
                    ({pkg.ratingCount} verified)
                  </span>
                </div>
              )}
            </div>

            {pkg.recentReviews && pkg.recentReviews.length > 0 ? (
              <div className="mt-6 space-y-6">
                {/* Breakdown bars */}
                <div className="grid gap-6 rounded-2xl border border-stone-200/80 bg-[#faf8f5] p-5 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-4 text-center">
                    <p className="font-serif text-4xl font-bold text-stone-900">
                      {pkg.ratingAverage.toFixed(1)}
                    </p>
                    <div className="mt-1 flex justify-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(pkg.ratingAverage)
                              ? "fill-amber-400 text-amber-400"
                              : "text-stone-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Based on {pkg.recentReviews.length} recent reviews
                    </p>
                  </div>

                  <div className="space-y-2 sm:col-span-8">
                    {reviewBreakdown.map((row) => (
                      <div key={row.stars} className="flex items-center gap-3 text-xs">
                        <span className="w-8 font-semibold text-stone-700">
                          {row.stars} ★
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full bg-amber-500"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-stone-500">
                          {row.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {pkg.recentReviews.length > 1 && (
                  <AvatarTestimonial
                    items={pkg.recentReviews.map((review) => ({
                      quote: review.comment,
                      name: review.customerName,
                      role: formatDate(review.createdAt),
                      rating: review.rating,
                      color: "#b45309",
                    }))}
                    className="w-full border-stone-200 bg-[#faf8f5]"
                  />
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {pkg.recentReviews.map((review) => (
                    <div
                      key={review._id}
                      className="rounded-2xl border border-stone-200/80 bg-[#faf8f5] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-900">
                          {review.customerName}
                        </span>
                        <Quote className="h-4 w-4 text-amber-300" />
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-stone-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-stone-500">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-[#faf8f5] p-8 text-center text-sm text-stone-500">
                No reviews yet. Customers can leave a verified review after event
                completion.
              </p>
            )}
          </section>

          {/* 6. Package FAQ */}
          <CaterProFaq
            id="package-faq"
            eyebrow="Good to Know"
            title="Package FAQs"
            items={packageFaq}
            defaultOpen={["guests"]}
            compact
          />
        </div>

        {/* Right Sticky Booking Column */}
        <div className="min-w-0 lg:col-span-4">
          <BookingForm pkg={pkg} />
        </div>
      </div>

      {/* Live Related Packages */}
      {related.length > 0 && (
        <section
          data-gsap-reveal
          className="mx-auto mt-14 max-w-7xl px-4 sm:mt-16 sm:px-6 lg:px-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800 dark:text-amber-400">
                Explore More
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl dark:text-[#f5f0e8]">
                Similar Catering Packages
              </h2>
            </div>
            <Link href="/packages">
              <Button variant="outline" size="sm">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:mt-7 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {related.map((item) => (
              <div key={item._id} className="h-full min-w-0">
                <PackageCard pkg={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Compact AI Concierge Aurora Banner */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:mt-16 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl bg-stone-950 p-6 text-white sm:rounded-[2rem] sm:p-10 lg:flex-row lg:items-center">
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <Aurora
              colorStops={["#b45309", "#f59e0b", "#78350f"]}
              amplitude={0.8}
              blend={0.65}
              speed={0.45}
              mouseInteraction={false}
            />
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <BrandIcon tone="light" animated className="hidden h-16 w-16 shrink-0 sm:block" />
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                Need a different budget or guest count?
              </span>
              <h2 className="mt-1 font-serif text-xl font-bold sm:text-2xl">
                Ask CaterPro AI for Instant Alternatives
              </h2>
            </div>
          </div>
          <div className="relative z-10 w-full shrink-0 sm:w-auto">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.2}
              onClick={() => router.push("/assistant")}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-amber-600 px-6 text-sm font-semibold text-white hover:bg-amber-500 sm:w-auto"
            >
              Open AI Concierge
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Floating Glass Mobile/Tablet Booking Dock */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-3 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-lg lg:hidden"
      >
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/85 bg-white/92 p-2.5 pl-4 shadow-[0_20px_50px_-14px_rgba(28,25,23,0.3)] backdrop-blur-xl dark:border-amber-500/20 dark:bg-[#191512]/92 dark:shadow-[0_22px_54px_-14px_rgba(0,0,0,0.85)]">
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold leading-tight tracking-tight text-stone-900 tabular-nums sm:text-lg dark:text-[#f5f0e8]">
              {formatBDT(pkg.pricePerPerson)}
              <span className="ml-0.5 text-[11px] font-medium tracking-normal text-stone-500 dark:text-stone-400">
                /guest
              </span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10.5px] font-semibold text-emerald-700 sm:text-[11px] dark:text-emerald-400">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="truncate">0% due today</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              aria-label="Share package link"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-600 transition hover:border-amber-400 hover:text-amber-800 dark:border-[#342c24] dark:bg-[#221d19] dark:text-stone-300"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>

            <a
              href="#booking-section"
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-700 px-4 text-xs font-semibold text-white shadow-md shadow-amber-900/25 transition hover:bg-amber-800 active:scale-[0.98] sm:px-5 sm:text-sm dark:bg-amber-600 dark:hover:bg-amber-500"
            >
              <span>Book Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
