"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LifeBuoy,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import { type BlurAccordionItem } from "@/components/motion-brew/blur-accordion";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import Aurora from "@/components/react-bits/Aurora";
import BlurText from "@/components/react-bits/BlurText";
import CircularText from "@/components/react-bits/CircularText";
import ClickSpark from "@/components/react-bits/ClickSpark";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { CaterProFaq } from "@/components/shared/CaterProFaq";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

type TopicId = "booking" | "partnership" | "billing" | "feedback";

const TOPIC_TABS: Array<{ id: TopicId; label: string }> = [
  { id: "booking", label: "Booking" },
  { id: "partnership", label: "Partnership" },
  { id: "billing", label: "Billing" },
  { id: "feedback", label: "Feedback" },
];

const TOPIC_META: Record<
  TopicId,
  {
    label: string;
    helper: string;
    placeholder: string;
    email: string;
  }
> = {
  booking: {
    label: "Event Booking Inquiry",
    helper:
      "Share your target date, guest count, and cuisine preferences—our coordinators will point you to matching published menus.",
    placeholder:
      "Tell us about your venue area, preferred courses, dietary requirements, or timing...",
    email: "concierge@caterpro.bd",
  },
  partnership: {
    label: "Catering Manager Partnership",
    helper:
      "Kitchens join CaterPro as Customer accounts first, then submit the structured manager application for admin review.",
    placeholder:
      "Describe your catering brand, service capacity, specialty cuisines, and Dhaka coverage...",
    email: "partners@caterpro.bd",
  },
  billing: {
    label: "Payment & Billing Support",
    helper:
      "Remember: payment via SSLCommerz unlocks strictly after your catering manager marks the event Completed.",
    placeholder:
      "Include your booking code (e.g. CP-...) or transaction ID so our billing desk can assist faster...",
    email: "concierge@caterpro.bd",
  },
  feedback: {
    label: "Platform Feedback",
    helper:
      "Suggestions, bug reports, or accessibility notes go straight to the CaterPro product team.",
    placeholder: "Share what worked well or what we can make smoother...",
    email: "concierge@caterpro.bd",
  },
};

const COVERAGE_ZONES = [
  "Gulshan",
  "Banani",
  "Baridhara",
  "Bashundhara",
  "Dhanmondi",
  "Uttara",
  "Mirpur",
  "Mohakhali",
];

const RESPONSE_STEPS = [
  {
    step: "01",
    title: "Send your inquiry",
    desc: "Pick a topic, share your event context or question, and get an instant reference summary.",
  },
  {
    step: "02",
    title: "Coordinator review",
    desc: "Our Gulshan-2 hospitality desk routes booking, onboarding, or SSLCommerz billing queries to the right owner.",
  },
  {
    step: "03",
    title: "Clear next step",
    desc: "Receive verified menu recommendations, onboarding guidance, or a direct reply inside one business day.",
  },
];

const CONTACT_FAQS: BlurAccordionItem[] = [
  {
    id: "faq-payment",
    title: "When do I pay for a confirmed catering booking?",
    content:
      "Never in advance. You pay the fixed total amount via SSLCommerz only after your catering manager completes the event and marks the booking Completed.",
  },
  {
    id: "faq-manager",
    title: "How can my catering business join CaterPro as a Manager?",
    content:
      "Register a standard Customer account, then complete the short Become a Manager application from your dashboard. Admins are notified immediately and approve or reply with feedback.",
  },
  {
    id: "faq-cancel",
    title: "Can I cancel a booking request after submitting it?",
    content:
      "Yes — any booking in Pending status can be cancelled directly from your Customer Dashboard or Booking Details page before manager confirmation.",
  },
  {
    id: "faq-support",
    title: "What is the fastest way to get help with an active booking?",
    content:
      "Signed-in customers and managers can open a tracked Support Ticket from their Dashboard for direct Admin replies, escalations, and real-time notification alerts.",
  },
  {
    id: "faq-ai",
    title: "Can I get menu and budget suggestions immediately?",
    content:
      "Yes — CaterPro AI reads live published MongoDB packages to compare options, calculate exact per-person totals, and answer booking questions 24/7.",
  },
];

