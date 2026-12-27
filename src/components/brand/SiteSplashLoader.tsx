"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useId, useState } from "react";
import { BrandIcon } from "./BrandIcon";

const SPLASH_KEY = "caterpro_splash_seen_v4";
const SPLASH_HOLD_MS = 4350;
const CINEMA_EASE = [0.16, 1, 0.3, 1] as const;
const MOVE_EASE = [0.22, 1, 0.36, 1] as const;

interface WordmarkLetter {
  key: string;
  d: string;
  accent?: boolean;
}

// Exact vector paths from BrandLogo.tsx ordered left-to-right for smooth staggered reveal.
const WORDMARK_LETTERS: WordmarkLetter[] = [
  {
    key: "C",
    d: "M165.84,64.39c-3.26.88-6.4,1.78-9.57,2.52-.46.11-1.28-.4-1.61-.85-3.86-5.43-10.13-7.55-16.35-5.16-7.25,2.78-11.74,11.65-8.41,20.33,2.85,7.42,11.38,10.85,18.94,7.65,2.71-1.15,4.81-3.06,6.14-5.69.49-.97,1.02-1.27,2.07-1.01,3.03.75,6.07,1.43,9.12,2.14-2.88,9.5-13.93,18.2-28.24,15.93-11.59-1.83-20.56-12.78-20.25-25.05.33-12.99,10.51-23.96,23.55-25.37,11.11-1.21,22.42,5.4,24.59,14.57Z",
  },
  {
    key: "a",
    d: "M193.26,96.08c-3.24,2.61-6.6,4.13-10.45,4.38-3.18.21-6.24-.12-9.22-1.44-7.27-3.24-8.02-13.84-1.62-18.29,3.31-2.3,7.05-3.04,10.94-3.26,2.37-.13,4.75-.11,7.12-.17,1-.03,1.99-.09,2.95-.13.68-3.51-.92-6.25-4.24-6.67-2.11-.27-4.34.04-6.46.44-.92.17-2.09,1.06-2.41,1.9-.84,2.18-2.26,1.92-3.99,1.55-2.31-.49-4.65-.8-7.15-1.21.54-3.34,2.26-5.77,4.65-7.68,4.38-3.5,9.58-4.24,14.97-3.9,3.92.25,7.57,1.32,10.69,3.9,3.4,2.8,4.69,6.51,4.75,10.7.09,7.36,0,14.72.04,22.08,0,1.19-.45,1.57-1.56,1.55-2.26-.05-4.52-.14-6.77-.03-1.73.09-2.4-.56-2.18-2.25.04-.34-.02-.7-.06-1.47ZM188.11,84.15c-.03-.15-.05-.29-.08-.44-2.41.48-4.9.76-7.21,1.52-1.58.52-2.46,2.04-2.3,3.85.16,1.81,1.22,3,2.92,3.43,3.25.82,6.39.5,9.14-1.59,1.63-1.24,2.51-2.92,2.63-5.04.08-1.36-.44-1.82-1.72-1.76-1.13.05-2.26.01-3.38.01Z",
  },
  {
    key: "t",
    d: "M210.78,70.33c-1.8-.1-3.38-.18-5.2-.28,0-2.26-.05-4.45.05-6.63.02-.35.69-.91,1.1-.94,1.28-.12,2.58-.05,4.14-.05,0-2.77.07-5.32-.03-7.85-.06-1.56.36-2.23,2.06-2.15,2.72.13,5.45.03,8.41.03v10.04h10.92v7.64h-10.75c-.04.97-.1,1.71-.11,2.46-.02,4.16-.04,8.31-.02,12.47.02,4.36,2.43,6.56,6.79,6.19,1.24-.1,2.46-.34,3.94-.54,0,2.74.04,5.39-.05,8.04-.01.32-.67.8-1.08.88-4.02.78-8.08,1-11.96-.44-4.69-1.75-7.54-5.29-7.87-10.29-.36-5.44-.24-10.92-.33-16.38-.01-.65,0-1.3,0-2.2Z",
  },
  {
    key: "e",
    d: "M271.82,84.42h-28.31c.38,2.88,1.85,4.68,4.02,6.04,4.06,2.55,9.43,1.87,12.69-1.6.31-.33.72-.78,1.09-.79,3.25-.06,6.5-.04,9.79-.04-1.18,8.27-11.79,13.86-22.65,12.18-10.19-1.58-17.12-11.76-15.48-22.27,1.92-12.34,13.78-18.1,24.06-16,10.19,2.08,16.4,10.65,14.79,22.47ZM243.73,77.25h17.78c-.7-4.34-3.9-6.97-8.41-7.05-4.88-.09-8.42,2.48-9.37,7.05Z",
  },
  {
    key: "r-1",
    d: "M285.24,99.68h-10.04c-.04-.82-.09-1.46-.09-2.1,0-10.98.04-21.96-.02-32.94,0-1.7.46-2.29,2.19-2.2,2.54.14,5.09.03,7.86.03.07,1.46.14,2.84.23,4.7,3.22-4.02,7.23-5.56,12.18-5.25v8.92c-.51.04-1.03.1-1.55.1-6.84.12-10.68,3.93-10.75,10.8-.06,5.28,0,10.57,0,15.85,0,.64,0,1.28,0,2.09Z",
  },
  {
    key: "P",
    accent: true,
    d: "M301.22,75.12c0-7.48.03-14.96-.03-22.44-.01-1.51.41-2.1,2-2.08,6.65.08,13.3-.02,19.95.07,5.74.07,10.84,1.89,14.28,6.71,7.1,9.93,1.28,23.65-10.81,25.32-4.26.59-8.65.33-12.97.43-2.35.05-2.37.03-2.37,2.4,0,3.92.04,7.84.05,11.75,0,2.28-.06,2.33-2.26,2.32-1.96,0-3.92-.11-5.88,0-1.57.09-2.06-.48-2.05-2.03.06-7.48.03-14.96.03-22.44.02,0,.04,0,.06,0ZM311.3,66.78s-.02,0-.03,0c0,2.02,0,4.03,0,6.05,0,.84.1,1.54,1.22,1.53,3.5-.03,7.01.15,10.49-.09,4.22-.3,6.97-3.6,6.77-7.67-.2-4.04-3.13-6.89-7.3-7-3.14-.08-6.29.01-9.43-.08-1.36-.04-1.77.51-1.74,1.76.05,1.84.01,3.67.01,5.51Z",
  },
  {
    key: "r-2",
    accent: true,
    d: "M352.65,67.26c2.37-3.5,5.81-4.94,9.83-5.34,1.49-.15,2.22.23,2.1,1.9-.13,1.77-.06,3.56-.01,5.34.03,1.08-.28,1.68-1.49,1.65-7.04-.19-10.92,4.6-10.92,11.66,0,5.11-.04,10.21.01,15.32.01,1.29-.37,1.83-1.71,1.79-1.96-.07-3.92-.07-5.88.02-1.45.07-1.96-.43-1.94-1.92.07-5.34.02-10.69.01-16.03-.01-5.7,0-11.4-.07-17.1-.02-1.42.36-2.04,1.89-1.96,2.01.11,4.04.07,6.06-.02,1.26-.06,1.71.42,1.63,1.64-.07.98-.01,1.96-.01,2.94.17.04.34.09.5.13Z",
  },
  {
    key: "o",
    accent: true,
    d: "M364.01,81.13c-.2-10.64,8.46-19.12,19.75-19.38,10.43-.24,20.23,6.64,20.64,18.42.4,11.47-8.36,20.08-20.2,20.3-10.59.19-20.4-7.45-20.19-19.33ZM394.06,81.29c-.03-6.29-4.1-10.59-10-10.56-5.73.03-9.99,4.51-9.99,10.5,0,5.86,4.39,10.27,10.21,10.24,5.65-.03,9.81-4.36,9.78-10.19Z",
  },
];

