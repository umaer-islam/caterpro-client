"use client";

import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface AnimatedMarqueeHeroProps {
  tagline: React.ReactNode;
  title: React.ReactNode;
  description: string;
  ctaText: string;
  ctaHref?: string;
  onCtaClick?: () => void;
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
  images,
  loading = false,
  className,
}) => {
  const prefersReduced = useReducedMotion();

  // Fill enough portrait cards so wide monitors never show empty marquee edges
  const baseImages = React.useMemo(() => {
    if (images.length === 0) return [];
    const list: Array<{ src: string; alt: string }> = [];
    while (list.length < 10) {
      list.push(...images);
    }
    return list.slice(0, Math.max(10, images.length));
  }, [images]);

  // Duplicate once for seamless GPU translate3d(-50%, 0, 0) looping
  const duplicatedImages = React.useMemo(
    () => [...baseImages, ...baseImages],
    [baseImages]
  );

  const ctaClasses =
    "inline-flex cursor-pointer items-center justify-center rounded-full bg-amber-700 px-8 py-3.5 text-sm font-semibold text-white shadow-[0_14px_34px_-8px_rgba(180,83,9,0.65)] transition-colors hover:bg-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:text-[15px] dark:bg-amber-600 dark:hover:bg-amber-500 dark:shadow-[0_14px_34px_-8px_rgba(217,119,6,0.55)]";

  return (
    <section
      className={cn(
        "relative flex w-full flex-col items-center overflow-hidden bg-[#faf8f5] pt-40 pb-10 text-center sm:pt-48 sm:pb-12 md:pt-56 lg:pt-64 lg:pb-14 dark:bg-[#12100e]",
        className
      )}
    >
      {/* Centered Copy Stack — exact reference proportion */}
      <div className="relative z-20 flex max-w-4xl flex-col items-center px-4 sm:px-6">
        {/* Tagline Pill */}
        <motion.div
          initial={prefersReduced ? false : "hidden"}
          animate="show"
          variants={FADE_IN_ANIMATION_VARIANTS}
          className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-stone-200/90 bg-white/85 px-4 py-1.5 text-xs font-medium text-stone-600 shadow-2xs backdrop-blur-sm sm:mb-6 sm:text-sm dark:border-stone-800 dark:bg-stone-900/80 dark:text-stone-300"
        >
          {tagline}
        </motion.div>

        {/* Bold Editorial Serif Headline (consistent site-wide typography) */}
        <motion.h1
          initial={prefersReduced ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08 } },
          }}
          className="font-serif text-[2.5rem] font-bold leading-[1.03] tracking-[-0.03em] text-stone-900 sm:text-6xl md:text-7xl lg:text-[5.25rem] dark:text-[#f5f0e8]"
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

        {/* Concise Description */}
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 max-w-xl text-sm leading-relaxed text-stone-500 sm:mt-5 sm:text-base md:text-lg dark:text-stone-400"
        >
          {description}
        </motion.p>

        {/* Single Prominent Overlapping CTA Pill (floats over the tilted cards!) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30 mt-8 -mb-9 sm:mt-10 sm:-mb-12"
        >
          {ctaHref ? (
            <motion.div
              whileHover={prefersReduced ? undefined : { scale: 1.05 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            >
              <Link href={ctaHref} className={ctaClasses}>
                {ctaText}
              </Link>
            </motion.div>
          ) : (
            <motion.button
              type="button"
              onClick={onCtaClick}
              whileHover={prefersReduced ? undefined : { scale: 1.05 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              className={ctaClasses}
            >
              {ctaText}
            </motion.button>
          )}
        </motion.div>
      </div>

      {/* Edge-to-Edge Tilted Portrait Image Marquee with deeper top fade */}
      {(loading || duplicatedImages.length > 0) && (
        <div className="cp-marquee relative z-10 w-full overflow-hidden pt-6 pb-6 sm:pt-8 sm:pb-8 [mask-image:linear-gradient(to_bottom,transparent_0%,transparent_6%,black_38%,black_90%,transparent_100%)]">
          {/* Soft white (light) / espresso (dark) top fade overlay above tilted cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-[#faf8f5] via-[#faf8f5]/80 to-transparent sm:h-36 md:h-44 dark:from-[#12100e] dark:via-[#12100e]/85"
          />
          {loading && baseImages.length === 0 ? (
            <div className="flex items-center justify-center gap-4 overflow-hidden px-4 sm:gap-5">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    transform: `rotate(${i % 2 === 0 ? -2.5 : 4}deg)`,
                  }}
                  className="cp-skeleton aspect-[3/4] h-48 shrink-0 rounded-3xl shadow-md sm:h-64 md:h-72 lg:h-80"
                />
              ))}
            </div>
          ) : (
            <div
              className="cp-marquee-track items-center gap-4 px-2 sm:gap-5 md:gap-6"
              style={{ animationDuration: "46s" }}
            >
              {duplicatedImages.map((img, index) => (
                <div
                  key={`${img.src}-${index}`}
                  style={{
                    transform: `rotate(${index % 2 === 0 ? -2.8 : 4.2}deg)`,
                  }}
                  className="relative aspect-[3/4] h-48 shrink-0 overflow-hidden rounded-3xl bg-stone-200 shadow-[0_22px_50px_-18px_rgba(20,16,12,0.38)] transition-transform duration-300 hover:scale-[1.03] hover:rotate-0 sm:h-64 md:h-72 lg:h-80 dark:bg-stone-800"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading={index < 7 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
