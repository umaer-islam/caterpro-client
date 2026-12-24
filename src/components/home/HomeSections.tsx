"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChefHat,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Lock,
  Minus,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BlurAccordion, type BlurAccordionItem } from "@/components/motion-brew/blur-accordion";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import CircularText from "@/components/react-bits/CircularText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_STEPS = [
  {
    step: "01",
    status: "Pending",
    actor: "Event Host",
    icon: ClipboardList,
    title: "Submit your event details",
    desc: "Choose a published package, pick your event date and venue, and set the expected guest count. Total pricing is calculated immediately on the server.",
  },
  {
    step: "02",
    status: "Confirmed",
    actor: "Catering Manager",
    icon: FileCheck2,
    title: "Menu snapshot & confirmation",
    desc: "The catering manager verifies availability and accepts your request. Your exact menu items and fixed per-person price are locked into an immutable snapshot.",
  },
  {
    step: "03",
    status: "Preparation",
    actor: "Kitchen Team",
    icon: ChefHat,
    title: "Culinary sourcing & prep",
    desc: "No upfront deposit needed. Your catering partner prepares ingredients, staffing, and logistics while your dashboard reflects every status milestone live.",
  },
  {
    step: "04",
    status: "In Progress",
    actor: "On-Site Service",
    icon: PartyPopper,
    title: "Seamless event execution",
    desc: "Hospitality teams set up and serve your guests on schedule while you follow progress directly from your booking timeline.",
  },
  {
    step: "05",
    status: "Completed → Paid",
    actor: "Verified SSLCommerz",
    icon: CreditCard,
    title: "Pay securely after completion",
    desc: "Only once service is marked Completed does the full-payment SSLCommerz checkout unlock—protected by server-side validation and duplicate-payment guards.",
  },
];

const STAKEHOLDER_TABS = [
  { id: "customer", label: "Event Hosts" },
  { id: "manager", label: "Catering Managers" },
  { id: "admin", label: "Platform Admins" },
];

const STAKEHOLDER_CONTENT: Record<
  string,
  {
    eyebrow: string;
    title: string;
    desc: string;
    points: string[];
    ctaLabel: string;
    ctaHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    metricLabel: string;
    metricValue: string;
  }
> = {
  customer: {
    eyebrow: "For Event Hosts",
    title: "Plan weddings, corporate summits & gatherings with zero guesswork",
    desc: "Explore verified catering partners, compare transparent per-person packages, and keep every event milestone and receipt inside a single calm dashboard.",
    points: [
      "Server-calculated fixed totals with zero advance deposits",
      "Cancel pending requests cleanly with one click",
      "Live status tracking from Pending through Completed",
      "Full SSLCommerz checkout unlocked strictly after delivery",
    ],
    ctaLabel: "Browse Catering Packages",
    ctaHref: "/packages",
    secondaryLabel: "Ask CaterPro AI",
    secondaryHref: "/assistant",
    metricLabel: "Upfront Deposit",
    metricValue: "0% Due",
  },
  manager: {
    eyebrow: "For Catering Businesses",
    title: "Manage packages, embedded menus, events & verified revenue",
    desc: "Run your catering kitchen like a modern hospitality brand—publish structured multi-course packages, confirm event schedules, and monitor settlements automatically.",
    points: [
      "Embedded menu builder inside every catering package",
      "Clean booking approval queue with fixed-price integrity",
      "Dedicated event pipeline for Confirmed to Completed jobs",
      "Automated revenue analytics and completed-unpaid alerts",
    ],
    ctaLabel: "Become a Partner",
    ctaHref: "/contact",
    secondaryLabel: "Apply from Dashboard",
    secondaryHref: "/dashboard/customer/become-manager",
    metricLabel: "Payment Verification",
    metricValue: "Automated",
  },
  admin: {
    eyebrow: "For Platform Operations",
    title: "Oversee partners, bookings, categories & audit trails cleanly",
    desc: "Keep marketplace quality high with admin-approved manager onboarding, category curation, cross-platform analytics, and immutable security audit logs.",
    points: [
      "Review manager applications with approve/reject reasoning",
      "Manage users, roles, packages, and global event categories",
      "Monitor every booking, payment transaction & gateway status",
      "MongoDB aggregation pipelines powering live platform metrics",
    ],
    ctaLabel: "Explore Platform",
    ctaHref: "/about",
    secondaryLabel: "Open Dashboard",
    secondaryHref: "/dashboard",
    metricLabel: "Access Control",
    metricValue: "RBAC + JWT",
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Pricing transparency",
    traditional: "Negotiated phone quotes & hidden fees",
    caterpro: "Fixed per-person rate calculated on backend",
  },
  {
    feature: "Advance deposits",
    traditional: "30–50% paid blindly before tasting/event",
    caterpro: "0% advance — pay after service completion",
  },
  {
    feature: "Menu preservation",
    traditional: "Verbal promises & lost WhatsApp chats",
    caterpro: "Immutable menu snapshot saved per booking",
  },
  {
    feature: "Event progress tracking",
    traditional: "Constant follow-up calls on event week",
    caterpro: "Live 5-stage status stepper in dashboard",
  },
  {
    feature: "Payment verification",
    traditional: "Manual screenshots & unverified claims",
    caterpro: "Server-verified SSLCommerz transactions",
  },
  {
    feature: "Menu discovery",
    traditional: "Scattered PDFs and social pages",
    caterpro: "Advanced search + grounded AI recommendations",
  },
];

