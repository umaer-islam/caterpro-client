"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiMarkdownMessage } from "@/components/ai/AiMarkdownMessage";
import { AiThinkingStatus } from "@/components/ai/AiThinkingStatus";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";

interface QuickPrompt {
  id: string;
  label: string;
  question: string;
}

const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: "value",
    label: "Best value overall?",
    question:
      "Compare these selected packages strictly by value for money, price per person, course count, and rating. Recommend which one is the best overall value and why.",
  },
  {
    id: "menus",
    label: "Compare menus & courses",
    question:
      "Compare the included dishes and course highlights across these selected packages in a crisp side-by-side summary.",
  },
  {
    id: "occasion",
    label: "Which suits formal events?",
    question:
      "Tell me which of these selected packages is best suited for a wedding or formal corporate banquet, and which is better for casual gatherings.",
  },
  {
    id: "budget",
    label: "Total cost breakdown",
    question:
      "Calculate and compare the exact total cost (pricePerPerson × guestCount) for each of these selected packages, plus note their min/max guest capacity.",
  },
];

export function CompareWithAiPanel({
  packages,
  autoFocus = false,
}: {
  packages: CateringPackage[];
  autoFocus?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const defaultGuests = useMemo(() => {
    if (packages.length === 0) return 100;
    return Math.max(...packages.map((p) => p.minGuests || 50));
  }, [packages]);

  const [guestsInput, setGuestsInput] = useState(String(defaultGuests));
  const [question, setQuestion] = useState("");
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [lastAsked, setLastAsked] = useState<string | null>(null);
  const [reply, setReply] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!autoFocus) return;
    const t = window.setTimeout(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      inputRef.current?.focus({ preventScroll: true });
    }, 180);
    return () => window.clearTimeout(t);
  }, [autoFocus]);

  const runComparison = async (userQuestion: string, label?: string) => {
    const trimmed = userQuestion.trim();
    if (!trimmed || loading || packages.length === 0) return;

    const parsedGuests = Number(guestsInput);
    const guestCount =
      Number.isFinite(parsedGuests) && parsedGuests >= 1
        ? Math.floor(parsedGuests)
        : undefined;

    const summaryLines = packages.map((p, idx) => {
      const rating =
        p.ratingCount > 0
          ? `${p.ratingAverage.toFixed(1)}/5 (${p.ratingCount} reviews)`
          : "New / unrated";
      const dishes = p.menuItems
        .slice(0, 5)
        .map((m) => m.name)
        .join(", ");
      return `${idx + 1}. "${p.title}" — ${formatBDT(p.pricePerPerson)}/person, ${p.minGuests}–${p.maxGuests || "flexible"} guests, category: ${p.categoryName || "Catering"}, rating: ${rating}, ${p.menuItems.length} courses${dishes ? ` (sample: ${dishes})` : ""}.`;
    });

    const enrichedPrompt = [
      `Compare ONLY these ${packages.length} selected catering packages for ${guestCount ? `${guestCount} guests` : "my event"}:`,
      ...summaryLines,
      "",
      `Question: ${trimmed}`,
      "Keep the comparison crisp, well-structured, and easy to scan using bullet points or short headings. Do not include raw MongoDB IDs.",
    ].join("\n");

    setLoading(true);
    setError(null);
    setReply(null);
    setActiveLabel(label ?? trimmed);
    setLastAsked(trimmed);

    try {
      const res = await api.ai.recommend({
        message: enrichedPrompt,
        guestCount,
      });
      setReply(res.reply);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not get an AI comparison right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setQuestion("");
    void runComparison(q);
  };

  const handleCopyReply = async () => {
    if (!reply) return;
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      ref={panelRef}
      className="mt-5 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/75 via-white to-orange-50/40 p-4 sm:p-5 dark:border-amber-500/25 dark:from-[#1f1812] dark:via-[#171411] dark:to-[#15120f]"
    >
      {/* Compact Header + Optional Guest Input */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-600/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-stone-900 dark:text-[#f5f0e8]">
              Compare with CaterPro AI
            </h4>
            <p className="text-[11.5px] text-stone-500 dark:text-stone-400">
              Tap a quick question or ask about these {packages.length} menus
            </p>
          </div>
        </div>

        <label className="inline-flex w-fit items-center gap-2 rounded-full border border-stone-200/90 bg-white px-3 py-1 text-xs text-stone-600 dark:border-[#342c24] dark:bg-[#12100e] dark:text-stone-300">
          <Users className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
          <span>Guests:</span>
          <input
            type="number"
            min={1}
            max={5000}
            value={guestsInput}
            onChange={(e) => setGuestsInput(e.target.value)}
            aria-label="Estimated guest count for AI comparison"
            className="w-14 bg-transparent text-right font-mono text-xs font-bold text-stone-900 focus:outline-none tabular-nums dark:text-[#f5f0e8]"
          />
        </label>
      </div>

      {/* 1-Click Quick Questions */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((chip) => {
          const isActive = activeLabel === chip.label;
          return (
            <button
              key={chip.id}
              type="button"
              disabled={loading}
              onClick={() => void runComparison(chip.question, chip.label)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isActive
                  ? "border-amber-600 bg-amber-700 text-white shadow-xs dark:border-amber-500 dark:bg-amber-600"
                  : "border-stone-200/90 bg-white text-stone-700 hover:border-amber-400 hover:text-amber-900 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-200 dark:hover:border-amber-500/60 dark:hover:text-amber-300"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Custom Short Question Bar */}
      <form
        onSubmit={handleCustomSubmit}
        className="mt-3 flex h-10 items-center gap-2 rounded-full border border-stone-200/90 bg-white pl-3.5 pr-1 transition focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/15 dark:border-[#342c24] dark:bg-[#12100e]"
      >
        <input
          ref={inputRef}
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          placeholder="Ask a quick question about these packages..."
          className="h-full min-w-0 flex-1 bg-transparent text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none sm:text-[13px] dark:text-[#f5f0e8] dark:placeholder:text-stone-500"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label="Ask AI to compare"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-amber-700 text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 dark:bg-amber-600 dark:hover:bg-amber-500 dark:disabled:bg-[#2a241f] dark:disabled:text-stone-600"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>

      {/* AI Response Area */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="ai-compare-loading"
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="mt-4"
          >
            <AiThinkingStatus />
          </motion.div>
        )}

        {!loading && error && (
          <motion.div
            key="ai-compare-error"
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
          >
            <span>{error}</span>
            {lastAsked && (
              <button
                type="button"
                onClick={() => void runComparison(lastAsked, activeLabel ?? undefined)}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold underline underline-offset-2"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
          </motion.div>
        )}

        {!loading && reply && (
          <motion.div
            key="ai-compare-reply"
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 rounded-xl border border-stone-200/80 bg-white/95 p-4 shadow-2xs dark:border-[#2a241f] dark:bg-[#12100e]/95"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-stone-100 pb-2 dark:border-[#241f1b]">
              <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                {activeLabel || "AI Comparison"}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyReply()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-[#241f1b] dark:hover:text-stone-200"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-800 hover:underline dark:text-amber-400"
                >
                  Full chat
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="cp-thin-scroll max-h-64 overflow-y-auto pr-1 text-[13px] leading-relaxed text-stone-700 dark:text-stone-200">
              <AiMarkdownMessage content={reply} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
