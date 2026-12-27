"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandIcon } from "./BrandIcon";

const SPLASH_KEY = "caterpro_splash_seen_v2";
const SPLASH_DURATION_MS = 1750;
const CINEMA_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Pure icon-only cinematic startup sequence featuring the CaterPro cloche mark.
 * Runs once per browser tab session and respects prefers-reduced-motion.
 */
export function SiteSplashLoader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SPLASH_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) return;

    const showRaf = window.requestAnimationFrame(() => {
      setVisible(true);
      try {
        window.sessionStorage.setItem(SPLASH_KEY, "1");
      } catch {
        // Ignore storage failures in private browsing contexts
      }
    });

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, SPLASH_DURATION_MS);

    return () => {
      window.cancelAnimationFrame(showRaf);
      window.clearTimeout(hideTimer);
    };
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="caterpro-site-splash"
          role="status"
          aria-label="Loading CaterPro"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(10px)" }}
          transition={{ duration: 0.62, ease: CINEMA_EASE }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#faf8f5] dark:bg-[#0e0c0a]"
        >
          {/* Ambient radial light blooms */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 1.15, 1.05], opacity: [0, 0.9, 0.55] }}
            exit={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 1.4, ease: CINEMA_EASE }}
            className="pointer-events-none absolute h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.22)_0%,rgba(234,88,12,0.08)_42%,transparent_72%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(251,146,60,0.24)_0%,rgba(234,88,12,0.09)_44%,transparent_72%)]"
          />

          {/* Soft concentric ripple pulse */}
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: [0.65, 1.55], opacity: [0, 0.42, 0] }}
            transition={{ duration: 1.25, delay: 0.16, ease: CINEMA_EASE }}
            className="pointer-events-none absolute h-40 w-40 rounded-full border border-amber-500/40 sm:h-48 sm:w-48 dark:border-amber-400/35"
          />

          {/* Second subtle ripple wave */}
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: [0.72, 1.85], opacity: [0, 0.25, 0] }}
            transition={{ duration: 1.35, delay: 0.34, ease: CINEMA_EASE }}
            className="pointer-events-none absolute h-40 w-40 rounded-full border border-orange-500/30 sm:h-48 sm:w-48 dark:border-orange-400/25"
          />

          {/* Centered icon-only cinematic reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.68, y: 18, filter: "blur(14px)" }}
            animate={{
              opacity: 1,
              scale: [0.68, 1.03, 1],
              y: 0,
              filter: "blur(0px)",
            }}
            exit={{
              opacity: 0,
              scale: 1.16,
              filter: "blur(10px)",
              transition: { duration: 0.5, ease: CINEMA_EASE },
            }}
            transition={{
              duration: 0.92,
              ease: CINEMA_EASE,
              scale: { duration: 1.05, times: [0, 0.72, 1], ease: CINEMA_EASE },
            }}
            className="relative z-10 flex items-center justify-center"
          >
            <BrandIcon
              intro
              animated
              className="h-24 w-24 drop-shadow-[0_18px_40px_rgba(234,88,12,0.22)] sm:h-32 sm:w-32 dark:drop-shadow-[0_18px_48px_rgba(251,146,60,0.28)]"
            />

            {/* Diagonal luminous sheen sweep */}
            <motion.span
              aria-hidden="true"
              initial={{ x: "-140%", opacity: 0 }}
              animate={{ x: "140%", opacity: [0, 0.75, 0] }}
              transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-y-0 w-16 -skew-x-20 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-md dark:via-amber-200/35"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
