"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Search, Sparkles, Calculator, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { ShimmerText } from "@/components/motion-brew/shimmer-text";

const PROGRESS_STAGES = [
  { icon: Sparkles, label: "Understanding your event details…" },
  { icon: Search, label: "Searching live catering packages…" },
  { icon: Calculator, label: "Checking pricing & guest capacity…" },
  { icon: Utensils, label: "Preparing tailored recommendations…" },
];

export function AiThinkingStatus() {
  const prefersReduced = useReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const id = window.setInterval(() => {
      setStageIndex((prev) =>
        prev < PROGRESS_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 1500);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const stage = PROGRESS_STAGES[stageIndex];
  const StageIcon = stage.icon;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-2.5"
    >
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/12">
        <BrandIcon animated className="h-3.5 w-3.5" />
      </div>

      <div className="min-w-0 flex-1 space-y-2.5 rounded-2xl bg-stone-900/[0.03] px-3.5 py-3 dark:bg-white/[0.04]">
        {/* Animated Progress Label */}
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={stageIndex}
              initial={prefersReduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-1.5"
            >
              <StageIcon className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <ShimmerText
                text={stage.label}
                duration={1.5}
                className="text-xs font-medium [--shimmer-base:#78716c] [--shimmer-shine:#d97706] dark:[--shimmer-base:#a89f93] dark:[--shimmer-shine:#fcd34d]"
              />
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Mini step indicator */}
        <div className="flex items-center gap-1.5">
          {PROGRESS_STAGES.map((item, idx) => {
            const done = idx < stageIndex;
            const active = idx === stageIndex;
            return (
              <div
                key={item.label}
                className={`flex h-1 flex-1 items-center overflow-hidden rounded-full transition-colors duration-300 ${
                  done
                    ? "bg-amber-600/80 dark:bg-amber-500/80"
                    : active
                      ? "bg-amber-500/25"
                      : "bg-stone-900/[0.08] dark:bg-white/[0.08]"
                }`}
              >
                {active && !prefersReduced && (
                  <motion.span
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="h-full w-1/2 rounded-full bg-amber-500"
                  />
                )}
                {done && <Check className="sr-only" />}
              </div>
            );
          })}
        </div>

        {/* Subtle response preview skeleton lines */}
        <div className="space-y-1.5 pt-0.5" aria-hidden="true">
          <div className="cp-skeleton h-2.5 w-[88%] rounded-full opacity-70" />
          <div className="cp-skeleton h-2.5 w-[72%] rounded-full opacity-55" />
          <div className="cp-skeleton h-2.5 w-[54%] rounded-full opacity-40" />
        </div>
      </div>
    </motion.div>
  );
}