const FAQ_ITEMS: BlurAccordionItem[] = [
  {
    id: "pay-after",
    title: "Do I have to pay anything when I submit a booking request?",
    content:
      "No. CaterPro operates strictly on a Pay After Service Completion model. You only unlock the full online payment option through SSLCommerz after your catering manager completes the event and marks the booking Completed.",
  },
  {
    id: "price-lock",
    title: "Can a catering manager change the price after I book?",
    content:
      "No. Every package uses a fixed per-person BDT rate. When you submit a request, the backend computes your total amount and stores an immutable snapshot of the package name, menu items, and price for complete historical accuracy.",
  },
  {
    id: "cancel-policy",
    title: "When can I cancel a booking request?",
    content:
      "Customers can cancel any booking while its status is still Pending. Once a catering manager confirms availability and preparation starts, the booking transitions through the active event lifecycle and cannot be self-cancelled.",
  },
  {
    id: "ai-grounded",
    title: "How does CaterPro AI choose catering packages to recommend?",
    content:
      "CaterPro Assistant queries live published packages from MongoDB before answering your prompt. It matches your event type, guest count, total budget, and dietary tags strictly against real packages—it never invents prices or unavailable menus.",
  },
  {
    id: "become-manager",
    title: "How can a catering business become a CaterPro partner?",
    content:
      "Every new account starts as a Customer for security. You can submit a short 3-step business application inside your Customer Dashboard under Become a Manager. Platform administrators review each application and notify you of approval or feedback.",
  },
  {
    id: "payment-security",
    title: "How are online payments verified and protected?",
    content:
      "All transactions are routed through SSLCommerz with unique transaction IDs and validated server-side against the gateway API. Partial unique database indexes prevent duplicate successful charges for the same booking.",
  },
];

export function HeroCircularSeal() {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 shadow-xl backdrop-blur-md dark:border-stone-700/80 dark:bg-stone-900/95">
      <CircularText
        text="PAY AFTER SERVICE • VERIFIED • "
        spinDuration={22}
        onHover="slowDown"
        size={104}
        fontSize={10}
        fontWeight={800}
        letterSpacing={1.4}
        color="#b45309"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <BrandIcon animated className="h-11 w-11" />
      </div>
    </div>
  );
}

