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

const SPLASH_KEY = "caterpro_splash_seen_v5";
const SPLASH_HOLD_MS = 4850;
const CINEMA_EASE = [0.16, 1, 0.3, 1] as const;
const MOVE_EASE = [0.22, 1, 0.36, 1] as const;
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

interface WordmarkLetter {
  key: string;
  d: string;
  accent?: boolean;
}

// Exact vector paths from BrandIcon.tsx (viewBox="0 0 300 300") so every part animates individually.
const ICON_PARTS = {
  hand: "M241.88,221.92c-4.19-1.47-8.85-3.51-12.95-2.88-6.09.93-12.19,3.34-17.7,6.24-11.57,6.1-22.47,13.77-35.85,15.42-5.56.68-11.27.11-16.91.11-.17-.53-.34-1.06-.51-1.6,1.96-1.28,3.76-3.08,5.9-3.74,6.04-1.86,12.27-3.08,18.33-4.89,3.34-1,6.61-2.46,9.66-4.17,1.34-.75,2.04-2.62,3.03-3.99-1.5-.78-2.95-2.1-4.5-2.24-7.61-.7-15.25-1.15-22.89-1.58-22.6-1.27-40.86,7-55.07,23.92-14.02,17.74-21.14,37.99-23.52,45.73,8.14,3.87,16.83,6.74,26.16,8.4,2.62.47,4.73.44,6.62-1.99,11.08-14.28,25.66-22.48,43.56-25.23,12.8-1.97,24.82-6.48,35.57-13.77,13.99-9.49,27.76-19.32,41.62-29,2.76-1.93,1.29-4.12-.55-4.77Z",
  tray: "M79.04,195.34c.9,1.88,1.28,3.32,2.14,4.38,6.24,7.8,13.93,13.13,24.31,13.24,14.28.15,28.56.16,42.83.15,32.97-.01,65.94-.2,98.91-.02,8.81.05,23.25-9.62,24.31-17.75H79.04Z",
  dome: "M70.33,162.47c5.84-14.57,17.4-27.01,33.85-35.01,33.96-16.52,73.8-8.21,98.31,20.38,1.19,1.39,3.27,2.86,4.95,2.88,16.49.22,32.98.15,49.48.13.69,0,1.38-.24,2.67-.47-3.61-11.45-9.34-21.47-16.07-30.91-20.79-29.2-48.49-47.47-85.04-52.2,3.46-8.58,1.83-15.49-5.6-20.1-5.71-3.54-11.94-3.18-17.6.36-7.32,4.58-8.03,11.4-5.27,19.19-1.48.29-2.6.54-3.73.72-27.35,4.23-50.94,15.81-70.36,35.69-19.65,20.13-31.34,44.18-33.85,72.09-3.14,34.97,8.66,64.91,33.67,89.41,9.37,9.18,19.61,16.87,30.94,22.57-58.14-46.63-31.22-102.29-16.36-124.74ZM141.72,78.86c-8.31,2.54-16.08,4.26-23.3,7.29-7.41,3.11-14.59,7.02-21.29,11.45-6.71,4.44-12.76,9.88-18.99,15.03-6.18,5.11-12.22,10.41-18.32,15.62-.29-.34-.58-.69-.88-1.03,9.97-24.16,48.43-51.81,82.77-48.36Z",
  crescent:
    "M110.59,244.79c-1.7,2.16-3.15,2.46-5.54,1.36-14.46-6.65-25.58-16.9-32.28-31.32-8.38-18.04-8.81-36.47-2.44-52.36-14.86,22.45-41.78,78.11,16.36,124.74.73.37,1.47.71,2.2,1.06,2.38-7.74,9.5-27.99,23.52-45.73-.62.73-1.23,1.48-1.83,2.25Z",
  steamLeft:
    "M239.94,3.09c-2.47,4.96-5.51,9.68-7.2,14.84-2.11,6.43.36,12.46,3.92,17.93,3.53,5.42,7.42,10.61,10.74,16.15,7.04,11.73,5.26,27.3-4,37.32-.26.28-.71.4-1.11.62,0-3.45.2-6.78-.04-10.08-.74-10.09-7.06-17.12-13.44-24.14-3.15-3.47-6.37-7-8.78-10.98-5.49-9.03-5.03-18.26.87-26.98,4.8-7.1,11.45-11.97,19.04-14.68Z",
  steamRight:
    "M251.29,107.47c1.35-4.71,2.18-8.49,3.52-12.09,1.53-4.12,3.45-8.1,5.29-12.11,5.62-12.24,5.88-24.36-.62-36.4-1.17-2.17-2.17-4.42-3.38-6.9,13.57,6.98,25.27,20.53,21.65,33.31-1.32,4.67-3.58,9.46-6.64,13.17-5.82,7.06-12.54,13.39-19.82,21.01Z",
};

