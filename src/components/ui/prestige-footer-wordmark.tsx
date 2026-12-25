"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The Prestige UI mark: a hexagonal P ribbon around a small shaded cube,
 * drawn inline so it needs no image files. Ink in light mode, slate in dark;
 * `tone="ink"` keeps the ink colors for marks that sit on white in any theme.
 */
function BrandMark({
  className,
  tone = "auto",
}: {
  className?: string;
  tone?: "auto" | "ink";
}) {
  const dark = tone === "auto";
  return (
    <svg
      viewBox="245 214 764 764"
      className={cn("size-6 shrink-0", className)}
      aria-hidden
    >
      <path
        d="M626 222 961 414V772L622 975 519 917V780L628 835 838 712V481L628 357 413 481V866L292 798V414Z"
        strokeWidth="14"
        strokeLinejoin="round"
        className={cn(
          "fill-[#1b1d23] stroke-[#1b1d23]",
          dark && "dark:fill-[#8fa2c3] dark:stroke-[#8fa2c3]",
        )}
      />
      <path
        d="M627 478 734 539 627 600 520 539Z"
        className={cn("fill-[#9497a3]", dark && "dark:fill-[#e6e8f8]")}
      />
      <path
        d="M520 539 627 600V720L520 659Z"
        className={cn("fill-[#565865]", dark && "dark:fill-[#bcc0e0]")}
      />
      <path
        d="M627 600 734 539V659L627 720Z"
        className={cn("fill-[#2c2e36]", dark && "dark:fill-[#a5a8c7]")}
      />
    </svg>
  );
}

export { BrandMark };

/** Strong ease-out: responds at once, lands softly. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** One accent for meaning only. Retint by overriding --footer-accent. */
export const accentVars =
  "[--footer-accent:#d97706] dark:[--footer-accent:#f59e0b]";

/** The focus ring every control in the family shares. */
export const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--footer-accent)_45%,transparent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const preventPlaceholder = (
  event: React.MouseEvent<HTMLAnchorElement>,
) => {
  if (event.currentTarget.getAttribute("href") === "#") event.preventDefault();
};

export type FooterLink = {
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
};
export type FooterGroup = { title: string; links: FooterLink[] };

export const defaultGroups: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Components", href: "#" },
      { label: "Blocks", href: "#" },
      { label: "Templates", href: "#", badge: "New" },
      { label: "Pricing", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Installation", href: "#" },
      { label: "Design guide", href: "#" },
      { label: "Showcase", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "License", href: "#" },
    ],
  },
];

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M5 11 11 5M6 5h5v5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A footer link: quiet by default, full ink on hover, optional badge. */
export function FooterAnchor({
  link,
  className,
}: {
  link: FooterLink;
  className?: string;
}) {
  return (
    <a
      href={link.href}
      onClick={preventPlaceholder}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-foreground/60 transition-colors duration-150 hover:text-foreground",
        ring,
        className,
      )}
    >
      {link.label}
      {link.external ? (
        <ArrowUpRight className="size-3 opacity-50 transition-[opacity,transform] duration-200 group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100" />
      ) : null}
      {link.badge ? (
        <span className="rounded-full bg-[color-mix(in_oklab,var(--footer-accent)_14%,transparent)] px-1.5 text-[10.5px] leading-[18px] font-medium text-[var(--footer-accent)]">
          {link.badge}
        </span>
      ) : null}
    </a>
  );
}

const socialIcons = {
  X: (
    <path d="M13.6 10.4 20.2 3h-1.9l-5.5 6.2L8.4 3H3.5l7 9.9L3.5 21h1.9l6-6.8 4.8 6.8h4.9l-7.5-10.6Zm-2.4 2.9-.7-1-5.5-7.7h2.4l4.4 6.2.7 1 5.8 8.1h-2.4l-4.7-6.6Z" />
  ),
  GitHub: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.1-1.47-1.1-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  ),
  LinkedIn: (
    <path d="M6.5 9.5H4V20h2.5V9.5ZM5.2 4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM20 20h-2.5v-5.4c0-1.6-.6-2.5-1.8-2.5-1 0-1.5.7-1.7 1.4-.1.2-.1.6-.1.9V20h-2.5V9.5H14v1.7c.4-.7 1.3-1.9 3.2-1.9 2.3 0 4 1.5 4 4.8V20Z" />
  ),
  YouTube: (
    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
  ),
} as const;

export type SocialName = keyof typeof socialIcons;

