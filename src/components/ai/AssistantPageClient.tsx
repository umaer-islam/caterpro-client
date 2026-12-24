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
  ArrowUpRight,
  BadgeCheck,
  Calculator,
  Database,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Wand2,
} from "lucide-react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CaterProAssistant } from "@/components/ai/CaterProAssistant";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import { type BlurAccordionItem } from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import Aurora from "@/components/react-bits/Aurora";
import BlurText from "@/components/react-bits/BlurText";
import CircularText from "@/components/react-bits/CircularText";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { CaterProFaq } from "@/components/shared/CaterProFaq";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

const noopSubscribe = () => () => {};

const QUICK_JUMPS = [
  { href: "#concierge", label: "Live Chat" },
  { href: "#how-it-works", label: "How It Grounds" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#templates", label: "Prompt Gallery" },
  { href: "#faq", label: "FAQ" },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    icon: MessageSquareText,
    title: "Understand your event brief",
    desc: "Extracts occasion type, guest range, budget ceiling, and dietary restrictions from either natural conversation or the Brief Builder.",
  },
  {
    step: "02",
    icon: Database,
    title: "Query live MongoDB catalog",
    desc: "Filters strictly across real published catering packages with fixed per-person BDT rates, capacity bounds, and embedded menus.",
  },
  {
    step: "03",
    icon: BadgeCheck,
    title: "Return verified matches",
    desc: "Presents structured comparisons, clickable package cards, and real totals—never inventing unavailable dishes or fake pricing.",
  },
];

const CAPABILITIES = [
  {
    icon: Calculator,
    title: "Budget-to-Guest Matching",
    desc: "Give a total budget and headcount; CaterPro AI calculates per-person targets and surfaces packages that actually fit capacity.",
  },
  {
    icon: UtensilsCrossed,
    title: "Dietary & Course Curation",
    desc: "Filter instantly for halal, vegetarian, seafood, BBQ, or signature courses directly inside live embedded package menus.",
  },
  {
    icon: ShieldCheck,
    title: "Policy & Lifecycle Guidance",
    desc: "Ask how booking confirmation, immutable menu snapshots, cancellation windows, and post-completion SSLCommerz checkout work.",
  },
  {
    icon: Wand2,
    title: "Instant Booking Handoff",
    desc: "Every suggested card links directly to the published package detail page so you can submit your event request in seconds.",
  },
];

const TEMPLATE_TABS = [
  { id: "wedding", label: "Weddings" },
  { id: "corporate", label: "Corporate" },
  { id: "birthday", label: "Birthdays" },
  { id: "policy", label: "Policies" },
];

const PROMPT_TEMPLATES: Record<string, { title: string; prompt: string }[]> = {
  wedding: [
    {
      title: "Grand Heritage Reception",
      prompt:
        "I am planning a wedding reception for 300 guests. Which heritage banquet packages fit halal dining?",
    },
    {
      title: "Intimate Holud Evening",
      prompt:
        "Suggest lively catering packages for a 100-guest Holud evening with vegetarian and street-food options.",
    },
    {
      title: "Compare Wedding Tiers",
      prompt:
        "Compare all published wedding catering packages by price per person and minimum guest count.",
    },
  ],
  corporate: [
    {
      title: "Executive Summit Buffet",
      prompt:
        "Corporate seminar buffet for 80 guests under BDT 1000/person with balanced lunch courses.",
    },
    {
      title: "Boardroom Working Lunch",
      prompt:
        "What compact catering packages work well for a 25-guest executive boardroom lunch?",
    },
    {
      title: "Annual Gala Dinner",
      prompt:
        "Recommend premium dinner packages for a 150-guest company anniversary gala.",
    },
  ],
  birthday: [
    {
      title: "Budget Birthday Feast",
      prompt:
        "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
    },
    {
      title: "Rooftop BBQ Night",
      prompt:
        "Looking for an outdoor BBQ or live grill catering package for 50 guests.",
    },
    {
      title: "Family Reunion Dinner",
      prompt:
        "Recommend warm homestyle family gathering menus for 40 guests with dessert included.",
    },
  ],
  policy: [
    {
      title: "Pay After Completion",
      prompt:
        "How does payment after service completion work on CaterPro?",
    },
    {
      title: "Price Lock Guarantee",
      prompt:
        "Can a catering manager change the package price after I submit a booking request?",
    },
    {
      title: "Becoming a Partner",
      prompt:
        "How can a catering kitchen become an authorized manager on CaterPro?",
    },
  ],
};