export function BookingJourneyTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !containerRef.current || !progressRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 72%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReduced]);

  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
          Scroll-Linked Event Lifecycle
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          From First Request to Verified Payment
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Every booking follows a strict, transparent five-stage lifecycle designed
          to protect both event hosts and catering teams.
        </p>
      </div>

      <div ref={containerRef} className="relative mt-14">
        {/* Static track */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-5 top-6 w-px bg-stone-200 md:left-1/2 md:-translate-x-1/2"
        />
        {/* Scroll-scrubbed progress rail */}
        <div
          ref={progressRef}
          aria-hidden="true"
          style={{ transformOrigin: "top" }}
          className="absolute bottom-6 left-5 top-6 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-emerald-600 md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-8 md:space-y-12">
          {JOURNEY_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isLeft = idx % 2 === 0;
            return (
              <div
                key={item.step}
                className="relative grid items-center gap-6 md:grid-cols-2"
              >
                {/* Node dot */}
                <div
                  aria-hidden="true"
                  className="absolute left-5 top-6 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-amber-600 bg-white text-[11px] font-bold text-amber-800 shadow-sm md:left-1/2 md:top-1/2 md:-translate-y-1/2"
                >
                  {item.step}
                </div>

                <motion.div
                  initial={{ opacity: 0, x: prefersReduced ? 0 : isLeft ? -24 : 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={`pl-14 md:pl-0 ${
                    isLeft ? "md:col-start-1 md:pr-12 md:text-right" : "md:col-start-2 md:pl-12"
                  }`}
                >
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
                    <div
                      className={`flex flex-wrap items-center gap-2 ${
                        isLeft ? "md:justify-end" : "justify-start"
                      }`}
                    >
                      <Badge tone={idx === 4 ? "emerald" : "amber"}>
                        {item.status}
                      </Badge>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                        {item.actor}
                      </span>
                    </div>

                    <div
                      className={`mt-3.5 flex items-center gap-3 ${
                        isLeft ? "md:flex-row-reverse" : ""
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-serif text-lg font-bold text-stone-900">
                        {item.title}
                      </h3>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function StakeholderShowcase({ isDark }: { isDark: boolean }) {
  const [activeTab, setActiveTab] = useState("customer");
  const current = STAKEHOLDER_CONTENT[activeTab];

  return (
    <section
      data-gsap-reveal
      className="border-y border-stone-200/80 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            One Connected Platform
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Purpose-Built for Every Role
          </h2>
          <p className="mt-2 max-w-xl text-sm text-stone-600 sm:text-base">
            Switch between roles to see how CaterPro streamlines hospitality from
            discovery through settlement.
          </p>

          <div className="mt-8">
            <PillTabs
              tabs={STAKEHOLDER_TABS}
              value={activeTab}
              onValueChange={setActiveTab}
              label="Platform roles"
              className="border border-stone-200/80 bg-stone-100"
            />
          </div>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotlightCard
                theme={isDark ? "dark" : "light"}
                spotlightColor="#d97706"
                intensity={isDark ? 0.2 : 0.14}
                borderGlow={0.45}
                className="grid gap-8 rounded-3xl border border-stone-200 p-7 sm:p-10 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-8">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    {current.eyebrow}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                    {current.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
                    {current.desc}
                  </p>

                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {current.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-stone-700"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={current.ctaHref}>
                      <Button size="lg">
                        {current.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={current.secondaryHref}>
                      <Button variant="outline" size="lg">
                        {current.secondaryLabel}
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl border border-stone-200/80 bg-stone-50 p-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                      {activeTab === "customer" ? (
                        <Users className="h-6 w-6" />
                      ) : activeTab === "manager" ? (
                        <CalendarCheck className="h-6 w-6" />
                      ) : (
                        <Lock className="h-6 w-6" />
                      )}
                    </div>
                    <p className="mt-4 text-xs font-bold uppercase tracking-widest text-stone-500">
                      {current.metricLabel}
                    </p>
                    <p className="mt-1 font-serif text-3xl font-bold text-stone-900">
                      {current.metricValue}
                    </p>
                    <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      Protected by BetterAuth &amp; JWT
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export function ComparisonCard() {
  return (
    <div
      data-gsap-reveal
      className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs"
    >
      <div className="grid border-b border-stone-200 bg-stone-50 px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-500 sm:grid-cols-12">
        <div className="sm:col-span-4">Workflow Aspect</div>
        <div className="hidden sm:col-span-4 sm:block">Traditional Booking</div>
        <div className="hidden text-amber-800 sm:col-span-4 sm:block">With CaterPro</div>
      </div>

      <div className="divide-y divide-stone-100">
        {COMPARISON_ROWS.map((row, idx) => (
          <motion.div
            key={row.feature}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
            className="grid gap-2 px-6 py-4 text-sm transition hover:bg-stone-50/70 sm:grid-cols-12 sm:items-center sm:gap-4"
          >
            <div className="font-semibold text-stone-900 sm:col-span-4">
              {row.feature}
            </div>
            <div className="flex items-start gap-2 text-stone-500 sm:col-span-4">
              <Minus className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
              <span>{row.traditional}</span>
            </div>
            <div className="flex items-start gap-2 font-medium text-stone-800 sm:col-span-4">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{row.caterpro}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function HomeFaqSection() {
  return (
    <section
      id="faq"
      data-gsap-reveal
      className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
          Clear Answers
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600 sm:text-base">
          Everything you should know about booking, pricing locks, cancellations,
          and post-completion SSLCommerz payments.
        </p>
      </div>

      <div className="mt-10 rounded-3xl border border-stone-200 bg-white p-3 shadow-xs sm:p-5">
        <BlurAccordion
          items={FAQ_ITEMS}
          defaultOpen={["pay-after"]}
          blur={5}
          stiffness={360}
        />
      </div>
    </section>
  );
}
