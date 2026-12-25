"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

/**
 * Switches theme with a silky 60fps circular View Transition reveal
 * originating from the exact click position. Gracefully falls back on
 * older browsers or when prefers-reduced-motion is enabled.
 */
function transitionTheme(
  nextTheme: string,
  setTheme: (theme: string) => void,
  event?: MouseEvent<HTMLButtonElement>
) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const doc = typeof document !== "undefined" ? (document as DocumentWithVT) : null;

  if (!doc || typeof doc.startViewTransition !== "function" || prefersReduced) {
    setTheme(nextTheme);
    return;
  }

  const x = event ? event.clientX : window.innerWidth / 2;
  const y = event ? event.clientY : window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Freeze per-element CSS color transitions during the GPU ripple so zero
  // elements lag behind the expanding circle.
  doc.documentElement.classList.add("cp-theme-switching");

  const transition = doc.startViewTransition(() => {
    flushSync(() => {
      setTheme(nextTheme);
    });
  });

  transition.ready
    .then(() => {
      doc.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 460,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});

  transition.finished
    .finally(() => {
      doc.documentElement.classList.remove("cp-theme-switching");
    })
    .catch(() => {});
}

export function ThemeToggle({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "segmented";
  className?: string;
}) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (variant === "segmented") {
    const options = [
      { id: "light", label: "Light", icon: Sun },
      { id: "dark", label: "Dark", icon: Moon },
      { id: "system", label: "Auto", icon: Monitor },
    ] as const;

    return (
      <div
        role="group"
        aria-label="Theme preference"
        className={cn(
          "inline-flex items-center rounded-xl border border-stone-200 bg-stone-100/90 p-1 shadow-xs",
          className
        )}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = mounted && theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={(e) => {
                if (theme !== opt.id) transitionTheme(opt.id, setTheme, e);
              }}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer",
                active ? "text-amber-900" : "text-stone-600 hover:text-stone-900"
              )}
            >
              {active && (
                <motion.span
                  layoutId="theme-toggle-pill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      whileHover={{ scale: 1.06 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      onClick={(e) => transitionTheme(isDark ? "light" : "dark", setTheme, e)}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-700 shadow-xs transition-colors hover:border-amber-400 hover:text-amber-700 cursor-pointer",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={{ y: 12, opacity: 0, rotate: -60, scale: 0.7 }}
            animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
            exit={{ y: -12, opacity: 0, rotate: 60, scale: 0.7 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex"
          >
            <Sun className="h-4 w-4 text-amber-400" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ y: 12, opacity: 0, rotate: 60, scale: 0.7 }}
            animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
            exit={{ y: -12, opacity: 0, rotate: -60, scale: 0.7 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex"
          >
            <Moon className="h-4 w-4 text-stone-700" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
