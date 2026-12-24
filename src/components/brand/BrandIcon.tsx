"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type BrandTone = "auto" | "light" | "dark" | "mono";

interface BrandIconProps {
  className?: string;
  tone?: BrandTone;
  animated?: boolean;
  intro?: boolean;
  ariaLabel?: string;
}

const TONE_CLASSES: Record<BrandTone, string> = {
  auto: "text-[#191b1f] dark:text-[#f5f0e8]",
  light: "text-[#f5f0e8]",
  dark: "text-[#191b1f]",
  mono: "text-current",
};

/**
 * Theme-aware CaterPro vector icon built directly from assets/icon.svg.
 * Uses a unique gradient ID per instance so multiple icons can render safely
 * on the same page without ID collisions.
 */
export function BrandIcon({
  className,
  tone = "auto",
  animated = false,
  intro = false,
  ariaLabel = "CaterPro",
}: BrandIconProps) {
  const uid = useId().replace(/:/g, "");
  const gradientId = `cp-icon-grad-${uid}`;
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animated && !prefersReduced;
  const shouldIntro = intro && !prefersReduced;
  const isMono = tone === "mono";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 300 300"
      role="img"
      aria-label={ariaLabel}
      className={cn("overflow-visible select-none", TONE_CLASSES[tone], className)}
    >
      {!isMono && (
        <defs>
          <linearGradient
            id={gradientId}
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
      )}

      {/* Rising steam / flame wisps */}
      <motion.path
        d="M239.94,3.09c-2.47,4.96-5.51,9.68-7.2,14.84-2.11,6.43.36,12.46,3.92,17.93,3.53,5.42,7.42,10.61,10.74,16.15,7.04,11.73,5.26,27.3-4,37.32-.26.28-.71.4-1.11.62,0-3.45.2-6.78-.04-10.08-.74-10.09-7.06-17.12-13.44-24.14-3.15-3.47-6.37-7-8.78-10.98-5.49-9.03-5.03-18.26.87-26.98,4.8-7.1,11.45-11.97,19.04-14.68Z"
        fill={isMono ? "currentColor" : "#e87012"}
        style={{ transformOrigin: "234px 86px" }}
        initial={shouldIntro ? { opacity: 0, y: 18, scale: 0.7 } : false}
        animate={
          shouldAnimate
            ? {
                opacity: [0.75, 1, 0.75],
                y: [0, -7, 0],
                scale: [0.96, 1.05, 0.96],
              }
            : shouldIntro
              ? { opacity: 1, y: 0, scale: 1 }
              : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 2.2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: shouldIntro ? 0.35 : 0,
              }
            : { duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }
        }
      />

      <motion.path
        d="M251.29,107.47c1.35-4.71,2.18-8.49,3.52-12.09,1.53-4.12,3.45-8.1,5.29-12.11,5.62-12.24,5.88-24.36-.62-36.4-1.17-2.17-2.17-4.42-3.38-6.9,13.57,6.98,25.27,20.53,21.65,33.31-1.32,4.67-3.58,9.46-6.64,13.17-5.82,7.06-12.54,13.39-19.82,21.01Z"
        fill={isMono ? "currentColor" : "#e87012"}
        style={{ transformOrigin: "262px 104px" }}
        initial={shouldIntro ? { opacity: 0, y: 16, scale: 0.72 } : false}
        animate={
          shouldAnimate
            ? {
                opacity: [0.65, 1, 0.65],
                y: [2, -6, 2],
                scale: [0.94, 1.06, 0.94],
              }
            : shouldIntro
              ? { opacity: 1, y: 0, scale: 1 }
              : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 2.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: shouldIntro ? 0.5 : 0.4,
              }
            : { duration: 0.55, delay: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
      />

      {/* Cloche dome + crescent accent */}
      <motion.g
        style={{ transformOrigin: "135px 168px" }}
        initial={shouldIntro ? { opacity: 0, scale: 0.82, rotate: -14 } : false}
        animate={
          shouldAnimate
            ? {
                opacity: 1,
                scale: [1, 1.025, 1],
                y: [0, -4, 0],
                rotate: [0, -1.6, 0],
              }
            : shouldIntro
              ? { opacity: 1, scale: 1, rotate: 0 }
              : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 2.6,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: shouldIntro ? 0.1 : 0,
              }
            : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <path
          d="M78.14,112.63c6.22-5.15,12.28-10.59,18.99-15.03,6.7-4.43,13.89-8.34,21.29-11.45,7.22-3.03,14.99-4.76,23.3-7.29-34.34-3.45-72.8,24.2-82.77,48.36.29.34.58.69.88,1.03,6.1-5.21,12.13-10.51,18.32-15.62Z"
          fill="none"
        />
        <path
          d="M70.33,162.47c5.84-14.57,17.4-27.01,33.85-35.01,33.96-16.52,73.8-8.21,98.31,20.38,1.19,1.39,3.27,2.86,4.95,2.88,16.49.22,32.98.15,49.48.13.69,0,1.38-.24,2.67-.47-3.61-11.45-9.34-21.47-16.07-30.91-20.79-29.2-48.49-47.47-85.04-52.2,3.46-8.58,1.83-15.49-5.6-20.1-5.71-3.54-11.94-3.18-17.6.36-7.32,4.58-8.03,11.4-5.27,19.19-1.48.29-2.6.54-3.73.72-27.35,4.23-50.94,15.81-70.36,35.69-19.65,20.13-31.34,44.18-33.85,72.09-3.14,34.97,8.66,64.91,33.67,89.41,9.37,9.18,19.61,16.87,30.94,22.57-58.14-46.63-31.22-102.29-16.36-124.74ZM141.72,78.86c-8.31,2.54-16.08,4.26-23.3,7.29-7.41,3.11-14.59,7.02-21.29,11.45-6.71,4.44-12.76,9.88-18.99,15.03-6.18,5.11-12.22,10.41-18.32,15.62-.29-.34-.58-.69-.88-1.03,9.97-24.16,48.43-51.81,82.77-48.36Z"
          fill={isMono ? "currentColor" : `url(#${gradientId})`}
        />
        <path
          d="M110.59,244.79c-1.7,2.16-3.15,2.46-5.54,1.36-14.46-6.65-25.58-16.9-32.28-31.32-8.38-18.04-8.81-36.47-2.44-52.36-14.86,22.45-41.78,78.11,16.36,124.74.73.37,1.47.71,2.2,1.06,2.38-7.74,9.5-27.99,23.52-45.73-.62.73-1.23,1.48-1.83,2.25Z"
          fill={isMono ? "currentColor" : "#e23e06"}
        />
      </motion.g>

      {/* Serving tray & hand (theme-adaptive via currentColor) */}
      <motion.g
        style={{ transformOrigin: "165px 240px" }}
        initial={shouldIntro ? { opacity: 0, x: 24, y: 12 } : false}
        animate={
          shouldAnimate
            ? { opacity: 1, x: 0, y: [0, 3, 0] }
            : shouldIntro
              ? { opacity: 1, x: 0, y: 0 }
              : undefined
        }
        transition={
          shouldAnimate
            ? {
                duration: 2.6,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: shouldIntro ? 0.25 : 0.2,
              }
            : { duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <path
          d="M241.88,221.92c-4.19-1.47-8.85-3.51-12.95-2.88-6.09.93-12.19,3.34-17.7,6.24-11.57,6.1-22.47,13.77-35.85,15.42-5.56.68-11.27.11-16.91.11-.17-.53-.34-1.06-.51-1.6,1.96-1.28,3.76-3.08,5.9-3.74,6.04-1.86,12.27-3.08,18.33-4.89,3.34-1,6.61-2.46,9.66-4.17,1.34-.75,2.04-2.62,3.03-3.99-1.5-.78-2.95-2.1-4.5-2.24-7.61-.7-15.25-1.15-22.89-1.58-22.6-1.27-40.86,7-55.07,23.92-14.02,17.74-21.14,37.99-23.52,45.73,8.14,3.87,16.83,6.74,26.16,8.4,2.62.47,4.73.44,6.62-1.99,11.08-14.28,25.66-22.48,43.56-25.23,12.8-1.97,24.82-6.48,35.57-13.77,13.99-9.49,27.76-19.32,41.62-29,2.76-1.93,1.29-4.12-.55-4.77Z"
          fill="currentColor"
        />
        <path
          d="M79.04,195.34c.9,1.88,1.28,3.32,2.14,4.38,6.24,7.8,13.93,13.13,24.31,13.24,14.28.15,28.56.16,42.83.15,32.97-.01,65.94-.2,98.91-.02,8.81.05,23.25-9.62,24.31-17.75H79.04Z"
          fill="currentColor"
        />
      </motion.g>
    </svg>
  );
}
