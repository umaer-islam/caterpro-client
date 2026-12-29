"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, CheckCircle2, Copy, Loader2, Send } from "lucide-react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import CircularText from "@/components/react-bits/CircularText";
import Threads from "@/components/react-bits/Threads";
import {
  Wordmark,
  useFooterClock,
} from "@/components/ui/prestige-footer-wordmark";
import { api } from "@/lib/api";

type NavItem = {
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
};

type NavGroup = {
  title: string;
  links: NavItem[];
};

const EXPLORE_LINKS: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/assistant", label: "CaterPro AI", badge: "AI" },
];

const PLATFORM_LINKS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard Portal" },
  { href: "/dashboard/customer/become-manager", label: "Become a Partner" },
  { href: "/dashboard/customer/bookings", label: "Track Bookings" },
  { href: "/dashboard/customer/support", label: "Support Center" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

const SOCIAL_LINKS = [
  {
    name: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    path: "M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4Z",
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    path: "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    path: "M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 0 0 3.3 4.97c0 1.08.87 1.97 1.95 1.97a1.97 1.97 0 0 0 1.97-1.97A1.97 1.97 0 0 0 5.25 3ZM20.44 13.42c0-3.36-1.8-5.17-4.43-5.17-1.94 0-2.96 1.07-3.47 1.88V8.5H9.26V20h3.38v-6.1c0-1.6.3-3.15 2.28-3.15 1.95 0 1.98 1.82 1.98 3.25V20h3.54v-6.58Z",
  },
];

const CONTACT_EMAIL = "concierge@caterpro.bd";

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c0a]";

