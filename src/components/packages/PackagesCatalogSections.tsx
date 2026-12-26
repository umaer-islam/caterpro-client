"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChefHat,
  CreditCard,
  FileCheck2,
  GitCompareArrows,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { CompareWithAiPanel } from "@/components/packages/CompareWithAiPanel";
import { type BlurAccordionItem } from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { CaterProFaq } from "@/components/shared/CaterProFaq";
import Aurora from "@/components/react-bits/Aurora";
import GlareHover from "@/components/react-bits/GlareHover";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";

const PRICING_GUARANTEES = [
  {
    icon: Lock,
    title: "Fixed Per-Person Pricing",
    desc: "Every displayed rate is set by the catering kitchen and multiplied by your guest count exclusively on the backend—no hidden surcharges.",
  },
  {
    icon: FileCheck2,
    title: "Immutable Menu Snapshot",
    desc: "Once you submit a booking request, the exact package title, price per person, and included courses are permanently preserved on your record.",
  },
  {
    icon: ShieldCheck,
    title: "Pay After Completion",
    desc: "Submit your booking with 0% advance deposit. Full payment via verified SSLCommerz unlocks strictly after service delivery is marked Completed.",
  },
];

const CATALOG_FAQ: BlurAccordionItem[] = [
  {
    id: "min-guests",
    title: "How do minimum and maximum guest limits work?",
    content:
      "Each catering package defines the minimum guest count required by the kitchen (and an optional maximum capacity). When you submit a booking request on the package details page, the backend validates your guest count automatically.",
  },
  {
    id: "compare",
    title: "Can I compare packages side-by-side before booking?",
    content:
      "Yes! Use the Compare button on up to 3 package cards to inspect their fixed per-person rate, guest limits, verified rating, category, and included menu courses in one side-by-side drawer.",
  },
  {
    id: "filters",
    title: "Are search, price filtering, and sorting performed on the server?",
    content:
      "Yes. Every search keyword, category filter, minimum/maximum price range, sort order, and page number is sent directly to the MongoDB backend API and reflected in the URL so you can share or bookmark filtered searches.",
  },
  {
    id: "custom-notes",
    title: "Can I add dietary notes or venue instructions to a package booking?",
    content:
      "Absolutely. On the package details page you can specify your event date, venue address, guest count, and any special instructions or dietary requests for the catering manager to review before confirming.",
  },
  {
    id: "payment",
    title: "When do I pay for a selected catering package?",
    content:
      "Nothing is charged upfront. After the catering manager confirms your request, prepares your event, and marks the service Completed, you can complete the full single payment securely through SSLCommerz.",
  },
];