/**
 * Unhurried sequential startup logo reveal (~5.0s end-to-end):
 * 1. (0.00-1.65s) Centered cloche icon reveal with dual orbital rings, ripples & sheen.
 * 2. (1.65-2.55s) Smooth GPU glide shifting the icon left into lockup position.
 * 3. (2.30-3.79s) CaterPro wordmark unfolds letter by letter with gentle lift & rotation.
 * 4. (3.35-4.35s) Accent underline draw, specular wordmark sheen & confident breathing hold.
 * 5. (4.35-5.05s) Gentle lift & blur dissolve revealing the live page.
 */
function SplashStage({ onSkip }: { onSkip: () => void }) {
  const uid = useId().replace(/:/g, "");
  const ringGradId = `cp-splash-ring-${uid}`;

  // Drives the icon from dead-center (1) into its left lockup slot (0) using GPU transform only.
  const iconShift = useMotionValue(1);
  const iconTransform = useTransform(
    iconShift,
    (v) => `translateX(calc(${v} * var(--icon-offset)))`
  );

  useEffect(() => {
    const move = animate(iconShift, 0, {
      duration: 0.92,
      delay: 1.65,
      ease: CINEMA_EASE,
    });
    return () => move.stop();
  }, [iconShift]);

  return (
    <motion.div
      key="caterpro-site-splash"
      role="status"
      aria-label="Loading CaterPro"
      onClick={onSkip}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.72, ease: CINEMA_EASE }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#faf8f5] px-4 dark:bg-[#0e0c0a]"
    >
      {/* Ambient warm radial bloom */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: [0.3, 1.08, 1.32], opacity: [0, 0.9, 0.58] }}
        exit={{ scale: 1.6, opacity: 0 }}
        transition={{ duration: 3.6, times: [0, 0.45, 1], ease: MOVE_EASE }}
        className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.24)_0%,rgba(234,88,12,0.09)_42%,transparent_72%)] blur-3xl sm:h-[40rem] sm:w-[40rem] dark:bg-[radial-gradient(circle,rgba(251,146,60,0.24)_0%,rgba(234,88,12,0.09)_44%,transparent_72%)]"
      />

      {/* Secondary warm glow drifting rightward as "Pro" reveals */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: 20, scale: 0.6 }}
        animate={{ opacity: [0, 0.55, 0.28], x: 110, scale: 1.15 }}
        transition={{ duration: 1.6, delay: 2.65, ease: MOVE_EASE }}
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(251,107,1,0.22)_0%,transparent_70%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(251,146,60,0.22)_0%,transparent_70%)]"
      />

      {/* Faint horizon light ray expanding behind the opening mark */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: [0, 1, 1], opacity: [0, 0.55, 0] }}
        transition={{
          duration: 1.8,
          times: [0, 0.42, 1],
          ease: CINEMA_EASE,
        }}
        className="pointer-events-none absolute h-px w-[min(82vw,38rem)] origin-center bg-gradient-to-r from-transparent via-amber-500/75 to-transparent dark:via-amber-400/65"
      />

      {/* Main animated lockup wrapper */}
      <motion.div
        exit={{
          y: -22,
          scale: 1.03,
          opacity: 0,
          filter: "blur(8px)",
          transition: { duration: 0.62, ease: CINEMA_EASE },
        }}
        className="relative z-10 flex flex-col items-center [--icon-offset:96px] sm:[--icon-offset:128px] md:[--icon-offset:149.5px]"
      >
        <div className="relative flex items-center gap-2.5 sm:gap-3.5 md:gap-4">
          {/* Icon slot: reveals heroically at dead center, then glides left into lockup */}
          <motion.div
            style={{ transform: iconTransform }}
            className="relative z-20 flex h-14 w-14 shrink-0 items-center justify-center will-change-transform sm:h-20 sm:w-20 md:h-[88px] md:w-[88px]"
          >
            {/* Outer delicate rotating orbit ring */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              initial={{ opacity: 0, rotate: -40, scale: 0.85 }}
              animate={{
                opacity: [0, 0.42, 0.35, 0],
                rotate: 90,
                scale: [0.85, 1, 1.08, 1.28],
              }}
              transition={{
                duration: 1.85,
                times: [0, 0.32, 0.72, 1],
                ease: MOVE_EASE,
              }}
              className="pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)] overflow-visible sm:-inset-7 sm:h-[calc(100%+3.5rem)] sm:w-[calc(100%+3.5rem)]"
            >
              <circle
                cx="70"
                cy="70"
                r="62"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeDasharray="4 8"
                className="text-amber-500/70 dark:text-amber-400/60"
              />
            </motion.svg>

            {/* Inner crisp gradient stroke arc */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] -rotate-90 overflow-visible sm:-inset-4 sm:h-[calc(100%+2rem)] sm:w-[calc(100%+2rem)]"
            >
              <defs>
                <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#ea580c" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#fb923c" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <motion.circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke={`url(#${ringGradId})`}
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: [0, 1, 1],
                  opacity: [0, 0.82, 0],
                  scale: [0.9, 1, 1.22],
                }}
                transition={{
                  duration: 1.75,
                  times: [0, 0.65, 1],
                  ease: MOVE_EASE,
                }}
                style={{ transformOrigin: "60px 60px" }}
              />
            </svg>

            {/* Dual soft concentric pulse ripples */}
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.68, opacity: 0 }}
              animate={{ scale: [0.68, 1.85], opacity: [0, 0.4, 0] }}
              transition={{ duration: 1.35, delay: 0.28, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-0 rounded-full border border-amber-500/45 dark:border-amber-400/35"
            />
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: [0.72, 2.25], opacity: [0, 0.24, 0] }}
              transition={{ duration: 1.5, delay: 0.56, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-0 rounded-full border border-orange-500/30 dark:border-orange-400/25"
            />

            {/* Real CaterPro cloche mark with slow cinematic entrance & gentle settle on glide */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.56,
                y: 16,
                rotate: -8,
                filter: "blur(14px)",
              }}
              animate={{
                opacity: 1,
                scale: [0.56, 1.14, 1.06, 1],
                y: [16, -2, 0, 0],
                rotate: [-8, 2, -2, 0],
                filter: "blur(0px)",
              }}
              transition={{
                duration: 1.3,
                ease: CINEMA_EASE,
                scale: {
                  duration: 2.35,
                  times: [0, 0.42, 0.68, 1],
                  ease: MOVE_EASE,
                },
                rotate: {
                  duration: 2.4,
                  times: [0, 0.42, 0.72, 1],
                  ease: MOVE_EASE,
                },
                y: {
                  duration: 1.35,
                  times: [0, 0.55, 0.82, 1],
                  ease: MOVE_EASE,
                },
              }}
              className="relative h-full w-full"
            >
              <BrandIcon
                intro
                animated
                className="h-full w-full drop-shadow-[0_14px_34px_rgba(234,88,12,0.24)] dark:drop-shadow-[0_16px_44px_rgba(251,146,60,0.3)]"
              />

              {/* Subtle sheen sweeping across the icon while it holds center stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
              >
                <motion.span
                  initial={{ x: "-140%", opacity: 0 }}
                  animate={{ x: "260%", opacity: [0, 0.75, 0] }}
                  transition={{
                    duration: 0.9,
                    delay: 0.82,
                    ease: MOVE_EASE,
                  }}
                  className="absolute inset-y-0 left-0 w-10 -skew-x-20 bg-gradient-to-r from-transparent via-white/70 to-transparent blur-[2px] dark:via-amber-200/35"
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Wordmark slot: reveals slowly letter-by-letter after the icon glides left */}
          <div className="relative h-9 w-[182px] overflow-hidden sm:h-12 sm:w-[242px] md:h-14 md:w-[283px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="115 46 293 58"
              role="img"
              aria-label="CaterPro"
              className="h-full w-full select-none text-[#191b1f] dark:text-[#f5f0e8]"
            >
              {WORDMARK_LETTERS.map((letter, index) => (
                <motion.path
                  key={letter.key}
                  d={letter.d}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center bottom",
                  }}
                  className={
                    letter.accent
                      ? "fill-[#fb6b01] dark:fill-[#fb923c]"
                      : "fill-current"
                  }
                  initial={{
                    opacity: 0,
                    y: 26,
                    x: -8,
                    scale: 0.9,
                    rotate: -4,
                    filter: "blur(5px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    x: 0,
                    scale: 1,
                    rotate: 0,
                    filter: "blur(0px)",
                  }}
                  transition={{
                    duration: 0.74,
                    delay: 2.28 + index * 0.11,
                    ease: CINEMA_EASE,
                  }}
                />
              ))}
            </svg>

            {/* Luminous diagonal specular sheen sweeping across the full wordmark */}
            <motion.span
              aria-hidden="true"
              initial={{ x: "-130%", opacity: 0 }}
              animate={{ x: "580%", opacity: [0, 0.85, 0] }}
              transition={{
                duration: 0.95,
                delay: 3.45,
                ease: MOVE_EASE,
              }}
              className="pointer-events-none absolute inset-y-0 left-0 w-16 -skew-x-20 bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[2px] dark:via-amber-200/40"
            />
          </div>
        </div>

        {/* Signature warm gradient underline rule tracing beneath the full lockup */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: [0, 0.9, 0.5] }}
          transition={{
            duration: 0.88,
            delay: 3.25,
            ease: CINEMA_EASE,
            opacity: { duration: 1.05, delay: 3.25, times: [0, 0.5, 1] },
          }}
          className="mt-4 h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-transparent sm:mt-5 dark:from-amber-400 dark:via-orange-400 dark:to-transparent"
        />
      </motion.div>
    </motion.div>
  );
}

/**
 * Choreographed startup logo reveal featuring the CaterPro cloche mark followed by the wordmark.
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
    }, SPLASH_HOLD_MS);

    return () => {
      window.cancelAnimationFrame(showRaf);
      window.clearTimeout(hideTimer);
    };
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && <SplashStage onSkip={() => setVisible(false)} />}
    </AnimatePresence>
  );
}