const ASSISTANT_FAQ: BlurAccordionItem[] = [
  {
    id: "ai-hallucinate",
    title: "Can CaterPro AI invent packages or make up custom prices?",
    content:
      "No. Every response is grounded in real published MongoDB catering packages fetched on the server before Gemini generates a reply. The assistant only recommends actual packages with their locked per-person BDT rates.",
  },
  {
    id: "ai-book",
    title: "Can I book directly from a recommended package card?",
    content:
      "Yes. Each recommended card links straight to the live package details page where you can inspect the full embedded menu, pick an event date, verify guest capacity, and submit your booking request.",
  },
  {
    id: "ai-brief",
    title: "Do I need to fill out the Event Brief Builder before chatting?",
    content:
      "Not at all—the builder is completely optional. You can type naturally in the chat, click any starter prompt, or use the Event Brief Builder to send structured guest, budget, and dietary filters alongside every message.",
  },
  {
    id: "ai-privacy",
    title: "Do I need to sign in to use CaterPro AI?",
    content:
      "No login is required to explore menus with CaterPro AI. You only need an account when you are ready to submit a booking request, track event milestones, or pay after completion.",
  },
];

export function AssistantPageClient() {
  const router = useRouter();
  const lenis = useLenis();
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";

  const pageRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState("wedding");
  const [externalPrompt, setExternalPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [stats, setStats] = useState<{
    packages: number | null;
    categories: number | null;
  }>({ packages: null, categories: null });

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
    ]).then(([pkgRes, catRes]) => {
      if (!active) return;
      setStats({
        packages:
          pkgRes.status === "fulfilled" ? pkgRes.value.pagination.total : null,
        categories: catRes.status === "fulfilled" ? catRes.value.length : null,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // GSAP ScrollTrigger scrubbed beam & staggered reveals
  useEffect(() => {
    if (prefersReduced || !pageRef.current) return;
    const ctx = gsap.context(() => {
      if (beamRef.current && timelineRef.current) {
        gsap.fromTo(
          beamRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineRef.current,
              start: "top 75%",
              end: "bottom 70%",
              scrub: 0.5,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-ai-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleUseTemplate = (prompt: string) => {
    setExternalPrompt((prev) => ({ id: (prev?.id ?? 0) + 1, text: prompt }));
    const target = document.getElementById("concierge");
    if (lenis && target) {
      lenis.scrollTo(target, { offset: -80, duration: 0.9 });
    } else {
      target?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  return (
    <div ref={pageRef} className="bg-[#faf8f5]">
      {/* Scroll Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* 1. Editorial Hero Header */}
      <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-amber-50/90 via-[#faf8f5] to-stone-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pb-14 lg:pt-16">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl"
            >
              <Badge tone="amber" className="mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                <ShinyText
                  text="Gemini Grounded AI · Zero Invented Pricing"
                  color={isDark ? "#fcd34d" : "#92400e"}
                  shineColor="#fef08a"
                  speed={3.2}
                />
              </Badge>

              <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl lg:text-[3.35rem]">
                Plan Your Menu with{" "}
                <AnnotationText
                  type="underline"
                  color="#d97706"
                  strokeWidth={3.2}
                  delay={0.35}
                >
                  Intelligent
                </AnnotationText>{" "}
                Clarity.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
                Describe your guest count, budget, or dietary wishes. CaterPro
                Assistant queries our live published MongoDB catalog and returns
                exact fixed-price catering matches in seconds.
              </p>

              {/* Quick Section Anchor Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-widest text-stone-400">
                  Jump to
                </span>
                {QUICK_JUMPS.map((jump) => (
                  <a
                    key={jump.href}
                    href={jump.href}
                    className="rounded-full border border-stone-200/90 bg-white/85 px-3 py-1 text-xs font-semibold text-stone-600 transition hover:border-amber-400 hover:text-amber-800"
                  >
                    {jump.label}
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Rotating React Bits CircularText Seal */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="hidden shrink-0 items-center justify-center lg:flex"
            >
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 shadow-lg">
                <CircularText
                  text="LIVE CATALOG • GROUNDED AI • "
                  spinDuration={22}
                  onHover="slowDown"
                  size={116}
                  fontSize={9.5}
                  fontWeight={800}
                  letterSpacing={1.2}
                  color={isDark ? "#fcd34d" : "#b45309"}
                >
                  <BrandIcon animated className="h-12 w-12" />
                </CircularText>
              </div>
            </motion.div>
          </div>

          {/* Live Catalog Telemetry Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 rounded-3xl border border-stone-200/80 bg-white/85 p-5 shadow-xs sm:grid-cols-4">
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                {stats.packages !== null ? (
                  <CountUp to={stats.packages} duration={1} trigger="load" />
                ) : (
                  "Live"
                )}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Indexed Menus
              </p>
            </div>
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                {stats.categories !== null ? (
                  <CountUp to={stats.categories} duration={1} trigger="load" />
                ) : (
                  "Live"
                )}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Event Categories
              </p>
            </div>
            <div className="text-center sm:border-r sm:border-stone-200/70">
              <p className="font-serif text-2xl font-bold text-amber-700 sm:text-3xl">
                100%
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Catalog Grounded
              </p>
            </div>
            <div className="text-center">
              <p className="font-serif text-2xl font-bold text-emerald-700 sm:text-3xl">
                0%
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Advance Required
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive AI Concierge Workspace */}
      <section
        id="concierge"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      >
        <CaterProAssistant externalPrompt={externalPrompt} isDark={isDark} />
      </section>

      {/* 3. Grounding Standard Manifesto */}
      <section
        data-ai-reveal
        className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20"
      >
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-800">
          Trustworthy AI Architecture
        </span>
        <HighlightText
          text="Unlike generic chatbots, CaterPro AI reads live MongoDB package prices and menus first, so every single recommendation is real, bookable, and locked."
          highlights={[
            "live MongoDB package prices",
            "real, bookable, and locked",
          ]}
          color={isDark ? "rgba(217, 119, 6, 0.34)" : "rgba(251, 191, 36, 0.42)"}
          duration={0.65}
          className="mt-4 font-serif text-2xl font-semibold leading-snug tracking-tight text-stone-900 sm:text-3xl"
        />
      </section>

      {/* 4. GSAP Scrubbed 3-Step Grounding Pipeline */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-stone-200/80 bg-white/85 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
              Under the Hood
            </span>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              <BlurText
                text="How Every Recommendation Is Grounded"
                animateBy="words"
                direction="top"
                delay={50}
              />
            </h2>
          </div>

          <div ref={timelineRef} className="relative pl-10 sm:pl-14">
            {/* Track Rail */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-4 top-2 w-0.5 bg-stone-200 sm:left-6"
            />
            <div
              ref={beamRef}
              aria-hidden="true"
              style={{ transformOrigin: "top center" }}
              className="absolute bottom-2 left-4 top-2 w-0.5 bg-gradient-to-b from-amber-500 via-orange-500 to-amber-700 sm:left-6"
            />

            <div className="space-y-6">
              {PIPELINE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    data-ai-reveal
                    className="relative rounded-3xl border border-stone-200/90 bg-[#faf8f5] p-6 shadow-2xs"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[2.15rem] top-6 flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-600 bg-white text-amber-800 shadow-xs sm:-left-[2.8rem] sm:h-9 sm:w-9"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="amber">Step {item.step}</Badge>
                      <h3 className="font-serif text-xl font-bold text-stone-900">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Capabilities Bento Grid (React Bits SpotlightCard) */}
      <section
        id="capabilities"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Built for Event Hosts
          </span>
          <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            What CaterPro AI Can Do
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.title}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <SpotlightCard
                  theme={isDark ? "dark" : "light"}
                  spotlightColor="#d97706"
                  intensity={isDark ? 0.18 : 0.13}
                  borderGlow={0.45}
                  className="flex h-full flex-col rounded-3xl border border-stone-200 p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-bold text-stone-900">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {cap.desc}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 6. Interactive Prompt Gallery (Motion Brew PillTabs) */}
      <section
        id="templates"
        className="scroll-mt-20 border-y border-stone-200/80 bg-white/85 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
                One-Click Starters
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                Try a Ready-Made Prompt
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Click any card to scroll smoothly up and run it in the live concierge.
              </p>
            </div>

            <div className="overflow-x-auto pb-1">
              <PillTabs
                tabs={TEMPLATE_TABS}
                value={activeTab}
                onValueChange={setActiveTab}
                label="Prompt template categories"
                className="border border-stone-200/80 bg-stone-100"
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {(PROMPT_TEMPLATES[activeTab] ?? []).map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  onClick={() => handleUseTemplate(tpl.prompt)}
                  className="group flex h-full cursor-pointer flex-col justify-between rounded-3xl border border-stone-200 bg-[#faf8f5] p-6 text-left transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-bold text-stone-900">
                        {tpl.title}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition group-hover:border-amber-500 group-hover:bg-amber-600 group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      &ldquo;{tpl.prompt}&rdquo;
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-amber-800">
                    Run in Concierge
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <CaterProFaq
        id="faq"
        eyebrow="Assistant FAQ"
        title="Questions About CaterPro AI"
        subtitle="Clear details on catalog grounding, live package cards, and privacy."
        items={ASSISTANT_FAQ}
      />

      {/* 8. Closing Catalog CTA (React Bits Aurora) */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[2rem] bg-stone-950 p-8 text-white shadow-xl sm:p-12 lg:flex-row lg:items-center"
        >
          {!prefersReduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-45"
            >
              <Aurora
                colorStops={["#b45309", "#f59e0b", "#78350f"]}
                amplitude={0.8}
                blend={0.65}
                speed={0.4}
                dpr={1}
                layers={2}
                mouseInteraction={false}
              />
            </div>
          )}

          <div className="relative z-10 max-w-xl">
            <Badge
              tone="amber"
              className="mb-3 border border-amber-400/30 bg-amber-500/20 text-amber-200"
            >
              <UtensilsCrossed className="h-3 w-3" />
              Prefer Browsing Manually?
            </Badge>
            <h2 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">
              Explore Every Published Menu Side by Side
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">
              Filter by category, BDT price range, and sort directly against our
              live backend catalog.
            </p>
          </div>

          <div className="relative z-10 flex shrink-0 flex-wrap gap-3">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.2}
              onClick={() => router.push("/packages")}
              className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500"
            >
              Browse All Packages
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <Link href="/contact">
              <Button
                variant="secondary"
                size="lg"
                className="border border-stone-600/80 !bg-stone-900/80 text-white hover:!bg-stone-800"
              >
                Contact Concierge
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
