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
  ArrowRight,
  Award,
  CalendarCheck2,
  Check,
  ChefHat,
  CreditCard,
  Database,
  FileCheck2,
  KeyRound,
  Lock,
  Minus,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import {
  BlurAccordion,
  type BlurAccordionItem,
} from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import Aurora from "@/components/react-bits/Aurora";
import BlurText from "@/components/react-bits/BlurText";
import CircularText from "@/components/react-bits/CircularText";
import ClickSpark from "@/components/react-bits/ClickSpark";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    step: "01",
    tag: "Transparency First",
    icon: UtensilsCrossed,
    title: "Fixed per-person menus replace guesswork",
    desc: "We eliminated vague back-and-forth quotes. Every published catering package lists its exact BDT rate per guest, minimum capacity, and embedded course menu upfront.",
  },
  {
    step: "02",
    tag: "Zero Upfront Risk",
    icon: CreditCard,
    title: "Payment unlocks strictly after delivery",
    desc: "Hosts shouldn't wire half their budget weeks before an event. On CaterPro, full payment via SSLCommerz becomes available only after the catering manager marks the event Completed.",
  },
  {
    step: "03",
    tag: "Verified Craft",
    icon: ShieldCheck,
    title: "Admin-approved catering partners only",
    desc: "Every account begins with the Customer role by default. Catering businesses pass a structured application and administrator review before publishing menus on the marketplace.",
  },
  {
    step: "04",
    tag: "Grounded Intelligence",
    icon: Sparkles,
    title: "AI built strictly on live platform data",
    desc: "CaterPro Assistant reads live published MongoDB packages before answering. It matches guest count, budget, and dietary needs without ever inventing prices or unavailable dishes.",
  },
];

const PILLARS = [
  {
    icon: UtensilsCrossed,
    title: "Transparent Fixed-Price Menus",
    description:
      "Compare complete course-by-course menus with upfront per-person BDT pricing and guest capacity limits—no hidden surcharges or endless phone negotiations.",
  },
  {
    icon: CalendarCheck2,
    title: "End-to-End Event Tracking",
    description:
      "Follow every booking from Pending request to Confirmed, Preparation, In Progress, and Completed with immutable menu snapshots preserved on every order.",
  },
  {
    icon: CreditCard,
    title: "Pay Only After Service Completion",
    description:
      "Zero advance deposits required. Full online payment via SSLCommerz unlocks only after your catering manager marks the event service Completed.",
  },
  {
    icon: Sparkles,
    title: "Grounded Culinary AI Concierge",
    description:
      "CaterPro Assistant matches your guest count, event type, dietary needs, and budget strictly against live published menus in real time.",
  },
];

const ECOSYSTEM_TABS = [
  { id: "customer", label: "Event Hosts" },
  { id: "manager", label: "Catering Managers" },
  { id: "admin", label: "Platform Admins" },
];

const ECOSYSTEM_CONTENT: Record<
  string,
  {
    icon: typeof Users;
    headline: string;
    summary: string;
    bullets: string[];
    ctaLabel: string;
    ctaHref: string;
  }
> = {
  customer: {
    icon: Users,
    headline: "A calm single portal from menu discovery to verified receipt",
    summary:
      "Discover curated catering packages for weddings, corporate summits, birthdays, and family gatherings. Submit requests in minutes, track preparation live, pay securely post-event, and share verified reviews.",
    bullets: [
      "Server-computed total amount with zero manipulation risk",
      "Self-cancel any Pending request cleanly before confirmation",
      "Real-time 5-stage milestone tracking inside your dashboard",
      "Verified post-event SSLCommerz receipt & review publishing",
    ],
    ctaLabel: "Browse Catering Packages",
    ctaHref: "/packages",
  },
  manager: {
    icon: ChefHat,
    headline: "Built for kitchens that want clarity, discipline & growth",
    summary:
      "Publish rich packages with embedded multi-course menus, evaluate incoming event requests against kitchen capacity, update event execution stages, and monitor verified revenue analytics.",
    bullets: [
      "Create and edit menus directly inside each package",
      "Accept or reject requests based on real schedule availability",
      "Track active events from Confirmed through Completed",
      "Automated revenue stats & unpaid-completed tracking",
    ],
    ctaLabel: "Become a Partner",
    ctaHref: "/contact",
  },
  admin: {
    icon: ShieldCheck,
    headline: "Operational oversight with auditable platform controls",
    summary:
      "Authorize professional catering partners, curate global service categories, oversee cross-platform bookings and payment ledgers, and maintain accountability via immutable audit logs.",
    bullets: [
      "Approve or reject manager applications with reasoning notes",
      "Manage users, roles, packages, and global event categories",
      "Inspect every SSLCommerz transaction & gateway status",
      "MongoDB aggregation pipelines for live platform analytics",
    ],
    ctaLabel: "Open Dashboard Portal",
    ctaHref: "/dashboard",
  },
};