export function CatalogListRow({
  pkg,
  selected,
  compareDisabled,
  onToggleCompare,
}: {
  pkg: CateringPackage;
  selected: boolean;
  compareDisabled: boolean;
  onToggleCompare: (pkg: CateringPackage) => void;
}) {
  return (
    <article className="group flex w-full min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition duration-300 hover:border-amber-300 hover:shadow-md dark:border-[#2e2721] dark:bg-[#171411] dark:hover:border-amber-500/40 md:grid md:h-[232px] md:grid-cols-12">
      {/* Mobile Compact Horizontal Thumbnail */}
      <Link
        href={`/packages/${pkg.slug || pkg._id}`}
        className="relative m-2.5 mr-0 h-[96px] w-[92px] shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:m-3 sm:mr-0 sm:h-[108px] sm:w-[112px] dark:bg-[#1f1a16] md:hidden"
      >
        {pkg.coverImage ? (
          <img
            src={pkg.coverImage}
            alt={pkg.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-amber-50/70 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
        )}
        {pkg.ratingCount > 0 && (
          <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-stone-950/75 px-1.5 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-xs">
            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
            {pkg.ratingAverage.toFixed(1)}
          </span>
        )}
      </Link>

      {/* Mobile Compact Horizontal Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-3 md:hidden">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="min-w-0 truncate rounded-full bg-amber-100/90 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
              {pkg.categoryName || "Catering"}
            </span>
            <button
              type="button"
              disabled={!selected && compareDisabled}
              onClick={() => onToggleCompare(pkg)}
              aria-label={selected ? "Remove from compare" : "Add to compare"}
              className={`inline-flex h-[26px] shrink-0 items-center justify-center gap-1 rounded-full border px-2 text-[10px] font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                selected
                  ? "border-amber-600 bg-amber-700 text-white dark:bg-amber-600"
                  : "border-stone-200 bg-stone-50 text-stone-600 hover:border-amber-400 dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-300"
              }`}
            >
              {selected ? (
                <Check className="h-3 w-3" />
              ) : (
                <GitCompareArrows className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">{selected ? "Added" : "Compare"}</span>
            </button>
          </div>

          <Link href={`/packages/${pkg.slug || pkg._id}`} className="block min-w-0">
            <h3 className="mt-1.5 truncate text-[14.5px] font-bold leading-snug text-stone-900 transition group-hover:text-amber-800 sm:text-[15px] dark:text-[#f5f0e8] dark:group-hover:text-amber-400">
              {pkg.title}
            </h3>
          </Link>

          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-[11px] text-stone-500 dark:text-stone-400">
            <span className="inline-flex shrink-0 items-center gap-0.5 tabular-nums">
              <Users className="h-3 w-3 shrink-0 text-amber-700 dark:text-amber-400" />
              {pkg.minGuests}
              {pkg.maxGuests ? `–${pkg.maxGuests}` : "+"}
            </span>
            {pkg.menuItems.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{pkg.menuItems.length} courses</span>
              </>
            )}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[13.5px] font-extrabold leading-none text-amber-800 tabular-nums sm:text-sm dark:text-amber-400">
            {formatBDT(pkg.pricePerPerson)}
            <span className="ml-0.5 text-[10px] font-medium text-stone-500 dark:text-stone-400">
              /guest
            </span>
          </p>
          <Link
            href={`/packages/${pkg.slug || pkg._id}`}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-amber-700 px-2.5 text-[11px] font-semibold text-white transition hover:bg-amber-800 sm:px-3 dark:bg-amber-600 dark:hover:bg-amber-500"
          >
            View
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Desktop Editorial Horizontal Thumbnail */}
      <Link
        href={`/packages/${pkg.slug || pkg._id}`}
        className="relative hidden overflow-hidden bg-stone-100 dark:bg-[#1f1a16] md:col-span-4 md:block md:h-full"
      >
        <div className="absolute inset-0">
          <GlareHover
            width="100%"
            height="100%"
            borderRadius="0px"
            glareColor="#fef3c7"
            glareOpacity={0.35}
            glareSize={35}
            transitionDuration={650}
            className="h-full w-full"
          >
            {pkg.coverImage ? (
              <img
                src={pkg.coverImage}
                alt={pkg.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-amber-50/70 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                <UtensilsCrossed className="h-8 w-8" />
                <span className="mt-1.5 text-xs font-semibold">No image uploaded</span>
              </div>
            )}
          </GlareHover>
        </div>
      </Link>

      {/* Desktop Editorial Content */}
      <div className="hidden min-w-0 flex-col justify-between md:col-span-8 md:flex md:h-full md:px-6 md:py-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber">{pkg.categoryName || "Catering"}</Badge>
              {pkg.ratingCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700 dark:bg-[#241f1b] dark:text-stone-200">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {pkg.ratingAverage.toFixed(1)} ({pkg.ratingCount})
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700 dark:bg-[#241f1b] dark:text-stone-200">
                <Users className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
                Min {pkg.minGuests}
                {pkg.maxGuests ? `–${pkg.maxGuests}` : "+"} guests
              </span>
            </div>

            <button
              type="button"
              disabled={!selected && compareDisabled}
              onClick={() => onToggleCompare(pkg)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                selected
                  ? "border-amber-600 bg-amber-700 text-white"
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900 dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-300"
              }`}
            >
              {selected ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <GitCompareArrows className="h-3.5 w-3.5" />
              )}
              {selected ? "Comparing" : "Compare"}
            </button>
          </div>

          <Link href={`/packages/${pkg.slug || pkg._id}`}>
            <h3 className="mt-2 truncate font-serif text-xl font-bold text-stone-900 transition group-hover:text-amber-800 dark:text-[#f5f0e8] dark:group-hover:text-amber-400">
              {pkg.title}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-snug text-stone-600 dark:text-stone-400">
            {pkg.description}
          </p>

          {pkg.menuItems.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {pkg.menuItems.slice(0, 3).map((item, idx) => (
                <span
                  key={item._id || idx}
                  className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2 py-0.5 text-xs text-stone-700 dark:bg-[#241f1b] dark:text-stone-300"
                >
                  <UtensilsCrossed className="h-3 w-3 text-amber-700 dark:text-amber-400" />
                  {item.name}
                </span>
              ))}
              {pkg.menuItems.length > 3 && (
                <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-500 dark:bg-[#241f1b] dark:text-stone-400">
                  +{pkg.menuItems.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-2.5 dark:border-[#2a241f]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Fixed Price / Person
            </span>
            <p className="text-xl font-extrabold text-amber-800 dark:text-amber-400">
              {formatBDT(pkg.pricePerPerson)}
            </p>
          </div>

          <Link href={`/packages/${pkg.slug || pkg._id}`}>
            <Button size="md">
              View Full Menu
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function CatalogCompareBar({
  selected,
  open,
  onOpen,
  onClose,
  onRemove,
  onClear,
}: {
  selected: CateringPackage[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [focusAi, setFocusAi] = useState(false);

  const handleOpenCompare = (openAi = false) => {
    setFocusAi(openAi);
    onOpen();
  };

  return (
    <>
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="fixed inset-x-0 bottom-5 z-40 mx-auto w-[calc(100%-2rem)] max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-stone-950/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md sm:px-5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <GitCompareArrows className="h-4 w-4" />
                  Compare ({selected.length}/3)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.map((pkg) => (
                    <span
                      key={pkg._id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-stone-100"
                    >
                      <span className="max-w-28 truncate">{pkg.title}</span>
                      <button
                        type="button"
                        onClick={() => onRemove(pkg._id)}
                        aria-label={`Remove ${pkg.title} from comparison`}
                        className="text-stone-300 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClear}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={selected.length < 2}
                  onClick={() => handleOpenCompare(true)}
                  className="border-amber-400/40 bg-amber-500/15 text-amber-200 hover:border-amber-400 hover:bg-amber-500/25 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask AI
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleOpenCompare(false)}
                  disabled={selected.length < 2}
                >
                  Compare Side-by-Side
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={open}
        onClose={() => {
          setFocusAi(false);
          onClose();
        }}
        title="Side-by-Side Package Comparison"
        description="Compare live published pricing, guest capacity, ratings, and ask CaterPro AI for a tailored verdict."
        maxWidth="max-w-4xl"
      >
        <div className="overflow-x-auto">
          <div
            className="grid min-w-[600px] gap-4"
            style={{
              gridTemplateColumns: `repeat(${Math.max(selected.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {selected.map((pkg) => (
              <div
                key={pkg._id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-[#faf8f5] p-4 dark:border-[#2a241f] dark:bg-[#12100e]"
              >
                {pkg.coverImage ? (
                  <img
                    src={pkg.coverImage}
                    alt={pkg.title}
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <UtensilsCrossed className="h-7 w-7" />
                  </div>
                )}

                <Badge tone="amber" className="mt-3 w-fit">
                  {pkg.categoryName || "Catering"}
                </Badge>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-stone-900 dark:text-[#f5f0e8]">
                  {pkg.title}
                </h4>

                <div className="mt-3 space-y-2 border-t border-stone-200/80 pt-3 text-xs dark:border-[#2a241f]">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Price / Person</span>
                    <span className="text-sm font-extrabold text-amber-800 tabular-nums dark:text-amber-400">
                      {formatBDT(pkg.pricePerPerson)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Guest Capacity</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {pkg.minGuests}–{pkg.maxGuests || "Flexible"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Rating</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-stone-800 dark:text-stone-200">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {pkg.ratingCount > 0
                        ? `${pkg.ratingAverage.toFixed(1)} (${pkg.ratingCount})`
                        : "New"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Menu Courses</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {pkg.menuItems.length} items
                    </span>
                  </div>
                </div>

                {pkg.menuItems.length > 0 && (
                  <div className="mt-3 border-t border-stone-200/80 pt-3 dark:border-[#2a241f]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Sample Menu
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-stone-700 dark:text-stone-300">
                      {pkg.menuItems.slice(0, 5).map((item, idx) => (
                        <li key={item._id || idx} className="flex items-center gap-1.5">
                          <Check className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="truncate">{item.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-auto pt-4">
                  <Link href={`/packages/${pkg.slug || pkg._id}`} onClick={onClose}>
                    <Button className="w-full" size="sm">
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive AI Comparison Assistant */}
        {selected.length >= 2 && (
          <CompareWithAiPanel
            key={selected.map((p) => p._id).join("|")}
            packages={selected}
            autoFocus={focusAi}
          />
        )}
      </Modal>
    </>
  );
}

export function CatalogInsightsSection({
  packages,
  isDark,
  onApplyRange,
}: {
  packages: CateringPackage[];
  isDark: boolean;
  onApplyRange: (min: string, max: string) => void;
}) {
  const stats =
    packages.length > 0
      ? (() => {
          const prices = packages.map((p) => p.pricePerPerson).sort((a, b) => a - b);
          const min = prices[0];
          const max = prices[prices.length - 1];
          const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
          const midLow = Math.round(min + (max - min) * 0.35);
          const midHigh = Math.round(min + (max - min) * 0.7);
          return { min, max, avg, midLow, midHigh };
        })()
      : null;

  return (
    <section
      data-gsap-reveal
      className="border-y border-stone-200/80 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {stats && stats.max > stats.min && (
          <div className="mb-16 rounded-3xl border border-stone-200 bg-[#faf8f5] p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
                  Live Price Snapshot
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                  Filter Quickly by Real Menu Rates
                </h2>
                <p className="mt-1.5 text-sm text-stone-600">
                  Calculated directly from the current live result set ({formatBDT(stats.min)}–{formatBDT(stats.max)} per person, avg {formatBDT(stats.avg)}).
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onApplyRange(String(stats.min), String(stats.midLow))}
                >
                  Value · ≤ {formatBDT(stats.midLow)}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onApplyRange(String(stats.midLow), String(stats.midHigh))}
                >
                  Classic · {formatBDT(stats.midLow)}–{formatBDT(stats.midHigh)}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onApplyRange(String(stats.midHigh), String(stats.max))}
                >
                  Signature · ≥ {formatBDT(stats.midHigh)}
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            Built-In Protection
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            How CaterPro Protects Every Booking
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PRICING_GUARANTEES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <SpotlightCard
                  theme={isDark ? "dark" : "light"}
                  spotlightColor="#d97706"
                  intensity={isDark ? 0.2 : 0.14}
                  borderGlow={0.45}
                  className="h-full rounded-3xl border border-stone-200 p-6 sm:p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CatalogAiBanner({ isDark }: { isDark: boolean }) {
  const router = useRouter();
  return (
    <section data-gsap-reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid items-center gap-8 rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-3">
          <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-amber-50/80 border border-amber-200/60">
            <BrandIcon animated className="h-22 w-22" />
          </div>
        </div>
        <div className="lg:col-span-6 text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
            <Sparkles className="h-3.5 w-3.5" />
            Grounded Gemini Assistant
          </span>
          <HighlightText
            text="Not sure which package matches your guest count and budget? Ask CaterPro AI for real published menu picks."
            highlights={["guest count and budget", "real published menu picks"]}
            color={isDark ? "rgba(217, 119, 6, 0.34)" : "rgba(251, 191, 36, 0.42)"}
            className="mt-2 font-serif text-2xl font-bold leading-snug text-stone-900"
          />
          <p className="mt-2 text-sm text-stone-600">
            Every AI recommendation queries live MongoDB packages and never invents pricing.
          </p>
        </div>
        <div className="flex justify-center lg:col-span-3 lg:justify-end">
          <MagneticButton
            variant="solid"
            size="lg"
            strength={0.2}
            onClick={() => router.push("/assistant")}
            className="rounded-xl bg-amber-700 px-6 text-white hover:bg-amber-800 shadow-sm"
          >
            Ask CaterPro AI
            <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

export function CatalogFaqSection() {
  return (
    <CaterProFaq
      eyebrow="Catalog Questions"
      title="Frequently Asked Questions"
      subtitle="Answers on guest limits, side-by-side comparison, server filtering, and payment timing."
      items={CATALOG_FAQ}
      defaultOpen={["min-guests"]}
    />
  );
}

export function CatalogPartnerCta() {
  const router = useRouter();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45 }}
        className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[2rem] bg-stone-950 p-8 text-white shadow-xl sm:p-12 lg:flex-row lg:items-center"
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
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-600/20 px-3 py-1 text-xs font-semibold text-amber-200">
            <ChefHat className="h-3.5 w-3.5" />
            Own a Catering Business?
          </div>
          <h2 className="mt-3 font-serif text-3xl font-bold">
            List Your Menus in the CaterPro Catalog
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-200 sm:text-base">
            Publish fixed-price packages with embedded menus, accept confirmed event
            bookings, and track verified SSLCommerz settlements automatically.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
          <MagneticButton
            variant="solid"
            size="lg"
            strength={0.2}
            onClick={() => router.push("/contact")}
            className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500"
          >
            Become a Partner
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
  );
}
