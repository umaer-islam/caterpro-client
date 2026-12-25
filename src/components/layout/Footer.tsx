"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileLock2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { ShimmerText } from "@/components/motion-brew/shimmer-text";
import BlurText from "@/components/react-bits/BlurText";
import CircularText from "@/components/react-bits/CircularText";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import Threads from "@/components/react-bits/Threads";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { api } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/assistant", label: "CaterPro AI", ai: true },
];

const PORTAL_LINKS = [
  { href: "/dashboard", label: "Dashboard Portal" },
  { href: "/dashboard/customer/become-manager", label: "Become a Partner" },
  { href: "/dashboard/customer/bookings", label: "Track Bookings" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

const ASSURANCES = [
  { icon: ShieldCheck, label: "Verified Catering Partners" },
  { icon: FileLock2, label: "Fixed Per-Person Pricing" },
  { icon: Utensils, label: "Immutable Menu Snapshot" },
  { icon: Lock, label: "Post-Event SSLCommerz Pay" },
];

const SOCIAL_LINKS = [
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
  {
    name: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
];

const CONTACT_EMAIL = "concierge@caterpro.bd";

export function Footer() {
  const router = useRouter();
  const lenis = useLenis();
  const prefersReduced = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveStats, setLiveStats] = useState<{
    packages: number | null;
    categories: number | null;
  }>({ packages: null, categories: null });

  // Framer Motion scroll-linked parallax for oversized footer display wordmark
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0.15, 1], [0.06, 0.2]);
  const topLineScale = useTransform(scrollYProgress, [0, 0.35], [0.12, 1]);

  // Load real live catalog counts (zero hardcoded numbers)
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.packages.search({ limit: 1 }),
      api.categories.list(),
    ]).then(([pkgRes, catRes]) => {
      if (!active) return;
      setLiveStats({
        packages:
          pkgRes.status === "fulfilled" ? pkgRes.value.pagination.total : null,
        categories: catRes.status === "fulfilled" ? catRes.value.length : null,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // GSAP ScrollTrigger staggered entrance for footer columns and assurances
  useEffect(() => {
    if (prefersReduced || !footerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-footer-col]", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-footer-grid]",
          start: "top 88%",
          once: true,
        },
      });

      gsap.from("[data-footer-trust]", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-footer-trust-row]",
          start: "top 92%",
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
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

  return (
    <footer
      ref={footerRef}
      className="relative mt-auto overflow-hidden bg-[#0e0c0a] text-[#d6cfc4]"
    >
      {/* Scroll-driven animated amber top hairline */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReduced
            ? undefined
            : { scaleX: topLineScale, transformOrigin: "50% 50%" }
        }
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-amber-500/80 to-transparent"
      />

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
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0c0a]/35 via-[#0e0c0a]/60 to-[#0e0c0a]/90"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 1. Editorial Action Band + Interactive Back-to-Top Seal */}
        <div className="flex flex-col gap-8 border-b border-[#2a241f] py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:py-16">
          <div className="max-w-2xl">
            <Badge
              tone="amber"
              className="mb-4 border border-amber-500/30 bg-amber-500/10 text-amber-200"
            >
              <Sparkles className="h-3 w-3 text-amber-400" />
              <ShinyText
                text="0% Advance Required · Verified SSLCommerz"
                color="#fde68a"
                shineColor="#ffffff"
                speed={3.4}
              />
            </Badge>

            <h2 className="font-serif text-3xl font-bold leading-[1.1] tracking-tight text-[#f5f0e8] sm:text-4xl lg:text-[2.75rem]">
              <BlurText
                text="Ready to plate your next unforgettable event?"
                animateBy="words"
                direction="top"
                delay={55}
              />
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a89f93] sm:text-base">
              Browse fixed-price multi-course menus from verified Dhaka kitchens
              or let CaterPro AI match your guest count and budget in seconds.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton
                variant="solid"
                size="md"
                strength={0.2}
                onClick={() => router.push("/packages")}
                className="rounded-xl bg-amber-600 px-5 text-[#fffaf2] shadow-[0_12px_28px_-12px_rgba(245,158,11,0.55)] hover:bg-amber-500"
              >
                Explore Menus
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => router.push("/assistant")}
                className="rounded-xl border border-[#3a322b] !bg-[#1c1815] text-[#f5f0e8] hover:!bg-[#26201c]"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                Ask CaterPro AI
              </Button>
            </div>
          </div>

          {/* Rotating React Bits CircularText Back-to-Top Control */}
          <div className="hidden shrink-0 items-center justify-center lg:flex">
            <motion.button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              className="group relative flex h-[132px] w-[132px] cursor-pointer items-center justify-center rounded-full border border-[#2f2822] bg-[#161310]/85 shadow-[0_20px_50px_-24px_rgba(217,119,6,0.45)] backdrop-blur-xs transition-colors hover:border-amber-500/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
            >
              <CircularText
                text="BACK TO TOP • CATERPRO • "
                spinDuration={18}
                onHover="speedUp"
                size={118}
                fontSize={10}
                fontWeight={700}
                letterSpacing={1}
                color="#d6cfc4"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-600/90 text-[#fffaf2] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:bg-amber-500">
                  <ArrowUp className="h-5 w-5" />
                </span>
              </CircularText>
            </motion.button>
          </div>
        </div>

        {/* 2. Main Responsive Bento Grid */}
        <div
          data-footer-grid
          className="grid gap-10 py-12 sm:py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8"
        >
          {/* Brand, Live Catalog Pulse & Socials */}
          <div data-footer-col className="lg:col-span-4">
            <Link
              href="/"
              aria-label="CaterPro Home"
              className="group inline-flex items-center"
            >
              <BrandLogo
                tone="light"
                interactive
                className="h-10 w-auto sm:h-11"
              />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#a89f93]">
              A centralized catering service management platform connecting
              event hosts with verified kitchens—transparent per-person pricing,
              live milestone tracking, and verified post-event payments.
            </p>

            {/* Live Catalog Stats (only displays real database counts) */}
            {(liveStats.packages !== null || liveStats.categories !== null) && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {liveStats.packages !== null && (
                  <Link
                    href="/packages"
                    className="inline-flex items-center gap-2 rounded-full border border-[#2f2822] bg-[#161310] px-3.5 py-1.5 text-xs font-medium text-[#d6cfc4] transition hover:border-amber-500/40 hover:text-[#f5f0e8]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    <span className="font-bold text-[#f5f0e8] tabular-nums">
                      <CountUp to={liveStats.packages} duration={1} />
                    </span>
                    live menus
                  </Link>
                )}
                {liveStats.categories !== null && (
                  <Link
                    href="/packages"
                    className="inline-flex items-center gap-2 rounded-full border border-[#2f2822] bg-[#161310] px-3.5 py-1.5 text-xs font-medium text-[#d6cfc4] transition hover:border-amber-500/40 hover:text-[#f5f0e8]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="font-bold text-[#f5f0e8] tabular-nums">
                      <CountUp to={liveStats.categories} duration={1} />
                    </span>
                    categories
                  </Link>
                )}
              </div>
            )}

            {/* Social Media Links (uses new X logo) */}
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`CaterPro on ${social.name}`}
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.05 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2e2822] bg-[#171411] text-[#b5ada2] transition-colors hover:border-amber-500/60 hover:bg-amber-500/10 hover:text-amber-300"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={social.path} />
                  </svg>
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation Links (2-column grid on mobile for clean compactness) */}
          <div
            data-footer-col
            className="grid grid-cols-2 gap-8 md:col-span-1 lg:col-span-4 lg:gap-6"
          >
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5f0e8]">
                Explore
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-1.5 text-[#a89f93] transition-colors hover:text-amber-300"
                    >
                      {item.ai && (
                        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      )}
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5f0e8]">
                Platform
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {PORTAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-1.5 text-[#a89f93] transition-colors hover:text-amber-300"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive SpotlightCard: Newsletter & Direct Concierge */}
          <div data-footer-col className="md:col-span-2 lg:col-span-4">
            <SpotlightCard
              theme="dark"
              spotlightColor="#f59e0b"
              intensity={0.18}
              borderGlow={0.5}
              className="rounded-3xl border border-[#2d2620] !bg-[#15120f] p-6 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5f0e8]">
                  Culinary Newsletter
                </h3>
                <ShimmerText
                  text="Monthly Dispatch"
                  duration={2.6}
                  className="text-[11px] font-semibold text-amber-300/80"
                />
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#a89f93]">
                Seasonal banquet drops, wedding menu ideas, and verified partner
                spotlights—zero spam.
              </p>

              <AnimatePresence mode="wait" initial={false}>
                {subscribed ? (
                  <motion.div
                    key="subscribed"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="mt-4 flex flex-col gap-2 rounded-2xl border border-emerald-700/40 bg-emerald-950/50 p-3.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      Subscribed! Thanks for joining CaterPro updates.
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubscribed(false)}
                      className="self-start text-[11px] font-medium text-emerald-300/80 underline-offset-2 transition hover:text-emerald-200 hover:underline cursor-pointer"
                    >
                      Add another email
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSubscribe}
                    className="mt-4 flex flex-col gap-2 sm:flex-row"
                  >
                    <Input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      aria-label="Newsletter email address"
                      className="h-10 flex-1 rounded-xl border-[#332b24] !bg-[#1e1a16] text-sm text-[#f5f0e8] placeholder:text-[#7f766b] focus-visible:border-amber-500 focus-visible:ring-amber-500/30"
                    />
                    <MagneticButton
                      type="submit"
                      variant="solid"
                      size="md"
                      strength={0.18}
                      className="h-10 shrink-0 rounded-xl bg-amber-600 px-4 text-sm text-[#fffaf2] hover:bg-amber-500"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Join
                    </MagneticButton>
                  </motion.form>
                )}
              </AnimatePresence>

              <Separator className="my-5 !bg-[#2b241f]" />

              {/* Direct Contact + One-Click Copy Email */}
              <ul className="space-y-2.5 text-xs text-[#b5ada2]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>House 42, Road 11, Gulshan-2, Dhaka 1212</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <a
                    href="tel:+8801711000000"
                    className="transition-colors hover:text-amber-300"
                  >
                    +880 1711-000000
                  </a>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="truncate transition-colors hover:text-amber-300"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy concierge email address"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#322b25] bg-[#1d1915] px-2 py-1 text-[10.5px] font-semibold text-[#c9c1b6] transition hover:border-amber-500/50 hover:text-amber-300"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </li>
              </ul>
            </SpotlightCard>
          </div>
        </div>

        {/* 3. Platform Assurances Row */}
        <div
          data-footer-trust-row
          className="grid grid-cols-2 gap-3 border-t border-[#26201b] py-7 lg:grid-cols-4"
        >
          {ASSURANCES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                data-footer-trust
                className="flex items-center gap-2.5 rounded-2xl border border-[#241f1b] bg-[#14110e]/80 px-3.5 py-2.5 text-xs font-medium text-[#b9b0a4]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="leading-snug">{item.label}</span>
              </div>
            );
          })}
        </div>

        {/* 4. Giant Scroll-Linked Editorial Wordmark */}
        <div
          aria-hidden="true"
          className="relative flex select-none items-center justify-center overflow-hidden pt-4 pb-2"
        >
          <motion.div
            style={
              prefersReduced
                ? { opacity: 0.14 }
                : { y: wordmarkY, opacity: wordmarkOpacity }
            }
            className="flex items-center gap-4 text-[#f5f0e8] sm:gap-6"
          >
            <BrandIcon
              tone="light"
              className="hidden h-[clamp(3.2rem,9vw,7.5rem)] w-auto opacity-85 sm:block"
            />
            <span className="font-serif text-[clamp(3.2rem,14.5vw,12.5rem)] font-bold leading-[0.86] tracking-[-0.04em]">
              CaterPro
            </span>
          </motion.div>
        </div>

        {/* 5. Bottom Legal & Status Bar */}
        <div className="flex flex-col gap-4 border-t border-[#26201b] py-6 text-xs text-[#8f867b] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              © {new Date().getFullYear()} CaterPro – Catering Service
              Management Platform. All rights reserved.
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a241f] bg-[#161310] px-2.5 py-0.5 text-[11px] font-medium text-[#b5ada2]">
              <span className="relative flex h-1.5 w-1.5">
                {!prefersReduced && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Platform Live
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link href="/about" className="transition-colors hover:text-[#f5f0e8]">
              About
            </Link>
            <Link href="/packages" className="transition-colors hover:text-[#f5f0e8]">
              Services
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#f5f0e8]">
              Contact
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-amber-400 transition-colors hover:text-amber-300 lg:hidden"
            >
              Top
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
