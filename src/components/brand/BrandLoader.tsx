"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { BrandIcon, type BrandTone } from "./BrandIcon";

interface BrandLoaderProps {
  label?: string;
  sublabel?: string;
  size?: "sm" | "md" | "lg";
  tone?: BrandTone;
  showProgress?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: "h-9 w-9", ring: "h-14 w-14", text: "text-xs", bar: "w-28" },
  md: { icon: "h-14 w-14", ring: "h-22 w-22", text: "text-sm", bar: "w-44" },
  lg: { icon: "h-20 w-20", ring: "h-30 w-30", text: "text-base", bar: "w-56" },
};

/**
 * Reusable CaterPro branded loading animation built around assets/icon.svg.
 * Ideal for page transitions, AI inference states, and payment processing dialogs.
 */
export function BrandLoader({
  label = "Preparing CaterPro...",
  sublabel,
  size = "md",
  tone = "auto",
  showProgress = true,
  className,
}: BrandLoaderProps) {
  const prefersReduced = useReducedMotion();
  const dims = SIZE_MAP[size];

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center text-center", className)}
    >
      <div className={cn("relative flex items-center justify-center", dims.ring)}>
        {/* Subtle pulsing amber halo */}
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-amber-500/12 dark:bg-amber-500/18"
          animate={
            prefersReduced
              ? undefined
              : { scale: [0.9, 1.15, 0.9], opacity: [0.35, 0.75, 0.35] }
          }
          transition={{ duration: 2.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
        />

        {/* Delicate rotating arc ring */}
        {!prefersReduced && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-600/80 border-r-orange-400/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 2.1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          />
        )}

        <BrandIcon tone={tone} animated className={cn("relative z-10", dims.icon)} />
      </div>

      {label && (
        <p className={cn("mt-4 font-semibold tracking-tight text-stone-800", dims.text)}>
          {label}
        </p>
      )}
      {sublabel && (
        <p className="mt-1 max-w-xs text-xs text-stone-500">{sublabel}</p>
      )}

      {showProgress && (
        <div
          aria-hidden="true"
          className={cn(
            "relative mt-3.5 h-1 overflow-hidden rounded-full bg-stone-200/80 dark:bg-stone-800",
            dims.bar
          )}
        >
          <motion.div
            className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600"
            animate={
              prefersReduced
                ? { x: "75%" }
                : { x: ["-100%", "260%"] }
            }
            transition={{
              duration: 1.45,
              repeat: Number.POSITIVE_INFINITY,
              ease: [0.4, 0, 0.2, 1],
            }}
          />
        </div>
      )}
    </div>
  );
}
