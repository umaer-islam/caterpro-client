"use client";

import gsap from "gsap";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * GSAP-powered smooth route entrance transition.
 * Clears transform/opacity right after completion so position:fixed
 * modals, sticky headers, and chat widgets are never trapped in a
 * transformed containing block.
 */
export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const tween = gsap.fromTo(
      el,
      { opacity: 0.01, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.38,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );

    return () => {
      tween.kill();
    };
  }, [pathname]);

  return (
    <div ref={ref} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