// Exact vector paths from BrandLogo.tsx ordered left-to-right for staggered reveal.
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
 * Part-by-part CaterPro startup logo reveal (~5.6s end-to-end):
 * 1. (0.12-2.26s) Every part of the cloche icon reveals sequentially:
 *    serving hand -> tray -> dome -> crescent accent -> left steam -> right steam.
 * 2. (2.48-3.30s) Completed icon glides smoothly left into its horizontal lockup slot.
 * 3. (3.08-4.55s) CaterPro wordmark unfolds letter by letter with underline draw & sheen sweep.
 * 4. (4.85-5.63s) Vertical cinematic curtain lift reveals the live site beneath.
 */
function SplashStage({ onSkip }: { onSkip: () => void }) {
  const uid = useId().replace(/:/g, "");
  const iconGradId = `cp-splash-icon-grad-${uid}`;
  const ringGradId = `cp-splash-ring-${uid}`;

  // Drives the icon from dead-center (1) into its left lockup slot (0) using GPU transform only.
  const iconShift = useMotionValue(1);
  const iconTransform = useTransform(
    iconShift,
    (v) => `translateX(calc(${v} * var(--icon-offset)))`
  );

  useEffect(() => {
    const move = animate(iconShift, 0, {
      duration: 0.82,
      delay: 2.48,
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
      initial={{ y: "0%" }}
      exit={{
        y: "-100%",
        transition: { duration: 0.78, ease: CURTAIN_EASE },
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#faf8f5] px-4 will-change-transform dark:bg-[#0e0c0a]"
    >
      {/* Ambient warm radial bloom */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: [0.3, 1.08, 1.3], opacity: [0, 0.85, 0.52] }}
        exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.5 } }}
        transition={{ duration: 4.0, times: [0, 0.45, 1], ease: MOVE_EASE }}
        className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.24)_0%,rgba(234,88,12,0.09)_42%,transparent_72%)] blur-3xl sm:h-[40rem] sm:w-[40rem] dark:bg-[radial-gradient(circle,rgba(251,146,60,0.24)_0%,rgba(234,88,12,0.09)_44%,transparent_72%)]"
      />

      {/* Secondary warm glow drifting rightward as "Pro" lands */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: 20, scale: 0.6 }}
        animate={{ opacity: [0, 0.55, 0.25], x: 112, scale: 1.15 }}
        transition={{ duration: 1.5, delay: 3.35, ease: MOVE_EASE }}
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(251,107,1,0.22)_0%,transparent_70%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(251,146,60,0.22)_0%,transparent_70%)]"
      />

      {/* Horizon hairline ray greeting the opening mark */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: [0, 1, 1], opacity: [0, 0.5, 0] }}
        transition={{ duration: 2.1, times: [0, 0.42, 1], ease: CINEMA_EASE }}
        className="pointer-events-none absolute h-px w-[min(82vw,38rem)] origin-center bg-gradient-to-r from-transparent via-amber-500/75 to-transparent dark:via-amber-400/65"
      />

      {/* Golden edge line riding the rising curtain bottom during site reveal */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        exit={{
          opacity: [0, 1, 0.35],
          transition: { duration: 0.75, times: [0, 0.18, 1] },
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent shadow-[0_0_24px_rgba(245,158,11,0.55)] dark:via-amber-400"
      />

      {/* Main animated lockup wrapper */}
      <motion.div
        exit={{
          y: 26,
          scale: 0.96,
          opacity: 0,
          filter: "blur(6px)",
          transition: { duration: 0.44, ease: CINEMA_EASE },
        }}
        className="relative z-10 flex flex-col items-center [--icon-offset:96px] sm:[--icon-offset:128px] md:[--icon-offset:149.5px]"
      >
        <div className="relative flex items-center gap-2.5 sm:gap-3.5 md:gap-4">
          {/* Icon slot: builds piece-by-piece at center, then glides smoothly left */}
          <motion.div
            style={{ transform: iconTransform }}
            className="relative z-20 flex h-14 w-14 shrink-0 items-center justify-center will-change-transform sm:h-20 sm:w-20 md:h-[88px] md:w-[88px]"
          >
            {/* Outer delicate rotating orbit ring */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
              animate={{
                opacity: [0, 0.4, 0.34, 0],
                rotate: 95,
                scale: [0.85, 1, 1.08, 1.3],
              }}
              transition={{
                duration: 2.65,
                times: [0, 0.22, 0.76, 1],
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

            {/* Inner crisp gradient stroke ring */}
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
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: [0, 1, 1],
                  opacity: [0, 0.8, 0],
                  scale: [0.92, 1, 1.2],
                }}
                transition={{
                  duration: 2.55,
                  times: [0, 0.72, 1],
                  ease: MOVE_EASE,
                }}
                style={{ transformOrigin: "60px 60px" }}
              />
            </svg>

            {/* Subtle ripple pulse when the dome settles onto the tray */}
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: [0.72, 1.95], opacity: [0, 0.36, 0] }}
              transition={{ duration: 1.25, delay: 1.18, ease: CINEMA_EASE }}
              className="pointer-events-none absolute inset-0 rounded-full border border-amber-500/45 dark:border-amber-400/35"
            />

            {/* Part-by-part CaterPro vector cloche icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 300 300"
              role="img"
              aria-label="CaterPro icon"
              className="relative h-full w-full overflow-visible select-none text-[#191b1f] drop-shadow-[0_14px_34px_rgba(234,88,12,0.22)] dark:text-[#f5f0e8] dark:drop-shadow-[0_16px_44px_rgba(251,146,60,0.28)]"
            >
              <defs>
                <linearGradient
                  id={iconGradId}
                  x1="17.77"
                  y1="188.71"
                  x2="251.82"
                  y2="133.79"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0" stopColor="#fc7902" />
                  <stop offset="1" stopColor="#e75006" />
                </linearGradient>
              </defs>

              {/* Part 1: Serving Hand */}
              <motion.path
                d={ICON_PARTS.hand}
                fill="currentColor"
                style={{ transformBox: "fill-box", transformOrigin: "left bottom" }}
                initial={{ opacity: 0, x: 28, y: 26, rotate: 6, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, y: 0, rotate: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.62, delay: 0.12, ease: CINEMA_EASE }}
              />

              {/* Part 2: Serving Tray */}
              <motion.path
                d={ICON_PARTS.tray}
                fill="currentColor"
                style={{ transformBox: "fill-box", transformOrigin: "center center" }}
                initial={{ opacity: 0, scaleX: 0, y: 8, filter: "blur(3px)" }}
                animate={{ opacity: 1, scaleX: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.56, delay: 0.48, ease: CINEMA_EASE }}
              />

              {/* Part 3: Cloche Dome */}
              <motion.path
                d={ICON_PARTS.dome}
                fill={`url(#${iconGradId})`}
                style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
                initial={{
                  opacity: 0,
                  y: -38,
                  scale: 0.84,
                  rotate: -10,
                  filter: "blur(7px)",
                }}
                animate={{
                  opacity: 1,
                  y: [ -38, 2, 0 ],
                  scale: [ 0.84, 1.03, 1 ],
                  rotate: [ -10, 1.5, 0 ],
                  filter: "blur(0px)",
                }}
                transition={{
                  duration: 0.72,
                  delay: 0.84,
                  times: [0, 0.72, 1],
                  ease: CINEMA_EASE,
                }}
              />

              {/* Part 4: Lower-Left Crescent Accent */}
              <motion.path
                d={ICON_PARTS.crescent}
                fill="#e23e06"
                style={{ transformBox: "fill-box", transformOrigin: "right top" }}
                initial={{ opacity: 0, x: -24, y: 14, rotate: 14, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                transition={{ duration: 0.58, delay: 1.24, ease: CINEMA_EASE }}
              />

              {/* Part 5: Taller Left Steam / Flame Wisp */}
              <motion.path
                d={ICON_PARTS.steamLeft}
                fill="#e87012"
                style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
                initial={{ opacity: 0, y: 24, scale: 0.45, rotate: -14 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                transition={{ duration: 0.56, delay: 1.54, ease: CINEMA_EASE }}
              />

              {/* Part 6: Smaller Right Steam / Flame Wisp */}
              <motion.path
                d={ICON_PARTS.steamRight}
                fill="#e87012"
                style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
                initial={{ opacity: 0, y: 20, scale: 0.45, rotate: 12 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                transition={{ duration: 0.54, delay: 1.72, ease: CINEMA_EASE }}
              />
            </svg>

            {/* Luminous glint across the completed icon right before it glides left */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              <motion.span
                initial={{ x: "-140%", opacity: 0 }}
                animate={{ x: "260%", opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.72, delay: 2.02, ease: MOVE_EASE }}
                className="absolute inset-y-0 left-0 w-10 -skew-x-20 bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[2px] dark:via-amber-200/40"
              />
            </div>
          </motion.div>

          {/* Wordmark slot: appears letter-by-letter only after every icon part has revealed */}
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
                    duration: 0.64,
                    delay: 3.04 + index * 0.088,
                    ease: CINEMA_EASE,
                  }}
                />
              ))}
            </svg>

            {/* Diagonal specular sheen sweeping across the full wordmark */}
            <motion.span
              aria-hidden="true"
              initial={{ x: "-130%", opacity: 0 }}
              animate={{ x: "580%", opacity: [0, 0.85, 0] }}
              transition={{
                duration: 0.85,
                delay: 3.92,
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
            duration: 0.78,
            delay: 3.82,
            ease: CINEMA_EASE,
            opacity: { duration: 0.96, delay: 3.82, times: [0, 0.5, 1] },
          }}
          className="mt-4 h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-transparent sm:mt-5 dark:from-amber-400 dark:via-orange-400 dark:to-transparent"
        />
      </motion.div>
    </motion.div>
  );
}

/**
 * Choreographed startup sequence: each icon piece reveals one by one,
 * then the wordmark appears, then a smooth curtain reveals the live site.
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
