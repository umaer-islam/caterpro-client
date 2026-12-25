"use client";

import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface AnimatedMarqueeHeroProps {
  tagline: React.ReactNode;
  title: React.ReactNode;
  description: string;
  ctaText: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  secondaryCtaIcon?: React.ReactNode;
  images: Array<{ src: string; alt: string }>;
  loading?: boolean;
  className?: string;
}

const FADE_IN_ANIMATION_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 110, damping: 20 },
  },
};

export const AnimatedMarqueeHero: React.FC<AnimatedMarqueeHeroProps> = ({
  tagline,
  title,
  description,
  ctaText,
  ctaHref,
  onCtaClick,
  secondaryCtaText,
  secondaryCtaHref,
  secondaryCtaIcon,
  images,
  loading = false,
  className,
}) => {
  const prefersReduced = useReducedMotion();

  // Build enough items per half so even wide 2K/4K screens stay seamlessly filled
  const baseImages = React.useMemo(() => {
    if (images.length === 0) return [];
    const list: Array<{ src: string; alt: string }> = [];
    while (list.length < 10) {
      list.push(...images);
    }
    return list.slice(0, Math.max(10, images.length));
  }, [images]);

  // Duplicate exactly once so translate3d(-50%, 0, 0) loops seamlessly
  const duplicatedImages = React.useMemo(
    () => [...baseImages, ...baseImages],
    [baseImages]
  );

  const primaryBtnClasses =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-amber-700 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(180,83,9,0.55)] transition hover:bg-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:text-base dark:bg-amber-600 dark:hover:bg-amber-500";

  return (
    <section
      className={cn(
        "relative flex min-h-[680px] h-[calc(100dvh-4rem)] max-h-[920px] w-full flex-col items-center justify-start overflow-hidden border-b border-stone-200/80 bg-gradient-to-b from-amber-50/70 via-[#faf8f5] to-[#faf8f5] px-4 pt-12 text-center sm:pt-16 lg:pt-20 dark:border-stone-800 dark:from-[#221911] dark:via-[#12100e] dark:to-[#12100e]",
        className
      )}
    >
      {/* Subtle warm ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-amber-400/14 blur-3xl"
      />

      {/* Centered Editorial Copy */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center">
        {/* Tagline Pill */}
        <motion.div
          initial={prefersReduced ? false : "hidden"}
          animate="show"
          variants={FADE_IN_ANIMATION_VARIANTS}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/90 bg-white/85 px-4 py-1.5 text-xs font-semibold text-amber-900 shadow-xs backdrop-blur-xs sm:text-sm dark:border-amber-700/40 dark:bg-stone-900/85 dark:text-amber-200"
        >
          {tagline}
        </motion.div>

        {/* Main Display Title */}
        <motion.h1
          initial={prefersReduced ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08 } },
          }}
          className="font-serif text-4xl font-bold leading-[1.06] tracking-tight text-stone-900 sm:text-5xl md:text-6xl lg:text-[4.35rem]"
        >
          {typeof title === "string"
            ? title.split(" ").map((word, i) => (
                <motion.span
                  key={i}
                  variants={FADE_IN_ANIMATION_VARIANTS}
                  className="inline-block"
                >
                  {word}&nbsp;
                </motion.span>
              ))
            : title}
        </motion.h1>

        {/* Supporting Description */}
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base lg:text-lg"
        >
          {description}
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          {ctaHref ? (
            <motion.div whileHover={prefersReduced ? undefined : { scale: 1.03 }} whileTap={prefersReduced ? undefined : { scale: 0.97 }}>
              <Link href={ctaHref} className={primaryBtnClasses}>
                {ctaText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ) : (
            <motion.button
              type="button"
              onClick={onCtaClick}
              whileHover={prefersReduced ? undefined : { scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              className={primaryBtnClasses}
            >
              {ctaText}
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          )}

          {secondaryCtaText && secondaryCtaHref && (
            <motion.div whileHover={prefersReduced ? undefined : { scale: 1.03 }} whileTap={prefersReduced ? undefined : { scale: 0.97 }}>
              <Link
                href={secondaryCtaHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300/90 bg-white/90 px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-xs backdrop-blur-xs transition hover:border-amber-400 hover:bg-white sm:text-base dark:border-stone-700 dark:bg-stone-900/90 dark:text-stone-100 dark:hover:border-amber-500"
              >
                {secondaryCtaIcon}
                {secondaryCtaText}
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Bottom Tilted Infinite Image Marquee */}
      <div className="cp-marquee absolute inset-x-0 bottom-0 flex h-[36%] items-center overflow-hidden sm:h-[40%] md:h-[43%] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_84%,transparent)]">
        {loading && baseImages.length === 0 ? (
          <div className="mx-auto flex items-center gap-4 px-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                style={{
                  transform: `rotate(${i % 2 === 0 ? -2.5 : 3.5}deg)`,
                }}
                className="cp-skeleton aspect-[3/4] h-44 shrink-0 rounded-2xl shadow-md sm:h-52 md:h-60"
              />
            ))}
          </div>
        ) : duplicatedImages.length > 0 ? (
          <div
            className="cp-marquee-track items-center gap-4 px-2 sm:gap-5"
            style={{ animationDuration: "44s" }}
          >
            {duplicatedImages.map((img, index) => (
              <div
                key={`${img.src}-${index}`}
                style={{
                  transform: `rotate(${index % 2 === 0 ? -2.2 : 3.8}deg)`,
                }}
                className="relative aspect-[3/4] h-44 shrink-0 overflow-hidden rounded-2xl border border-white/60 bg-stone-200 shadow-[0_18px_40px_-18px_rgba(28,25,23,0.32)] transition-transform duration-300 hover:scale-[1.04] hover:rotate-0 sm:h-52 md:h-60 lg:h-64 dark:border-stone-700/70"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading={index < 6 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};