function getDhakaStatus(): { time: string; isOpen: boolean; note: string } {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const dayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
  }).format(now);

  const hour24 = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      hour12: false,
    }).format(now)
  );

  const isFriday = dayStr === "Fri";
  const isOpen = isFriday ? hour24 >= 14 && hour24 < 21 : hour24 >= 9 && hour24 < 21;
  const note = isOpen
    ? isFriday
      ? "Emergency desk open"
      : "Concierge desk open"
    : "After hours · replies next slot";

  return { time, isOpen, note };
}

const clockStore = {
  subscribe(cb: () => void) {
    const id = window.setInterval(cb, 30_000);
    return () => window.clearInterval(id);
  },
};

const emptySubscribe = () => () => {};

interface SubmittedReceipt {
  refCode: string;
  name: string;
  email: string;
  topicLabel: string;
  eventDate?: string;
  guests?: string;
  message: string;
  sentAt: string;
}

export function ContactClient() {
  const { resolvedTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();
  const rootRef = useRef<HTMLDivElement>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const dhakaClock = useSyncExternalStore(
    clockStore.subscribe,
    () => {
      const s = getDhakaStatus();
      return `${s.time}|${s.isOpen ? "1" : "0"}|${s.note}`;
    },
    () => ""
  );
  const [dhakaTime, dhakaOpenFlag, dhakaNote] = dhakaClock
    ? dhakaClock.split("|")
    : ["", "1", "Concierge desk"];
  const isDark = mounted && resolvedTheme === "dark";

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  // Form state
  const [topic, setTopic] = useState<TopicId>("booking");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeTopic = TOPIC_META[topic];

  // GSAP ScrollTrigger reveals & hero depth parallax
  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-contact-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-contact-stagger]").forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-contact-item]");
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 24, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: group,
              start: "top 85%",
              once: true,
            },
          }
        );
      });

      gsap.to("[data-contact-hero-parallax]", {
        yPercent: 16,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-contact-hero]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast(`${label} copied`, "success");
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast("Clipboard permission unavailable", "info");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedEmail = email.trim();
    const cleanedMsg = message.trim();

    if (cleanedName.length < 2) {
      showToast("Please enter your full name.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    if (cleanedMsg.length < 10) {
      showToast("Please write at least 10 characters in your message.", "error");
      return;
    }

    const parsedGuests =
      topic === "booking" && guests.trim() ? Number(guests) : undefined;

    setSubmitting(true);
    try {
      const res = await api.inquiries.submit({
        name: cleanedName,
        email: cleanedEmail,
        topic,
        eventDate: topic === "booking" && eventDate ? eventDate : undefined,
        guests:
          typeof parsedGuests === "number" && Number.isFinite(parsedGuests)
            ? Math.floor(parsedGuests)
            : undefined,
        message: cleanedMsg,
      });
      setReceipt({
        refCode: res.refCode,
        name: cleanedName,
        email: cleanedEmail,
        topicLabel: activeTopic.label,
        eventDate: topic === "booking" && eventDate ? eventDate : undefined,
        guests: topic === "booking" && guests.trim() ? guests.trim() : undefined,
        message: cleanedMsg,
        sentAt: new Intl.DateTimeFormat("en-GB", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date()),
      });
      showToast("Your message has been delivered to the CaterPro team.", "success");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Could not send your message right now. Please try again.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = useMemo(() => {
    if (!receipt) return `mailto:${activeTopic.email}`;
    const subject = encodeURIComponent(
      `[${receipt.refCode}] ${receipt.topicLabel} — ${receipt.name}`
    );
    const lines = [
      `Reference: ${receipt.refCode}`,
      `Name: ${receipt.name}`,
      `Email: ${receipt.email}`,
      `Topic: ${receipt.topicLabel}`,
      ...(receipt.eventDate ? [`Event Date: ${receipt.eventDate}`] : []),
      ...(receipt.guests ? [`Estimated Guests: ${receipt.guests}`] : []),
      "",
      receipt.message,
    ];
    return `mailto:${activeTopic.email}?subject=${subject}&body=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }, [activeTopic.email, receipt]);

  const channels = [
    {
      key: "hq",
      icon: MapPin,
      title: "Dhaka Headquarters",
      primary: "House 42, Road 11, Gulshan-2",
      secondary: "Dhaka 1212, Bangladesh",
      copyValue: "House 42, Road 11, Gulshan-2, Dhaka 1212, Bangladesh",
      actionLabel: "Open Map",
      actionHref:
        "https://www.google.com/maps/search/?api=1&query=Gulshan-2+Road+11+Dhaka+1212",
      external: true,
    },
    {
      key: "phone",
      icon: Phone,
      title: "Phone & Event Hotline",
      primary: "+880 1711-000000",
      secondary: "+880 1711-000111 (Partnerships)",
      copyValue: "+8801711000000",
      actionLabel: "Call Desk",
      actionHref: "tel:+8801711000000",
      external: false,
    },
    {
      key: "email",
      icon: Mail,
      title: "Email Concierge",
      primary: "concierge@caterpro.bd",
      secondary: "partners@caterpro.bd",
      copyValue: "concierge@caterpro.bd",
      actionLabel: "Send Email",
      actionHref: "mailto:concierge@caterpro.bd",
      external: false,
    },
    {
      key: "hours",
      icon: Clock,
      title: "Operating Hours (BST)",
      primary: "Sat – Thu: 9:00 AM – 9:00 PM",
      secondary: "Fri: 2:30 PM – 9:00 PM (Emergency)",
      copyValue: "Sat–Thu 9:00 AM–9:00 PM BST | Fri 2:30 PM–9:00 PM BST",
      actionLabel: "Live Ticket",
      actionHref: "/dashboard/customer/support",
      external: false,
    },
  ];

  const metrics = [
    { value: 0, suffix: "%", label: "Advance deposit required" },
    { value: 1, suffix: " Day", label: "Coordinator reply SLA" },
    { value: 24, suffix: "/7", label: "AI menu concierge uptime" },
    { value: 3, suffix: " Roles", label: "Unified support workflows" },
  ];

  return (
    <div
      ref={rootRef}
      className="bg-[#faf8f5] text-stone-900 dark:bg-[#12100e] dark:text-[#f5f0e8]"
    >
      {/* Top Scroll Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700"
      />

      {/* Full-Bleed Hero extending behind the transparent floating navbar */}
      <section
        data-contact-hero
        className="relative overflow-hidden border-b border-stone-200/80 bg-[#faf8f5] pt-28 pb-16 sm:pt-36 sm:pb-20 lg:pt-44 lg:pb-24 dark:border-[#2a241f] dark:bg-[#12100e]"
      >
        {/* React Bits Aurora backdrop */}
        <div
          data-contact-hero-parallax
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65 dark:opacity-50"
        >
          <Aurora
            colorStops={
              isDark
                ? ["#451a03", "#d97706", "#1c1917"]
                : ["#fde68a", "#fb923c", "#faf8f5"]
            }
            blend={0.55}
            amplitude={0.85}
            speed={0.45}
          />
        </div>

        {/* Soft vertical readability fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf8f5]/45 via-transparent to-[#faf8f5] dark:from-[#12100e]/45 dark:via-transparent dark:to-[#12100e]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          {/* Eyebrow + Live Dhaka Desk Pill */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-white/80 px-4 py-1.5 text-xs font-semibold text-amber-900 shadow-2xs backdrop-blur-sm dark:border-amber-500/30 dark:bg-[#1c1917]/80 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <ShinyText
                text="Dhaka Hospitality Concierge"
                speed={3.2}
                color={isDark ? "#fcd34d" : "#92400e"}
                shineColor={isDark ? "#ffffff" : "#f59e0b"}
              />
            </span>

            {dhakaTime && (
              <span className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white/80 px-3.5 py-1.5 font-mono text-[11px] font-medium text-stone-700 backdrop-blur-sm dark:border-[#342c24] dark:bg-[#1c1917]/80 dark:text-stone-300">
                <span className="relative flex h-2 w-2">
                  {!prefersReduced && dhakaOpenFlag === "1" && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      dhakaOpenFlag === "1" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </span>
                <span>Dhaka {dhakaTime}</span>
                <span aria-hidden="true" className="text-stone-300 dark:text-stone-600">
                  ·
                </span>
                <span className="font-sans text-[11px] font-semibold">
                  {dhakaNote}
                </span>
              </span>
            )}
          </motion.div>

          {/* Bold Geometric Headline */}
          <h1 className="mt-6 text-[2.4rem] font-extrabold leading-[1.06] tracking-[-0.04em] text-stone-900 sm:text-6xl lg:text-[4.5rem] dark:text-[#f5f0e8]">
            <BlurText
              text="Let's plan your"
              delay={55}
              animateBy="words"
              direction="bottom"
              trigger="load"
              className="justify-center"
            />
            <span className="mt-1 inline-block">
              <AnnotationText
                type="underline"
                color={isDark ? "#f59e0b" : "#d97706"}
                strokeWidth={3.5}
                delay={0.45}
              >
                <span className="text-amber-700 dark:text-amber-400">
                  next gathering.
                </span>
              </AnnotationText>
            </span>
          </h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base md:text-lg dark:text-stone-300/90"
          >
            Questions about wedding banquets, corporate menus, SSLCommerz
            post-event billing, or joining CaterPro as a verified kitchen
            partner? Reach our Gulshan-2 team or jump straight to live support.
          </motion.p>

          {/* Hero Actions */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <MagneticButton
              variant="solid"
              onClick={() =>
                document
                  .getElementById("send-message")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="h-12 rounded-full bg-amber-700 px-7 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 hover:bg-amber-800 dark:bg-amber-600 dark:text-white dark:hover:bg-amber-500"
            >
              Send an Inquiry
              <ArrowRight className="ml-1.5 inline h-4 w-4" />
            </MagneticButton>

            <Link href="/assistant">
              <Button
                variant="outline"
                size="lg"
                className="h-12 rounded-full border-stone-300/90 bg-white/80 px-6 backdrop-blur-sm dark:border-[#3a3129] dark:bg-[#1c1917]/80"
              >
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Ask CaterPro AI
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Contact Channels Grid */}
      <section
        id="channels"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div data-contact-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((item) => {
            const Icon = item.icon;
            const copied = copiedKey === item.key;
            return (
              <div key={item.key} data-contact-item>
                <SpotlightCard
                  theme={isDark ? "dark" : "light"}
                  spotlightColor={
                    isDark ? "rgba(245, 158, 11, 0.22)" : "rgba(217, 119, 6, 0.14)"
                  }
                  borderGlow={0.45}
                  className="flex h-full flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs transition hover:border-amber-400/70 dark:border-[#2e2721] dark:bg-[#171411]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(item.key, item.copyValue, item.title)
                        }
                        aria-label={`Copy ${item.title}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-200 text-stone-500 transition hover:border-amber-400 hover:text-amber-800 dark:border-[#342c24] dark:text-stone-400 dark:hover:border-amber-500/60 dark:hover:text-amber-300"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <h2 className="mt-5 text-base font-bold text-stone-900 dark:text-[#f5f0e8]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-sm font-medium text-stone-700 dark:text-stone-200">
                      {item.primary}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {item.secondary}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-stone-100 pt-3.5 dark:border-[#2a241f]">
                    {item.external ? (
                      <a
                        href={item.actionHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 transition hover:text-amber-950 dark:text-amber-400 dark:hover:text-amber-300"
                      >
                        {item.actionLabel}
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ) : (
                      <Link
                        href={item.actionHref}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 transition hover:text-amber-950 dark:text-amber-400 dark:hover:text-amber-300"
                      >
                        {item.actionLabel}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Interactive Concierge Workspace */}
      <section
        id="send-message"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Sticky Editorial & Process Column */}
          <div data-contact-reveal className="lg:sticky lg:top-28 lg:col-span-5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800 dark:text-amber-400">
              Concierge Desk
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-4xl dark:text-[#f5f0e8]">
              Clear answers, zero back-and-forth.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base dark:text-stone-300/90">
              <HighlightText
                text="Every event inquiry is routed to a hospitality coordinator with fixed per-person pricing and post-event SSLCommerz billing clarity."
                highlights={["fixed per-person pricing", "post-event SSLCommerz billing"]}
                color={isDark ? "rgba(245, 158, 11, 0.28)" : "rgba(253, 230, 138, 0.9)"}
              />
            </p>

            {/* 3-Step Response Flow */}
            <div className="mt-8 space-y-4">
              {RESPONSE_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="flex gap-4 rounded-2xl border border-stone-200/80 bg-white/80 p-4 dark:border-[#2e2721] dark:bg-[#171411]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 font-mono text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 dark:text-[#f5f0e8]">
                      {s.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Link to Real Support Ticket System */}
            <div className="mt-6 rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-orange-50/40 p-5 dark:border-amber-500/25 dark:from-[#1f1812] dark:via-[#171411] dark:to-[#171411]">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-700 text-white dark:bg-amber-600">
                  <LifeBuoy className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-stone-900 dark:text-[#f5f0e8]">
                    Have an active booking?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    Open a live Support Ticket from your dashboard for Admin
                    replies, manager escalations, and real-time bell alerts.
                  </p>
                  <Link
                    href="/dashboard/customer/support"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:underline dark:text-amber-400"
                  >
                    Open Support Center
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Inquiry Card */}
          <div data-contact-reveal className="lg:col-span-7">
            <div className="overflow-hidden rounded-[24px] border border-stone-200/85 bg-white p-6 shadow-[0_20px_60px_-34px_rgba(28,25,23,0.18)] sm:p-8 lg:p-9 dark:border-[#2a241f] dark:bg-[#171411] dark:shadow-[0_24px_64px_-34px_rgba(0,0,0,0.8)]">
              {/* Calm Modern Header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-[22px] font-bold tracking-[-0.025em] text-stone-900 sm:text-2xl dark:text-[#f5f0e8]">
                    Send a message
                  </h2>
                  <p className="mt-1 text-[13.5px] text-stone-500 dark:text-stone-400">
                    Pick a topic and share the details you have handy.
                  </p>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Replies within 1 day
                </span>
              </div>

              {/* Precision Full-Width Segmented Topic Control */}
              <div className="mt-6">
                <div
                  role="tablist"
                  aria-label="Inquiry topic"
                  className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100/90 p-1 sm:grid-cols-4 dark:bg-[#1f1a16]"
                >
                  {TOPIC_TABS.map((tab) => {
                    const active = topic === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setTopic(tab.id);
                          setReceipt(null);
                        }}
                        className={`relative flex h-9 cursor-pointer items-center justify-center rounded-lg px-2 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? "text-stone-900 dark:text-[#f5f0e8]"
                            : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="contact-topic-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(28,25,23,0.08)] dark:bg-[#2a241f]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-stone-500 dark:text-stone-400">
                  {activeTopic.helper}
                </p>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {receipt ? (
                  <motion.div
                    key="receipt"
                    initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                    className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 dark:border-emerald-500/30 dark:bg-emerald-950/25"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
                            Message Received
                          </h3>
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800 shadow-2xs dark:bg-[#171411] dark:text-emerald-300">
                            {receipt.refCode}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-200/80">
                          Saved in our Admin inbox and routed to{" "}
                          <strong>{activeTopic.email}</strong>. Our team will
                          follow up within one business day—keep your reference
                          code handy.
                        </p>

                        <dl className="mt-4 space-y-2 rounded-xl border border-emerald-200/80 bg-white/85 p-4 text-xs dark:border-emerald-500/20 dark:bg-[#171411]/85">
                          <div className="flex justify-between gap-3">
                            <dt className="text-stone-500">From</dt>
                            <dd className="text-right font-semibold text-stone-900 dark:text-stone-100">
                              {receipt.name} ({receipt.email})
                            </dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-stone-500">Topic</dt>
                            <dd className="text-right font-semibold text-stone-900 dark:text-stone-100">
                              {receipt.topicLabel}
                            </dd>
                          </div>
                          {receipt.eventDate && (
                            <div className="flex justify-between gap-3">
                              <dt className="text-stone-500">Event Date</dt>
                              <dd className="text-right font-mono text-stone-800 dark:text-stone-200">
                                {receipt.eventDate}
                              </dd>
                            </div>
                          )}
                          {receipt.guests && (
                            <div className="flex justify-between gap-3">
                              <dt className="text-stone-500">Guests</dt>
                              <dd className="text-right font-mono text-stone-800 dark:text-stone-200">
                                {receipt.guests}
                              </dd>
                            </div>
                          )}
                          <div className="border-t border-stone-100 pt-2 dark:border-[#2a241f]">
                            <dt className="text-stone-500">Message</dt>
                            <dd className="mt-1 whitespace-pre-wrap text-stone-700 dark:text-stone-300">
                              {receipt.message}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-5 flex flex-wrap gap-2.5">
                          <a href={mailtoHref}>
                            <Button size="sm">
                              <Mail className="h-4 w-4" />
                              Open in Email App
                            </Button>
                          </a>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              void handleCopy(
                                "receipt",
                                [
                                  `Reference: ${receipt.refCode}`,
                                  `Name: ${receipt.name} (${receipt.email})`,
                                  `Topic: ${receipt.topicLabel}`,
                                  ...(receipt.eventDate
                                    ? [`Event Date: ${receipt.eventDate}`]
                                    : []),
                                  ...(receipt.guests
                                    ? [`Guests: ${receipt.guests}`]
                                    : []),
                                  `Message: ${receipt.message}`,
                                ].join("\n"),
                                "Inquiry summary"
                              )
                            }
                          >
                            {copiedKey === "receipt" ? (
                              <Check className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                            Copy Summary
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setReceipt(null);
                              setName("");
                              setEmail("");
                              setEventDate("");
                              setGuests("");
                              setMessage("");
                            }}
                          >
                            Draft Another
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key={`form-${topic}`}
                    onSubmit={handleSubmit}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="mt-6 space-y-4"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-[13px] font-medium text-stone-700 dark:text-stone-200"
                        >
                          Full name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          minLength={2}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Amina Rahman"
                          className="h-11 w-full rounded-xl border border-stone-200/90 bg-stone-50/70 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-500/10 dark:border-[#342c24] dark:bg-[#12100e] dark:text-[#f5f0e8] dark:placeholder:text-stone-500 dark:focus:border-amber-500 dark:focus:bg-[#171411]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-[13px] font-medium text-stone-700 dark:text-stone-200"
                        >
                          Email address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="amina@example.com"
                          className="h-11 w-full rounded-xl border border-stone-200/90 bg-stone-50/70 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-500/10 dark:border-[#342c24] dark:bg-[#12100e] dark:text-[#f5f0e8] dark:placeholder:text-stone-500 dark:focus:border-amber-500 dark:focus:bg-[#171411]"
                        />
                      </div>
                    </div>

                    {topic === "booking" && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-[13px] font-medium text-stone-700 dark:text-stone-200">
                            Event date{" "}
                            <span className="font-normal text-stone-400 dark:text-stone-500">
                              (optional)
                            </span>
                          </label>
                          <DatePicker
                            value={eventDate}
                            onChange={setEventDate}
                            clearable
                            placeholder="Select date"
                            className="h-11 rounded-xl border-stone-200/90 bg-stone-50/70 dark:border-[#342c24] dark:bg-[#12100e]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-guests"
                            className="mb-1.5 block text-[13px] font-medium text-stone-700 dark:text-stone-200"
                          >
                            Estimated guests{" "}
                            <span className="font-normal text-stone-400 dark:text-stone-500">
                              (optional)
                            </span>
                          </label>
                          <input
                            id="contact-guests"
                            type="number"
                            min={10}
                            max={5000}
                            value={guests}
                            onChange={(e) => setGuests(e.target.value)}
                            placeholder="e.g. 150"
                            className="h-11 w-full rounded-xl border border-stone-200/90 bg-stone-50/70 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-500/10 dark:border-[#342c24] dark:bg-[#12100e] dark:text-[#f5f0e8] dark:placeholder:text-stone-500 dark:focus:border-amber-500 dark:focus:bg-[#171411]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-message"
                          className="text-[13px] font-medium text-stone-700 dark:text-stone-200"
                        >
                          Message
                        </label>
                        <span className="font-mono text-[11px] text-stone-400 tabular-nums dark:text-stone-500">
                          {message.length}/1000
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        required
                        minLength={10}
                        maxLength={1000}
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={activeTopic.placeholder}
                        className="w-full resize-none rounded-xl border border-stone-200/90 bg-stone-50/70 px-3.5 py-3 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 transition focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-500/10 dark:border-[#342c24] dark:bg-[#12100e] dark:text-[#f5f0e8] dark:placeholder:text-stone-500 dark:focus:border-amber-500 dark:focus:bg-[#171411]"
                      />
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#2a241f]">
                      <p className="inline-flex min-w-0 items-center justify-center gap-1.5 text-xs text-stone-500 sm:justify-start dark:text-stone-400">
                        <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span className="whitespace-nowrap">Routed to</span>
                        <span className="truncate font-mono font-medium text-stone-700 dark:text-stone-200">
                          {activeTopic.email}
                        </span>
                      </p>

                      <ClickSpark
                        sparkColor={isDark ? "#fbbf24" : "#d97706"}
                        sparkCount={10}
                        sparkRadius={22}
                        duration={420}
                        className="w-full sm:w-auto"
                      >
                        <Button
                          type="submit"
                          size="lg"
                          loading={submitting}
                          className="h-11 w-full shrink-0 whitespace-nowrap rounded-full px-7 text-sm font-semibold sm:w-auto"
                        >
                          <Send className="h-4 w-4" />
                          Send Message
                        </Button>
                      </ClickSpark>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          data-contact-stagger
          className="grid grid-cols-2 gap-4 rounded-3xl border border-stone-200/80 bg-white/80 p-6 sm:p-8 lg:grid-cols-4 dark:border-[#2e2721] dark:bg-[#171411]"
        >
          {metrics.map((m) => (
            <div key={m.label} data-contact-item className="text-center">
              <p className="text-3xl font-extrabold tracking-tight text-amber-700 tabular-nums sm:text-4xl dark:text-amber-400">
                <CountUp to={m.value} duration={1.1} />
                {m.suffix}
              </p>
              <p className="mt-1 text-xs font-medium text-stone-500 sm:text-sm dark:text-stone-400">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Architectural Dhaka Studio & Service Coverage Card */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          data-contact-reveal
          className="relative overflow-hidden rounded-[2rem] border border-stone-200/90 bg-white p-6 sm:p-10 lg:p-12 dark:border-[#2e2721] dark:bg-[#171411]"
        >
          {/* Subtle Blueprint Grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(217,119,6,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,119,6,0.16) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage:
                "radial-gradient(ellipse 80% 70% at 85% 50%, #000 10%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 70% at 85% 50%, #000 10%, transparent 78%)",
            }}
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800 dark:text-amber-400">
                23.7925° N, 90.4078° E · Dhaka
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-[#f5f0e8]">
                Serving events across Dhaka’s premier neighborhoods
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-300/90">
                Our headquarters coordinates partner kitchens, tasting
                schedules, and event-day readiness from Gulshan-2. Reach out to
                confirm availability for your exact venue.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {COVERAGE_ZONES.map((zone) => (
                  <span
                    key={zone}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1 text-xs font-semibold text-stone-700 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-200"
                  >
                    {zone}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Gulshan-2+Road+11+Dhaka+1212"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="md" className="rounded-full">
                    <MapPin className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                    Directions to Gulshan-2 HQ
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
                <Link href="/packages">
                  <Button variant="ghost" size="md" className="rounded-full">
                    Browse Published Menus
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Rotating Seal */}
            <div className="hidden justify-center lg:col-span-4 lg:flex">
              <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-amber-300/50 bg-[#faf8f5]/90 shadow-lg shadow-amber-900/5 dark:border-amber-500/30 dark:bg-[#12100e]/90">
                <CircularText
                  text="GULSHAN-2 • DHAKA • CATERPRO • "
                  spinDuration={22}
                  onHover="speedUp"
                  size={156}
                  fontSize={10.5}
                  fontWeight={700}
                  letterSpacing={1.2}
                  color={isDark ? "#d6cfc4" : "#57534e"}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-700 text-white shadow-md dark:bg-amber-600">
                    <MapPin className="h-5 w-5" />
                  </div>
                </CircularText>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial FAQ */}
      <CaterProFaq
        id="contact-faq"
        eyebrow="Quick Answers"
        title="Frequently Asked Questions"
        subtitle="Common questions about bookings, cancellations, manager onboarding, and post-event SSLCommerz payment."
        items={CONTACT_FAQS}
      />

      {/* Closing CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div data-contact-reveal>
          <SpotlightCard
            theme="dark"
            spotlightColor="rgba(245, 158, 11, 0.28)"
            borderGlow={0.45}
            className="relative overflow-hidden rounded-[2rem] border border-amber-500/20 bg-gradient-to-br from-[#1f160e] via-[#15110d] to-[#0e0c0a] px-6 py-9 text-[#f5f0e8] shadow-[0_28px_70px_-34px_rgba(28,25,23,0.45)] sm:px-10 sm:py-11 lg:px-12 lg:py-12"
          >
            {/* Soft warm ambient accent glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/18 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-orange-600/10 blur-3xl"
            />

            <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Instant Planning
                </span>
                <h2 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-[#f5f0e8] sm:text-3xl lg:text-[2.15rem]">
                  Ready to explore live menus right now?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#d6cfc4]/80 sm:text-[15px]">
                  Compare transparent per-person packages or ask CaterPro AI to
                  match your guest count and budget in seconds.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
                <Link href="/packages" className="w-full sm:w-auto">
                  <MagneticButton
                    variant="solid"
                    className="inline-flex h-12 w-full items-center justify-center whitespace-nowrap rounded-full bg-amber-600 px-7 text-sm font-semibold text-white shadow-lg shadow-amber-950/40 transition hover:bg-amber-500 sm:w-auto"
                  >
                    Explore Packages
                    <ArrowRight className="ml-1.5 inline h-4 w-4" />
                  </MagneticButton>
                </Link>
                <Link
                  href="/assistant"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-[#f5f0e8] backdrop-blur-sm transition hover:border-white/35 hover:bg-white/15 sm:w-auto"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  Try CaterPro AI
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
}