export function Footer() {
  const lenis = useLenis();
  const prefersReduced = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const dhakaTime = useFooterClock("Asia/Dhaka");

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeState, setSubscribeState] = useState<
    "idle" | "subscribed" | "already"
  >("idle");
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveCategories, setLiveCategories] = useState<
    { id: string; name: string }[]
  >([]);

  // Dynamically load published categories for the Services column (zero hardcoded categories)
  useEffect(() => {
    let active = true;
    api.categories
      .list()
      .then((list) => {
        if (!active || !Array.isArray(list)) return;
        setLiveCategories(
          list.slice(0, 5).map((cat) => ({ id: cat._id, name: cat.name })),
        );
      })
      .catch(() => {
        // Silently keep footer minimal if catalog API is temporarily unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || subscribing) return;
    setSubscribing(true);
    setSubscribeError(null);
    try {
      const res = await api.newsletter.subscribe({
        email: cleaned,
        source: "footer",
      });
      setSubscribeState(res.alreadySubscribed ? "already" : "subscribed");
      setNewsletterEmail("");
    } catch (err) {
      setSubscribeError(
        err instanceof Error
          ? err.message
          : "Could not subscribe right now. Please try again."
      );
    } finally {
      setSubscribing(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: Boolean(prefersReduced), duration: 1.1 });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const navGroups: NavGroup[] = [
    { title: "Explore", links: EXPLORE_LINKS },
    { title: "Platform", links: PLATFORM_LINKS },
    ...(liveCategories.length > 0
      ? [
          {
            title: "Categories",
            links: liveCategories.map((cat) => ({
              label: cat.name,
              href: `/packages?category=${encodeURIComponent(cat.id)}`,
            })),
          },
        ]
      : [
          {
            title: "Services",
            links: [
              { label: "All Menus", href: "/packages" },
              { label: "Compare Packages", href: "/packages" },
              { label: "AI Planner", href: "/assistant", badge: "AI" },
            ],
          },
        ]),
  ];

  return (
    <footer
      ref={footerRef}
      className="relative mt-auto w-full overflow-hidden rounded-t-[2rem] border-t border-[#2a241f] bg-[#0e0c0a] font-sans text-[#f5f0e8] [--footer-accent:#f59e0b] sm:rounded-t-[2.75rem] lg:rounded-t-[3.5rem]"
    >
      {/* React Bits Threads WebGL2 ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65"
      >
        <Threads
          color="#52525b"
          accentColor="#d97706"
          lineCount={90}
          thickness={0.6}
          softness={1.3}
          amplitude={1.7}
          distance={0.4}
          waves={1.05}
          speed={0.6}
          split={0.04}
          fray={0.5}
          angle={25}
          taper={0.85}
          brightness={1.4}
          parting={0}
          enableMouseInteraction={true}
          fade={0.18}
          opacity={1}
          paused={Boolean(prefersReduced)}
        />
      </div>

      {/* Soft gradient scrim keeping footer typography crisp over Threads */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0c0a]/35 via-[#0e0c0a]/62 to-[#0e0c0a]/92"
      />

      {/* Main Content Container (Prestige Footer Wordmark structure) */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)_auto] lg:gap-12">
          {/* Left: Brand, Tagline, Minimal Newsletter & Social Icons */}
          <div className="flex flex-col items-start">
            <Link
              href="/"
              aria-label="CaterPro Home"
              className={`inline-flex items-center rounded-md ${FOCUS_RING}`}
            >
              <BrandLogo tone="light" interactive className="h-11 w-auto sm:h-12" />
            </Link>

            <p className="mt-4 max-w-[34ch] text-[14px] leading-[1.6] text-pretty text-[#d6cfc4]/65">
              Centralized catering management connecting event hosts with
              verified kitchens—fixed per-person pricing and post-event
              SSLCommerz payments.
            </p>

            {/* Inline Newsletter (persisted to MongoDB & sent to Admin panel) */}
            <div className="mt-6 w-full max-w-[300px]">
              <AnimatePresence mode="wait" initial={false}>
                {subscribeState !== "idle" ? (
                  <motion.div
                    key="subscribed"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-between gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-2 text-[12px] text-emerald-300"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      {subscribeState === "already"
                        ? "You're already subscribed"
                        : "Subscribed to CaterPro updates"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSubscribeState("idle");
                        setSubscribeError(null);
                      }}
                      className="cursor-pointer text-[11px] font-medium text-emerald-200/80 underline-offset-2 hover:text-emerald-100 hover:underline"
                    >
                      Add more
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form-wrap"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <form
                      onSubmit={(e) => void handleSubscribe(e)}
                      className="flex items-center gap-1.5 rounded-full border border-[#302923] bg-[#161310]/80 p-1 pl-3.5 backdrop-blur-xs transition-colors focus-within:border-amber-500/60"
                    >
                      <input
                        type="email"
                        required
                        disabled={subscribing}
                        value={newsletterEmail}
                        onChange={(e) => {
                          setNewsletterEmail(e.target.value);
                          if (subscribeError) setSubscribeError(null);
                        }}
                        placeholder="Newsletter email..."
                        aria-label="Newsletter email address"
                        className="w-full min-w-0 bg-transparent text-[13px] text-[#f5f0e8] placeholder:text-[#8f867b] focus:outline-none disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={subscribing}
                        aria-label="Subscribe to newsletter"
                        className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-amber-600 px-3 text-[12px] font-medium text-[#fffaf2] transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-70 ${FOCUS_RING}`}
                      >
                        {subscribing ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <>
                            Join
                            <Send className="size-3" />
                          </>
                        )}
                      </button>
                    </form>
                    {subscribeError && (
                      <p
                        role="alert"
                        className="mt-1.5 pl-3 text-[11.5px] text-rose-400"
                      >
                        {subscribeError}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quiet Rounded-Full Social Links (new X logo) */}
            <ul className="-mx-1.5 mt-5 flex items-center gap-0.5">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.name}
                    className={`grid size-8 place-items-center rounded-full text-[#d6cfc4]/55 transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#f5f0e8] ${FOCUS_RING}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 fill-current"
                      aria-hidden="true"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Center: Clean 4-Column Navigation + Contact */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.25fr)]"
          >
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="text-[13px] font-medium text-[#f5f0e8]">
                  {group.title}
                </p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className={`group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-[#d6cfc4]/60 transition-colors duration-150 hover:text-[#f5f0e8] ${FOCUS_RING}`}
                      >
                        <span>{link.label}</span>
                        {link.external ? (
                          <ArrowUpRight className="size-3 opacity-50 transition-[opacity,transform] duration-200 group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100" />
                        ) : null}
                        {link.badge ? (
                          <span className="rounded-full bg-amber-500/15 px-1.5 text-[10.5px] leading-[18px] font-medium text-amber-400">
                            {link.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* 4th Column: Contact */}
            <div>
              <p className="text-[13px] font-medium text-[#f5f0e8]">Contact</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px] text-[#d6cfc4]/60">
                <li className="leading-snug">
                  House 42, Road 11
                  <br />
                  Gulshan-2, Dhaka 1212
                </li>
                <li>
                  <a
                    href="tel:+8801711000000"
                    className={`rounded-sm transition-colors duration-150 hover:text-[#f5f0e8] ${FOCUS_RING}`}
                  >
                    +880 1711-000000
                  </a>
                </li>
                <li className="flex min-w-0 items-center gap-1.5">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className={`min-w-0 truncate rounded-sm transition-colors duration-150 hover:text-[#f5f0e8] ${FOCUS_RING}`}
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy concierge email address"
                    title={copiedEmail ? "Copied" : "Copy email"}
                    className={`inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#d6cfc4]/50 transition-colors hover:bg-white/[0.06] hover:text-amber-300 ${FOCUS_RING}`}
                  >
                    {copiedEmail ? (
                      <Check className="size-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </li>
              </ul>
            </div>
          </nav>

          {/* Right: Current Rotating CircularText Back-to-Top Button (Desktop) */}
          <div className="hidden shrink-0 items-start justify-end lg:flex">
            <motion.button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              className={`group relative flex h-[126px] w-[126px] cursor-pointer items-center justify-center rounded-full border border-[#2f2822] bg-[#161310]/85 shadow-[0_20px_50px_-24px_rgba(217,119,6,0.45)] backdrop-blur-xs transition-colors hover:border-amber-500/50 ${FOCUS_RING}`}
            >
              <CircularText
                text="BACK TO TOP • CATERPRO • "
                spinDuration={18}
                onHover="speedUp"
                size={112}
                fontSize={10}
                fontWeight={700}
                letterSpacing={1}
                color="#d6cfc4"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-600/90 text-[#fffaf2] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:bg-amber-500">
                  <ArrowUp className="size-5" />
                </span>
              </CircularText>
            </motion.button>
          </div>
        </div>

        {/* Bottom Metadata, Developer Credential & Status Bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[#2a241f] py-5 text-[12.5px] text-[#d6cfc4]/55 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
            <span aria-hidden="true" className="hidden text-[#473d34] sm:inline">
              ·
            </span>
            <p
              itemScope
              itemType="https://schema.org/Person"
              itemID="https://umaerislam.com/#person"
              className="inline-flex items-center gap-1.5"
            >
              <span>Developed by</span>
              <a
                href="https://umaerislam.com"
                target="_blank"
                rel="author external noopener noreferrer"
                itemProp="url"
                title="Umaer Islam — Full-Stack Developer & Creator of CaterPro (umaerislam.com)"
                className={`group inline-flex items-center gap-1 rounded-sm font-medium text-[#f5f0e8]/85 transition-colors duration-150 hover:text-amber-400 ${FOCUS_RING}`}
              >
                <span itemProp="name">Umaer Islam</span>
                <span className="text-[11.5px] font-normal text-[#d6cfc4]/50 transition-colors group-hover:text-amber-400/80">
                  (umaerislam.com)
                </span>
                <ArrowUpRight className="size-3 opacity-60 transition-[opacity,transform] duration-200 group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100" />
              </a>
              <meta itemProp="jobTitle" content="Full-Stack Developer" />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <span className="relative flex size-1.5">
                {!prefersReduced && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              Status: <span className="text-[#f5f0e8]/80">operational</span>
            </span>
            <span className="tabular-nums" suppressHydrationWarning>
              Dhaka{dhakaTime ? ` ${dhakaTime}` : ""}
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-[#d6cfc4]/70 transition-colors hover:text-[#f5f0e8] lg:hidden ${FOCUS_RING}`}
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

      {/* Edge-to-Edge Pointer-Lit Brand Wordmark with smooth vertical fade */}
      <div
        className="relative z-10 px-2 sm:px-4"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 28%, rgba(0, 0, 0, 0.72) 52%, rgba(0, 0, 0, 0.32) 76%, rgba(0, 0, 0, 0.06) 92%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 28%, rgba(0, 0, 0, 0.72) 52%, rgba(0, 0, 0, 0.32) 76%, rgba(0, 0, 0, 0.06) 92%, transparent 100%)",
        }}
      >
        <Wordmark
          text="CaterPro"
          inkColor="#f5f0e8"
          accentColor="#f59e0b"
        />
      </div>

      {/* Seamless multi-stop eased bottom gradient (no backdrop-filter seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[clamp(4.5rem,9vw,7.5rem)]"
        style={{
          backgroundImage:
            "linear-gradient(to top, rgba(14, 12, 10, 0.96) 0%, rgba(14, 12, 10, 0.8) 18%, rgba(14, 12, 10, 0.56) 38%, rgba(14, 12, 10, 0.32) 58%, rgba(14, 12, 10, 0.13) 76%, rgba(14, 12, 10, 0.03) 90%, rgba(14, 12, 10, 0) 100%)",
        }}
      />
    </footer>
  );
}
