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
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { AvatarTestimonial } from "@/components/motion-brew/avatar-testimonial";
import {
  BlurAccordion,
  type BlurAccordionItem,
} from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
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
    <div className="bg-[#faf8f5] pb-24 lg:pb-16">
      {/* Scroll Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* Top Breadcrumb + Back / Share Toolbar */}
      <div className="border-b border-stone-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-amber-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Packages
            </Link>
            <Breadcrumb className="hidden sm:block truncate">
              <BreadcrumbList>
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
                <BreadcrumbItem>
                  <BreadcrumbPage className="max-w-52 truncate font-semibold text-stone-900">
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
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Share Menu"}
          </Button>
        </div>
      </div>

      {/* Hero Banner */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={9}
        sparkRadius={22}
        sparkCount={7}
        duration={420}
      >
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <div className="relative overflow-hidden rounded-[2rem] border border-stone-200 bg-stone-950 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.28)]">
            <div ref={heroImageRef} className="relative aspect-[16/10] sm:aspect-[16/8] lg:aspect-[21/9]">
              {pkg.coverImage ? (
                <img
                  src={pkg.coverImage}
                  alt={pkg.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-900 via-stone-900 to-stone-950 text-amber-200">
                  <BrandIcon tone="light" animated className="h-24 w-24" />
                  <span className="mt-2 text-sm font-semibold">
                    No cover image uploaded
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/15"
              />
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber" className="bg-amber-500/95 text-white border-0">
                  {pkg.categoryName || "Catering"}
                </Badge>
                {pkg.dietaryTags.map((tag) => (
                  <Badge
                    key={tag}
                    tone="emerald"
                    className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 backdrop-blur-xs"
                  >
                    {tag}
                  </Badge>
                ))}
                {pkg.ratingCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold text-white backdrop-blur-md">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {pkg.ratingAverage.toFixed(1)} ({pkg.ratingCount})
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-serif text-2xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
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
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Price / Person
              </p>
              <p className="mt-0.5 font-serif text-xl font-bold text-amber-800">
                {formatBDT(pkg.pricePerPerson)}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Guest Range
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-serif text-xl font-bold text-stone-900">
                <Users className="h-4 w-4 text-amber-700" />
                {pkg.minGuests}–{pkg.maxGuests}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Menu Items
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-serif text-xl font-bold text-stone-900">
                <UtensilsCrossed className="h-4 w-4 text-amber-700" />
                {pkg.menuItems.length} courses
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Upfront Due
              </p>
              <p className="mt-0.5 font-serif text-xl font-bold text-emerald-800">
                0% Advance
              </p>
            </div>
          </div>

          {/* Section Quick Jumps */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { href: "#overview", label: "Overview" },
              { href: "#menu-courses", label: "Menu Courses" },
              { href: "#booking-flow", label: "Booking Flow" },
              { href: "#reviews", label: "Reviews" },
              { href: "#package-faq", label: "FAQ" },
              { href: "#booking-section", label: "Book Now" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-amber-400 hover:text-amber-800"
              >
                {item.label}
              </a>
            ))}
          </div>
        </section>
      </ClickSpark>

      {/* Main 2-Column Responsive Layout */}
      <div className="mx-auto mt-10 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Content Column */}
        <div className="space-y-12 lg:col-span-8">
          {/* 1. Package Overview */}
          <section
            id="overview"
            data-gsap-reveal
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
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
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
                  Course-by-Course Breakdown
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                  Included Menu Courses
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Every dish below is locked into your immutable booking snapshot.
                </p>
              </div>
            </div>

            {courseTabs.length > 1 && (
              <div className="mt-6 overflow-x-auto pb-1">
                <PillTabs
                  tabs={courseTabs}
                  value={activeCourse}
                  onValueChange={setActiveCourse}
                  label="Filter menu by course"
                  className="border border-stone-200/80 bg-stone-100"
                />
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
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
              After You Request
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              Your 5-Stage Booking Timeline
            </h2>

            <div ref={journeyRef} className="relative mt-7 pl-10">
              <div
                aria-hidden="true"
                className="absolute bottom-3 left-3.5 top-3 w-px bg-stone-200"
              />
              <div
                ref={journeyBarRef}
                aria-hidden="true"
                style={{ transformOrigin: "top" }}
                className="absolute bottom-3 left-3.5 top-3 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-emerald-600"
              />
              <div className="space-y-4">
                {JOURNEY.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, x: prefersReduced ? 0 : 12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="relative flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-[#faf8f5] px-4 py-3.5"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-600 bg-white text-[10px] font-bold text-amber-800"
                      >
                        {step.step}
                      </span>
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-amber-700" />
                        <span className="font-semibold text-stone-900">
                          {step.title}
                        </span>
                      </div>
                      <Badge tone={idx === 4 ? "emerald" : "amber"}>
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
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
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
          <section id="package-faq" data-gsap-reveal className="scroll-mt-24">
            <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              Package FAQs
            </h2>
            <div className="mt-4 rounded-3xl border border-stone-200 bg-white p-3 shadow-xs sm:p-5">
              <BlurAccordion
                items={packageFaq}
                defaultOpen={["guests"]}
                blur={5}
                stiffness={360}
              />
            </div>
          </section>
        </div>

        {/* Right Sticky Booking Column */}
        <div className="lg:col-span-4">
          <BookingForm pkg={pkg} />
        </div>
      </div>

      {/* Live Related Packages */}
      {related.length > 0 && (
        <section
          data-gsap-reveal
          className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
                Explore More
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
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

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Fragment key={item._id}>
                <PackageCard pkg={item} />
              </Fragment>
            ))}
          </div>
        </section>
      )}

      {/* Compact AI Concierge Aurora Banner */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[2rem] bg-stone-950 p-7 text-white sm:p-10 lg:flex-row lg:items-center">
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
              <h2 className="mt-1 font-serif text-2xl font-bold">
                Ask CaterPro AI for Instant Alternatives
              </h2>
            </div>
          </div>
          <div className="relative z-10 shrink-0">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.2}
              onClick={() => router.push("/assistant")}
              className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500"
            >
              Open AI Concierge
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Responsive Mobile/Tablet Sticky Bottom Booking Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-10px_30px_-15px_rgba(28,25,23,0.2)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div>
            <p className="font-serif text-lg font-bold text-stone-900 leading-tight">
              {formatBDT(pkg.pricePerPerson)}
              <span className="font-sans text-xs font-medium text-stone-500">
                {" "}/ person
              </span>
            </p>
            <p className="text-[11px] font-semibold text-emerald-700">
              0% advance · Pay after event
            </p>
          </div>
          <a href="#booking-section">
            <Button size="md">
              Request Booking
              <ArrowRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