const TRUST_ARCHITECTURE = [
  {
    icon: KeyRound,
    title: "BetterAuth + JWKS JWT",
    desc: "Sessions issue verifiable JWTs validated on the Express backend with live role and suspension status lookups.",
  },
  {
    icon: Lock,
    title: "Strict Ownership RBAC",
    desc: "Backend services enforce customer, manager, and admin resource ownership on every protected endpoint.",
  },
  {
    icon: FileCheck2,
    title: "Immutable Menu Snapshots",
    desc: "Every booking stores a historical copy of the package title, per-person rate, and embedded menu items.",
  },
  {
    icon: CreditCard,
    title: "Server-Verified SSLCommerz",
    desc: "Callbacks are validated directly against SSLCommerz APIs—managers can never manually mark orders Paid.",
  },
  {
    icon: Database,
    title: "Duplicate-Payment Guards",
    desc: "MongoDB partial unique indexes prohibit multiple successful payments against the same booking.",
  },
  {
    icon: Sparkles,
    title: "Grounded Gemini AI",
    desc: "Backend supplies live published catalog records directly to Gemini, preventing fabricated prices.",
  },
];

const ABOUT_FAQ: BlurAccordionItem[] = [
  {
    id: "who",
    title: "Who is CaterPro designed for?",
    content:
      "CaterPro serves event hosts planning weddings, corporate events, birthdays, and family gatherings, alongside vetted catering businesses and platform administrators who manage quality and settlements.",
  },
  {
    id: "no-advance",
    title: "Why does CaterPro require zero advance deposits?",
    content:
      "Our mission is removing trust friction in event catering. By keeping pricing fixed and unlocking full online payment only after service delivery is marked Completed, hosts book confidently and caterers earn verified digital settlements.",
  },
  {
    id: "manager-approval",
    title: "Can anyone start publishing catering packages immediately?",
    content:
      "No. For marketplace trust, all new registrations start as Customers. To publish packages as a Catering Manager, submit a short 3-step business application inside your dashboard for administrator review.",
  },
  {
    id: "contact-support",
    title: "How can I reach the CaterPro team for partnerships or help?",
    content:
      "Visit our Contact page to reach our concierge desk by form, email, or phone. Platform administrators also review incoming partner applications directly in the Admin Dashboard.",
  },
];

const noopSubscribe = () => () => {};

