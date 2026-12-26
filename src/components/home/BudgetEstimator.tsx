"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  Calculator,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import ClickSpark from "@/components/react-bits/ClickSpark";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { StyledSelect } from "@/components/ui/select";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

const emptySubscribe = () => () => {};

function AnimatedCurrency({ value }: { value: number }) {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(value);
  const spring = useSpring(motionVal, {
    stiffness: 180,
    damping: 26,
    mass: 0.7,
  });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      return undefined;
    }
    motionVal.set(value);
    const unsub = spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [value, prefersReduced, motionVal, spring]);

  return <span className="tabular-nums">{formatBDT(prefersReduced ? value : display)}</span>;
}

export function BudgetEstimator({
  packages,
  loading,
}: {
  packages: CateringPackage[];
  loading: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted && resolvedTheme === "dark";

  const [selectedId, setSelectedId] = useState<string>("");
  const [rawGuests, setRawGuests] = useState<string>("");

  const activePackage = useMemo(() => {
    if (packages.length === 0) return null;
    return packages.find((p) => p._id === selectedId) ?? packages[0];
  }, [packages, selectedId]);

  const effectiveGuests = useMemo(() => {
    if (!activePackage) return 0;
    const parsed = Number(rawGuests);
    if (rawGuests && Number.isFinite(parsed) && parsed > 0) {
      return Math.floor(parsed);
    }
    return Math.max(activePackage.minGuests, 1);
  }, [activePackage, rawGuests]);

  const estimatedTotal = activePackage
    ? activePackage.pricePerPerson * effectiveGuests
    : 0;

  const belowMin = activePackage ? effectiveGuests < activePackage.minGuests : false;
  const aboveMax = activePackage
    ? Boolean(activePackage.maxGuests && effectiveGuests > activePackage.maxGuests)
    : false;

  const sliderMin = activePackage
    ? Math.max(10, Math.floor(activePackage.minGuests * 0.5))
    : 10;
  const sliderMax = activePackage
    ? Math.max(activePackage.maxGuests || 500, activePackage.minGuests + 200)
    : 500;
  const sliderClamped = Math.min(Math.max(effectiveGuests, sliderMin), sliderMax);
  const sliderPercent =
    sliderMax > sliderMin
      ? ((sliderClamped - sliderMin) / (sliderMax - sliderMin)) * 100
      : 0;

  const quickGuestPresets = useMemo(() => {
    if (!activePackage) return [];
    const min = Math.max(1, activePackage.minGuests);
    const max = activePackage.maxGuests || Math.max(min + 300, 500);
    const candidates = [min, 75, 100, 150, 200, 300, 400, 500, max];
    const unique = Array.from(
      new Set(candidates.filter((n) => n >= min && n <= max))
    ).sort((a, b) => a - b);
    if (unique.length <= 4) return unique;
    const step = (unique.length - 1) / 3;
    return Array.from(
      new Set([0, 1, 2, 3].map((i) => unique[Math.round(i * step)]))
    );
  }, [activePackage]);

  // GSAP ScrollTrigger staggered entrance
  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      const els = sectionRef.current?.querySelectorAll<HTMLElement>(
        "[data-estimator-reveal]"
      );
      if (!els?.length) return;
      gsap.fromTo(
        els,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  const adjustGuests = (delta: number) => {
    const next = Math.max(1, Math.min(sliderMax, effectiveGuests + delta));
    setRawGuests(String(next));
  };

  return (
    <section
      ref={sectionRef}
      id="budget-estimator"
      className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Top Section Header */}
      <div
        data-estimator-reveal
        className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-white/85 px-3.5 py-1 text-xs font-semibold text-amber-900 shadow-2xs backdrop-blur-xs dark:border-amber-500/30 dark:bg-[#1c1917]/90 dark:text-amber-300">
          <Calculator className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <ShinyText
            text="Live Rate Calculator"
            speed={3.4}
            color={isDark ? "#fcd34d" : "#92400e"}
            shineColor={isDark ? "#ffffff" : "#f59e0b"}
          />
        </span>

        <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-stone-900 sm:text-4xl lg:text-[2.75rem] dark:text-[#f5f0e8]">
          Estimate your event in seconds.
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base dark:text-stone-300/85">
          <HighlightText
            text="Calculated straight from live published menus using the exact backend formula: price per person × guest count."
            highlights={["price per person × guest count"]}
            color={isDark ? "rgba(245, 158, 11, 0.28)" : "rgba(253, 230, 138, 0.9)"}
          />
        </p>
      </div>

      {/* Main Split Workspace */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
        {/* Left: Clean Interactive Controls */}
        <div
          data-estimator-reveal
          className="flex flex-col justify-between rounded-[28px] border border-stone-200/85 bg-white p-6 shadow-[0_18px_52px_-32px_rgba(28,25,23,0.18)] sm:p-8 lg:col-span-7 dark:border-[#2a241f] dark:bg-[#1c1917] dark:shadow-[0_20px_54px_-32px_rgba(0,0,0,0.75)]"
        >
          {loading ? (
            <div className="space-y-5">
              <div className="cp-skeleton h-5 w-36 rounded-lg" />
              <div className="cp-skeleton h-12 w-full rounded-xl" />
              <div className="cp-skeleton h-20 w-full rounded-2xl" />
              <div className="cp-skeleton h-14 w-full rounded-xl" />
            </div>
          ) : activePackage ? (
            <div className="space-y-7">
              {/* Step 1: Package Selector + Live Mini Preview */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="estimator-package"
                    className="text-[13px] font-semibold text-stone-800 dark:text-stone-100"
                  >
                    1. Choose a live package
                  </label>
                  <span className="font-mono text-[11px] text-stone-400 tabular-nums dark:text-stone-500">
                    {packages.length} published
                  </span>
                </div>

                <StyledSelect
                  id="estimator-package"
                  value={activePackage._id}
                  onValueChange={(val) => {
                    setSelectedId(val);
                    setRawGuests("");
                  }}
                  placeholder="Choose a package"
                  className="h-12 rounded-xl border-stone-200/90 bg-stone-50/70 text-sm font-medium dark:border-[#342c24] dark:bg-[#12100e]"
                  options={packages.map((pkg) => ({
                    value: pkg._id,
                    label: `${pkg.title} — ${formatBDT(pkg.pricePerPerson)}/guest`,
                  }))}
                />

                {/* Smooth Animated Selected Menu Strip */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activePackage._id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3 flex items-center gap-3.5 rounded-2xl border border-stone-100 bg-stone-50/80 p-2.5 dark:border-[#2a241f] dark:bg-[#14110f]"
                  >
                    <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-amber-50 dark:bg-[#1f1a16]">
                      {activePackage.coverImage ? (
                        <img
                          src={activePackage.coverImage}
                          alt={activePackage.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-amber-700 dark:text-amber-400">
                          <UtensilsCrossed className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-stone-900 dark:text-[#f5f0e8]">
                        {activePackage.title}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-stone-500 dark:text-stone-400">
                        <span>{activePackage.categoryName || "Catering"}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activePackage.menuItems.length} courses</span>
                        {activePackage.ratingCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 font-semibold text-stone-700 dark:text-stone-200">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {activePackage.ratingAverage.toFixed(1)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Step 2: Guest Count Stepper + Gradient Slider + Quick Presets */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="estimator-guests"
                    className="text-[13px] font-semibold text-stone-800 dark:text-stone-100"
                  >
                    2. Set guest count
                  </label>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-stone-500 tabular-nums dark:text-stone-400">
                    <Users className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    {activePackage.minGuests}–{activePackage.maxGuests || "Flexible"} allowed
                  </span>
                </div>

                {/* Big Tactile Readout + Stepper */}
                <div className="flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-[#2a241f] dark:bg-[#14110f]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                        Guests attending
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <input
                          id="estimator-guests"
                          type="number"
                          min={1}
                          max={sliderMax}
                          value={rawGuests || String(effectiveGuests)}
                          onChange={(e) => setRawGuests(e.target.value)}
                          className="w-24 bg-transparent text-3xl font-extrabold tracking-tight text-stone-900 tabular-nums focus:outline-none dark:text-[#f5f0e8]"
                        />
                        <span className="text-xs font-medium text-stone-400 dark:text-stone-500">
                          people
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <motion.button
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                        onClick={() => adjustGuests(-10)}
                        aria-label="Decrease guests by 10"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition hover:border-amber-400 hover:text-amber-800 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-200 dark:hover:border-amber-500/60"
                      >
                        <Minus className="h-4 w-4" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                        onClick={() => adjustGuests(10)}
                        aria-label="Increase guests by 10"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition hover:border-amber-400 hover:text-amber-800 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-200 dark:hover:border-amber-500/60"
                      >
                        <Plus className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>

                  {/* Gradient-Filled Interactive Range Slider */}
                  <div className="relative pt-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/90 dark:bg-[#2a241f]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 transition-[width] duration-75"
                        style={{ width: `${sliderPercent}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min={sliderMin}
                      max={sliderMax}
                      step={5}
                      value={sliderClamped}
                      onChange={(e) => setRawGuests(e.target.value)}
                      aria-label="Guest count slider"
                      className="absolute inset-0 h-4 w-full -translate-y-0.5 cursor-pointer opacity-0"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-amber-700 bg-white shadow-md transition-[left] duration-75 dark:border-amber-400 dark:bg-[#1c1917]"
                      style={{ left: `${sliderPercent}%` }}
                    />
                    <div className="mt-2 flex justify-between font-mono text-[10.5px] text-stone-400 tabular-nums dark:text-stone-500">
                      <span>{sliderMin}</span>
                      <span>{sliderMax}</span>
                    </div>
                  </div>

                  {/* Quick Guest Presets */}
                  {quickGuestPresets.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-medium text-stone-400 dark:text-stone-500">
                        Quick:
                      </span>
                      {quickGuestPresets.map((preset) => {
                        const isActive = effectiveGuests === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setRawGuests(String(preset))}
                            className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums transition ${
                              isActive
                                ? "border-amber-700 bg-amber-700 text-white dark:border-amber-500 dark:bg-amber-600"
                                : "border-stone-200 bg-white text-stone-600 hover:border-amber-400 hover:text-amber-900 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-300 dark:hover:border-amber-500/60"
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {(belowMin || aboveMax) && (
                  <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-400">
                    {belowMin
                      ? `Minimum required guests for this package is ${activePackage.minGuests}.`
                      : `Maximum capacity for this package is ${activePackage.maxGuests} guests.`}
                  </p>
                )}
              </div>

              {/* Subtle AI Concierge Prompt */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-5 dark:border-[#2a241f]">
                <div className="flex items-center gap-2.5">
                  <BrandIcon animated className="h-8 w-8 shrink-0" />
                  <p className="text-xs text-stone-600 dark:text-stone-400">
                    Want menu ideas matched to{" "}
                    <span className="font-semibold text-stone-900 dark:text-stone-200">
                      {formatBDT(estimatedTotal)}
                    </span>
                    ?
                  </p>
                </div>
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 transition hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask CaterPro AI
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-stone-900 dark:text-[#f5f0e8]">
                Estimator Activates With Live Menus
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-stone-600 dark:text-stone-400">
                Once catering partners publish packages, you can calculate exact
                server-matched totals right here.
              </p>
            </div>
          )}
        </div>

        {/* Right: Pointer-Lit Live Event Quote Summary Card */}
        <div data-estimator-reveal className="lg:col-span-5">
          <SpotlightCard
            theme="dark"
            spotlightColor="rgba(245, 158, 11, 0.28)"
            borderGlow={0.45}
            className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-amber-500/20 bg-gradient-to-br from-[#1f160e] via-[#14100d] to-[#0c0a08] p-6 text-[#f5f0e8] shadow-[0_28px_72px_-32px_rgba(28,25,23,0.5)] sm:p-8"
          >
            {/* Ambient glow orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/18 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-orange-600/12 blur-3xl"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">
                  Live Estimate
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  0% Due Today
                </span>
              </div>

              {/* Rolling Total Readout */}
              <div className="mt-7">
                <p className="text-4xl font-extrabold leading-none tracking-[-0.035em] text-[#fffaf2] sm:text-5xl">
                  <AnimatedCurrency value={estimatedTotal} />
                </p>
                <p className="mt-2 font-mono text-xs text-[#d6cfc4]/65">
                  {activePackage
                    ? `${formatBDT(activePackage.pricePerPerson)} × ${effectiveGuests} guests`
                    : "Select a published package"}
                </p>
              </div>

              {/* Crisp Breakdown Lines */}
              <div className="mt-7 space-y-3 border-t border-white/10 pt-5 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#d6cfc4]/70">Per-person rate</span>
                  <span className="font-semibold text-[#f5f0e8] tabular-nums">
                    {activePackage ? formatBDT(activePackage.pricePerPerson) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#d6cfc4]/70">Advance required</span>
                  <span className="font-semibold text-emerald-400 tabular-nums">
                    BDT 0
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#d6cfc4]/70">Payment timing</span>
                  <span className="font-semibold text-[#f5f0e8]">
                    After event completes
                  </span>
                </div>
              </div>

              {/* Quiet Trust Guarantees */}
              <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-xs text-[#d6cfc4]/75">
                {[
                  "Immutable menu & price locked on booking",
                  "Verified SSLCommerz checkout after delivery",
                  "Cancel any Pending request free from dashboard",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Pills — Matching Full-Pill Shapes & High Contrast */}
            <div className="relative z-10 mt-8 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              {activePackage ? (
                <Link
                  href={`/packages/${activePackage.slug || activePackage._id}`}
                  className="w-full"
                >
                  <ClickSpark
                    sparkColor="#fbbf24"
                    sparkCount={10}
                    sparkRadius={24}
                    duration={420}
                    className="w-full"
                  >
                    <MagneticButton
                      variant="solid"
                      className="inline-flex h-12 w-full items-center justify-center whitespace-nowrap rounded-full bg-amber-600 px-6 text-sm font-semibold text-white shadow-lg shadow-amber-950/40 transition hover:bg-amber-500"
                    >
                      Book This Package
                      <ArrowRight className="ml-1.5 inline h-4 w-4" />
                    </MagneticButton>
                  </ClickSpark>
                </Link>
              ) : null}

              <Link
                href="/packages"
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-[#f5f0e8] backdrop-blur-sm transition hover:border-white/35 hover:bg-white/15"
              >
                Compare All Menus
              </Link>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
