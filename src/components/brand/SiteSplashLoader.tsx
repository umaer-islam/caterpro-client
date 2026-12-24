"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandIcon } from "./BrandIcon";
import { BrandLogo } from "./BrandLogo";

const SPLASH_KEY = "caterpro_splash_seen_v1";
const SPLASH_DURATION_MS = 1450;

/**
 * Choreographed site-opening splash animation featuring the animated
 * CaterPro cloche icon, wordmark reveal, and smooth curtain exit.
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
          exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#faf8f5] px-6 dark:bg-[#12100e] cursor-pointer"
        >
          {/* Ambient radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1.05, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-amber-500/12 blur-3xl dark:bg-orange-500/15"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-32 w-32 items-center justify-center"
            >
              <motion.span
                aria-hidden="true"
                initial={{ rotate: 0, opacity: 0 }}
                animate={{ rotate: 240, opacity: 1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-600/80 border-r-orange-500/40"
              />
              <BrandIcon intro animated className="h-24 w-24" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12, clipPath: "inset(0 100% 0 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5"
            >
              <BrandLogo wordmarkOnly className="h-9 w-auto sm:h-11" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400"
            >
              Curated Catering &amp; Events
            </motion.p>

            {/* Thin progress sweep */}
            <div className="mt-7 h-1 w-48 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600"
              />
            </div>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.35 }}
              className="mt-4 text-[11px] font-medium text-stone-400 dark:text-stone-500"
            >
              Click anywhere to skip
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