/** Icon-only social links with real labels and a generous hit area. */
export function SocialLinks({
  names = ["X", "GitHub", "LinkedIn", "YouTube"],
  className,
}: {
  names?: SocialName[];
  className?: string;
}) {
  return (
    <ul className={cn("-mx-1.5 flex items-center", className)}>
      {names.map((name) => (
        <li key={name}>
          <a
            href="#"
            onClick={preventPlaceholder}
            aria-label={name}
            className={cn(
              "grid size-8 place-items-center rounded-full text-foreground/50 transition-colors duration-150 hover:bg-foreground/[0.05] hover:text-foreground",
              ring,
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="currentColor"
              aria-hidden
            >
              {socialIcons[name]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The element that actually scrolls this node: a pane, or the window. */
export function scrollParent(node: HTMLElement | null): HTMLElement | Window {
  let el = node?.parentElement ?? null;
  while (el && el !== document.body) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return window;
}

/** Smoothly returns whatever scrolls this footer to the top. */
export function scrollToTop(node: HTMLElement | null) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollParent(node).scrollTo({
    top: 0,
    behavior: reduce ? "auto" : "smooth",
  });
}

type FooterWordmarkProps = {
  brand?: string;
  tagline?: string;
  groups?: FooterGroup[];
  /** IANA time zone for the live clock in the bottom bar. */
  timeZone?: string;
  city?: string;
  className?: string;
};

const minuteStore = {
  subscribe(callback: () => void) {
    const id = window.setInterval(callback, 15_000);
    return () => window.clearInterval(id);
  },
};

export function useFooterClock(timeZone: string) {
  return React.useSyncExternalStore(
    minuteStore.subscribe,
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone,
      }).format(new Date()),
    () => "",
  );
}

/**
 * The brand name set edge to edge. Its size is solved from the measured
 * width, so it fills the row exactly at any screen size, and a soft light
 * follows the pointer across the letters.
 */
export function Wordmark({
  text,
  inkColor = "var(--foreground)",
  accentColor = "var(--footer-accent)",
  className,
}: {
  text: string;
  inkColor?: string;
  accentColor?: string;
  className?: string;
}) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure) return;
    const fit = () => {
      const natural = measure.getBoundingClientRect().width + 6.5;
      if (natural <= 6.5) return;
      const size = (box.clientWidth / natural) * 100;
      box.style.setProperty("--wordmark-size", `${size}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(box);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [text]);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--wx",
      `${event.clientX - box.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--wy",
      `${event.clientY - box.top}px`,
    );
  };

  const letters =
    "block whitespace-nowrap text-center font-semibold leading-[0.82] tracking-[-0.06em] [font-size:var(--wordmark-size,18vw)]";

  return (
    <div
      ref={boxRef}
      aria-hidden
      onPointerMove={move}
      className={cn(
        "group/wm relative overflow-hidden select-none [--wx:50%] [--wy:0px]",
        className,
      )}
      style={{ height: "calc(var(--wordmark-size, 18vw) * 0.72)" }}
    >
      <span
        ref={measureRef}
        className="invisible absolute top-0 left-0 font-semibold tracking-[-0.06em] whitespace-nowrap [font-size:100px]"
      >
        {text}
      </span>
      <div
        className={cn(
          "pt-[0.06em] transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none [font-size:var(--wordmark-size,18vw)]",
          shown ? "translate-y-0 opacity-100" : "translate-y-[18%] opacity-0",
        )}
      >
        <div className="relative">
          {/* Resting ink: fades down cleanly into the surface. */}
          <span
            className={cn(letters, "bg-clip-text text-transparent")}
            style={{
              backgroundImage: `linear-gradient(to bottom, color-mix(in oklab, ${inkColor} 18%, transparent), color-mix(in oklab, ${inkColor} 3%, transparent) 88%)`,
            }}
          >
            {text}
          </span>
          {/* Lit copy, revealed only around the pointer. */}
          <span
            className={cn(
              letters,
              "pointer-events-none absolute inset-0 bg-clip-text text-transparent opacity-0 transition-opacity duration-500 group-hover/wm:opacity-100 motion-reduce:hidden",
            )}
            style={{
              backgroundImage: `linear-gradient(to bottom, color-mix(in oklab, ${inkColor} 68%, transparent), color-mix(in oklab, ${accentColor} 50%, transparent) 92%)`,
              WebkitMaskImage:
                "radial-gradient(260px circle at var(--wx) var(--wy), #000, transparent 70%)",
              maskImage:
                "radial-gradient(260px circle at var(--wx) var(--wy), #000, transparent 70%)",
            }}
          >
            {text}
          </span>
        </div>
      </div>
    </div>
  );
}

function FooterWordmark({
  brand = "Prestige UI",
  tagline = "Animated, accessible interface blocks you own as source. Copy one, or install the set.",
  groups = defaultGroups,
  timeZone = "Europe/Berlin",
  city = "Berlin",
  className,
}: FooterWordmarkProps) {
  const footerRef = React.useRef<HTMLElement>(null);
  const time = useFooterClock(timeZone);

  return (
    <footer
      ref={footerRef}
      className={cn(
        "w-full overflow-hidden border-t border-border bg-background font-sans text-foreground",
        accentVars,
        className,
      )}
    >
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div className="flex flex-col items-start">
            <a
              href="#"
              onClick={preventPlaceholder}
              className={cn(
                "inline-flex items-center gap-2.5 rounded-md text-[16px] font-semibold tracking-[-0.02em]",
                ring,
              )}
            >
              <BrandMark className="size-7" />
              {brand}
            </a>
            <p className="mt-4 max-w-[34ch] text-[14px] leading-[1.6] text-pretty text-foreground/60">
              {tagline}
            </p>
            <SocialLinks className="mt-6" />
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4"
          >
            {groups.map((group) => (
              <div key={group.title}>
                <p className="text-[13px] font-medium">{group.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border py-5 text-[12.5px] text-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {brand}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#"
              onClick={preventPlaceholder}
              className={cn(
                "rounded-sm transition-colors hover:text-foreground",
                ring,
              )}
            >
              Status: <span className="text-foreground/75">operational</span>
            </a>
            <span className="tabular-nums" suppressHydrationWarning>
              {city}
              {time ? ` ${time}` : ""}
            </span>
            <button
              type="button"
              onClick={() => scrollToTop(footerRef.current)}
              className={cn(
                "group inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-foreground/60 transition-colors hover:text-foreground",
                ring,
              )}
            >
              Back to top
              <ArrowUp
                className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="px-2 sm:px-4">
        <Wordmark text={brand} />
      </div>
    </footer>
  );
}

export { FooterWordmark, type FooterWordmarkProps };

export default FooterWordmark;