export function AboutClient() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const [activeTab, setActiveTab] = useState("customer");
  const [liveStats, setLiveStats] = useState({
    packages: 0,
    categories: 0,
    reviews: 0,
  });

  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.packages.search({ limit: 1 }),
      api.categories.list(),
      api.reviews.listRecent(10),
    ]).then(([pkgRes, catRes, revRes]) => {
      if (!active) return;
      setLiveStats({
        packages: pkgRes.status === "fulfilled" ? pkgRes.value.pagination.total : 0,
        categories: catRes.status === "fulfilled" ? catRes.value.length : 0,
        reviews: revRes.status === "fulfilled" ? revRes.value.length : 0,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (prefersReduced || !timelineRef.current || !lineRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 72%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        }
      );
    }, timelineRef);
    return () => {
      ctx.revert();
    };
  }, [prefersReduced]);

  const currentEcosystem = ECOSYSTEM_CONTENT[activeTab];
  const EcosystemIcon = currentEcosystem.icon;

  return (
    <div className="bg-[#faf8f5]">
      {/* Scroll Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* 1. Editorial Hero */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={9}
        sparkRadius={24}
        sparkCount={8}
        duration={450}
      >
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-amber-50/90 via-[#faf8f5] to-stone-100">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/12 blur-3xl"
          />

          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-8"
              >
                <Badge tone="amber" className="mb-4">
                  <Award className="h-3.5 w-3.5" />
                  <ShinyText
                    text="Our Story & Hospitality Standard"
                    color={isDark ? "#fcd34d" : "#92400e"}
                    shineColor="#fef08a"
                    speed={3.2}
                  />
                </Badge>

                <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl lg:text-[3.5rem]">
                  <BlurText
                    text="Bringing Clarity & Craft to"
                    animateBy="words"
                    direction="top"
                    delay={60}
                    trigger="load"
                  />{" "}
                  <AnnotationText
                    type="underline"
                    color="#d97706"
                    strokeWidth={3.5}
                    delay={0.45}
                  >
                    Every Gathering
                  </AnnotationText>
                </h1>

                <HighlightText
                  text="Planning food for a 300-guest wedding banquet or an executive seminar shouldn't require dozens of scattered phone calls and uncertain quotes. CaterPro unifies discovery, menu comparison, booking management, and post-completion payments into one trusted hospitality platform."
                  highlights={[
                    "post-completion payments",
                    "one trusted hospitality platform",
                  ]}
                  color={isDark ? "rgba(217, 119, 6, 0.34)" : "rgba(251, 191, 36, 0.38)"}
                  className="mt-6 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg"
                />

                <div className="mt-8 flex flex-wrap gap-3">
                  <MagneticButton
                    variant="solid"
                    size="lg"
                    strength={0.22}
                    onClick={() => router.push("/packages")}
                    className="rounded-xl bg-amber-700 px-6 text-white hover:bg-amber-800 shadow-[0_12px_28px_-12px_rgba(180,83,9,0.55)]"
                  >
                    Explore Catering Services
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    size="lg"
                    strength={0.18}
                    onClick={() => router.push("/contact")}
                    className="rounded-xl border-stone-300 bg-white px-6 text-stone-800 hover:bg-stone-50"
                  >
                    Contact Our Team
                  </MagneticButton>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="flex justify-center lg:col-span-4 lg:justify-end"
              >
                <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-stone-200/80 bg-white/90 shadow-xl backdrop-blur-sm">
                  <CircularText
                    text="TRANSPARENT • PAY AFTER SERVICE • VERIFIED • "
                    spinDuration={26}
                    onHover="slowDown"
                    size={236}
                    fontSize={11}
                    fontWeight={800}
                    letterSpacing={1.8}
                    color={isDark ? "#fbbf24" : "#b45309"}
                  />
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <BrandIcon animated className="h-24 w-24" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Live Platform Proof Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-14 grid grid-cols-2 gap-4 rounded-3xl border border-stone-200/80 bg-white/85 p-6 shadow-xs backdrop-blur-sm sm:grid-cols-4"
            >
              <div className="text-center sm:border-r sm:border-stone-200/70">
                <p className="font-serif text-3xl font-bold text-stone-900">
                  <CountUp to={liveStats.packages} duration={1} trigger="load" />
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Live Packages
                </p>
              </div>
              <div className="text-center sm:border-r sm:border-stone-200/70">
                <p className="font-serif text-3xl font-bold text-stone-900">
                  <CountUp to={liveStats.categories} duration={1} trigger="load" />
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Event Categories
                </p>
              </div>
              <div className="text-center sm:border-r sm:border-stone-200/70">
                <p className="font-serif text-3xl font-bold text-amber-700">
                  <CountUp to={liveStats.reviews} duration={1} trigger="load" />
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Verified Reviews
                </p>
              </div>
              <div className="text-center">
                <p className="font-serif text-3xl font-bold text-emerald-700">0%</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Advance Deposit
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </ClickSpark>

      {/* 2. Problem vs. Solution Split */}
      <section
        data-gsap-reveal
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-white p-8">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400">
              Before CaterPro
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
              Scattered Quotes &amp; Unclear Expectations
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-stone-600">
              {[
                "Calling multiple caterers just to compare a basic per-head price",
                "Paying large advance deposits with no verified digital record",
                "Final menus and dietary promises buried in chat threads",
                "Zero visibility into kitchen preparation on event week",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <SpotlightCard
            theme={isDark ? "dark" : "light"}
            spotlightColor="#d97706"
            intensity={isDark ? 0.2 : 0.14}
            borderGlow={0.5}
            className="rounded-3xl border border-amber-200/80 p-8"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              With CaterPro
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
              One Calm, Verifiable Hospitality Workflow
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-stone-700">
              {[
                "Fixed per-person BDT rates with server-calculated booking totals",
                "0% advance deposit—SSLCommerz unlocks strictly post-completion",
                "Immutable menu snapshots locked onto every confirmed booking",
                "Live 5-stage event tracking shared by host, manager, and admin",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </div>
      </section>

      {/* 3. Scroll-Linked Principles Timeline (GSAP Scrub Line) */}
      <section className="border-y border-stone-200/80 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
              Design Philosophy
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Four Principles That Guide Every Feature
            </h2>
          </div>

          <div ref={timelineRef} className="relative mt-14">
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-5 top-6 w-px bg-stone-200 md:left-1/2 md:-translate-x-1/2"
            />
            <div
              ref={lineRef}
              aria-hidden="true"
              style={{ transformOrigin: "top" }}
              className="absolute bottom-6 left-5 top-6 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-emerald-600 md:left-1/2 md:-translate-x-1/2"
            />

            <div className="space-y-8 md:space-y-12">
              {STORY_CHAPTERS.map((chapter, idx) => {
                const Icon = chapter.icon;
                const isLeft = idx % 2 === 0;
                return (
                  <div
                    key={chapter.step}
                    className="relative grid items-center gap-6 md:grid-cols-2"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute left-5 top-6 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-amber-600 bg-white text-[11px] font-bold text-amber-800 md:left-1/2 md:top-1/2 md:-translate-y-1/2"
                    >
                      {chapter.step}
                    </div>
                    <motion.div
                      initial={{ opacity: 0, x: prefersReduced ? 0 : isLeft ? -22 : 22 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className={`pl-14 md:pl-0 ${
                        isLeft
                          ? "md:col-start-1 md:pr-12 md:text-right"
                          : "md:col-start-2 md:pl-12"
                      }`}
                    >
                      <div className="rounded-2xl border border-stone-200 bg-[#faf8f5] p-6 shadow-xs transition hover:border-amber-300">
                        <div
                          className={`flex items-center gap-2 ${
                            isLeft ? "md:justify-end" : ""
                          }`}
                        >
                          <Badge tone="amber">{chapter.tag}</Badge>
                        </div>
                        <div
                          className={`mt-3 flex items-center gap-3 ${
                            isLeft ? "md:flex-row-reverse" : ""
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                            <Icon className="h-5 w-5" />
                          </div>
                          <h3 className="font-serif text-lg font-bold text-stone-900">
                            {chapter.title}
                          </h3>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                          {chapter.desc}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Pillars Bento */}
      <section
        data-gsap-reveal
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Why CaterPro Exists
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Built for Trust Between Hosts &amp; Culinary Teams
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
            Every workflow is engineered to protect both the host&apos;s peace of
            mind and the caterer&apos;s operational schedule.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <SpotlightCard
                  theme={isDark ? "dark" : "light"}
                  spotlightColor="#d97706"
                  intensity={isDark ? 0.2 : 0.14}
                  borderGlow={0.5}
                  className="h-full rounded-3xl border border-stone-200 p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-bold text-stone-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {pillar.description}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 5. Interactive Stakeholder Ecosystem */}
      <section
        data-gsap-reveal
        className="border-y border-stone-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
              How the Ecosystem Works
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              One Platform, Three Dedicated Experiences
            </h2>
            <div className="mt-8">
              <PillTabs
                tabs={ECOSYSTEM_TABS}
                value={activeTab}
                onValueChange={setActiveTab}
                label="Stakeholder experiences"
                className="border border-stone-200/80 bg-stone-100"
              />
            </div>
          </div>

          <div className="mt-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.25 }}
                className="grid gap-8 rounded-3xl border border-stone-200 bg-[#faf8f5] p-7 sm:p-10 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-900 text-amber-400">
                      <EcosystemIcon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-stone-900">
                      {currentEcosystem.headline}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                    {currentEcosystem.summary}
                  </p>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {currentEcosystem.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-sm text-stone-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
                  <BrandIcon animated className="h-20 w-20" />
                  <Link href={currentEcosystem.ctaHref}>
                    <Button size="lg">
                      {currentEcosystem.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 6. Security & Engineering Trust Architecture */}
      <section
        data-gsap-reveal
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Built with Integrity
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Security &amp; Reliability Under the Hood
          </h2>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            Hospitality deserves real backend safeguards—not just polished screens.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST_ARCHITECTURE.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-amber-300"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ Accordion */}
      <section
        data-gsap-reveal
        className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Learn More
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-3 shadow-xs sm:p-5">
          <BlurAccordion
            items={ABOUT_FAQ}
            defaultOpen={["who"]}
            blur={5}
            stiffness={360}
          />
        </div>
      </section>

      {/* 8. Grand Finale Aurora CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-[2rem] bg-stone-950 px-6 py-14 text-center text-white shadow-xl sm:px-12"
        >
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <Aurora
              colorStops={["#b45309", "#f59e0b", "#78350f"]}
              amplitude={0.8}
              blend={0.65}
              speed={0.45}
              mouseInteraction={false}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-8 opacity-15"
          >
            <BrandIcon tone="light" animated className="h-52 w-52" />
          </div>

          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600 text-white">
              <Award className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
              Ready to Plan Your Next Celebration?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-200 sm:text-base">
              Browse verified catering packages with transparent per-person rates,
              or ask CaterPro Assistant for tailored menu recommendations.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <MagneticButton
                variant="solid"
                size="lg"
                strength={0.2}
                onClick={() => router.push("/packages")}
                className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500"
              >
                Browse Catering Packages
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <Link href="/register">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-stone-600 bg-stone-900/75 text-white hover:bg-stone-800"
                >
                  Create Free Account
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
