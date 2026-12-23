"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Layers,
  Lock,
  PartyPopper,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnnotationText } from "@/components/motion-brew/annotation-text";
import { AvatarTestimonial } from "@/components/motion-brew/avatar-testimonial";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { TiltCard } from "@/components/motion-brew/tilt-card";
import { PackageCard } from "@/components/packages/PackageCard";
import Aurora from "@/components/react-bits/Aurora";
import BlurText from "@/components/react-bits/BlurText";
import ClickSpark from "@/components/react-bits/ClickSpark";
import CountUp from "@/components/react-bits/CountUp";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import type { Category, CateringPackage, Review } from "@/lib/types";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Explore catering packages",
    desc: "Compare curated fixed-price packages, course-by-course menus, guest limits, and real customer ratings.",
  },
  {
    step: "02",
    icon: ClipboardList,
    title: "Submit your event requirements",
    desc: "Share your event date, venue address, expected guest count, and any special dietary notes.",
  },
  {
    step: "03",
    icon: FileCheck2,
    title: "Confirm your quotation",
    desc: "Your catering manager reviews availability and locks in your transparent fixed-rate menu snapshot.",
  },
  {
    step: "04",
    icon: PartyPopper,
    title: "Enjoy your event",
    desc: "Track live preparation updates, enjoy seamless hospitality, and pay online only after service completion.",
  },
];

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    desc: "Every catering manager is reviewed and authorized by platform administrators before publishing menus.",
  },
  {
    icon: Layers,
    title: "Flexible Catering Packages",
    desc: "Discover tiered options spanning weddings, corporate events, birthdays, outdoor lounges, and family dinners.",
  },
  {
    icon: Utensils,
    title: "Transparent Pricing",
    desc: "Fixed per-person BDT rates with server-calculated totals—no hidden surcharges or back-and-forth negotiation.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    desc: "Track every milestone from Pending through Confirmed, Preparation, In Progress, and Completed in one portal.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    desc: "Pay in full via SSLCommerz with server-side verification only after your catering service is completed.",
  },
];

export function HomeClient() {
  const router = useRouter();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;

    api.packages
      .search({ limit: 6, sort: "rating_desc" })
      .then((res) => {
        if (active) setPackages(res.items);
      })
      .catch(() => {
        if (active) setPackages([]);
      })
      .finally(() => {
        if (active) setLoadingPackages(false);
      });

    api.categories
      .list()
      .then((res) => {
        if (active) setCategories(res);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoadingCategories(false);
      });

    api.reviews
      .listRecent(6)
      .then((res) => {
        if (active) setTestimonials(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="bg-[#faf8f5]">
      {/* 1. Hero Section */}
      <ClickSpark
        sparkColor={["#b45309", "#d97706", "#f59e0b"]}
        sparkSize={10}
        sparkRadius={24}
        sparkCount={8}
        duration={450}
      >
        <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-br from-amber-50 via-[#faf8f5] to-stone-100">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7"
            >
              <Badge tone="amber" className="mb-4">
                <ShieldCheck className="h-3.5 w-3.5" />
                <ShinyText
                  text="Post-Completion Payment Guarantee"
                  color="#92400e"
                  shineColor="#fcd34d"
                  speed={3.2}
                />
              </Badge>
              <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
                Curated Catering for{" "}
                <AnnotationText
                  type="underline"
                  color="#b45309"
                  strokeWidth={3.5}
                  delay={0.45}
                >
                  Unforgettable
                </AnnotationText>{" "}
                Gatherings.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
                CaterPro connects event hosts with professional catering businesses
                in one organized platform. Compare fixed per-person menus, track
                every preparation milestone live, and pay securely via SSLCommerz
                only after service completion.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <MagneticButton
                  variant="solid"
                  size="lg"
                  strength={0.22}
                  onClick={() => router.push("/packages")}
                  className="rounded-xl bg-amber-700 px-6 text-white hover:bg-amber-800 shadow-[0_12px_28px_-12px_rgba(180,83,9,0.55)]"
                >
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  variant="outline"
                  size="lg"
                  strength={0.18}
                  onClick={() => router.push("/contact")}
                  className="rounded-xl border-stone-300 bg-white px-6 text-stone-800 hover:bg-stone-50 shadow-[0_10px_26px_-16px_rgba(28,25,23,0.18)]"
                >
                  <ChefHat className="h-4 w-4 text-amber-700" />
                  Become a Catering Partner
                </MagneticButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <TiltCard
                maxTilt={7}
                hoverScale={1.015}
                glareOpacity={0.22}
                className="w-full rounded-3xl border border-stone-200 bg-white p-3 shadow-[0_22px_50px_-24px_rgba(28,25,23,0.22)]"
              >
                {packages[0]?.coverImage ? (
                  <img
                    src={packages[0].coverImage}
                    alt={packages[0].title}
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                ) : loadingPackages ? (
                  <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-stone-200/70" />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl bg-amber-50/70 text-amber-800">
                    <UtensilsCrossed className="h-10 w-10" />
                    <span className="mt-2 text-sm font-semibold">
                      Live Packages Coming Soon
                    </span>
                  </div>
                )}
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-stone-50 p-3.5 text-center">
                  <div>
                    <p className="text-lg font-extrabold text-amber-800">Fixed</p>
                    <p className="text-[11px] font-medium text-stone-500">
                      Per-person pricing
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-emerald-700">
                      <CountUp to={0} suffix="%" duration={0.8} trigger="load" />
                    </p>
                    <p className="text-[11px] font-medium text-stone-500">
                      Advance required
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-stone-900">Live</p>
                    <p className="text-[11px] font-medium text-stone-500">
                      Event tracking
                    </p>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </section>
      </ClickSpark>

      {/* 2. Featured Catering Packages (Dynamic Section) */}
      <section
        id="featured-packages"
        className="border-b border-stone-200/80 bg-white/70 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
                Handpicked Menus
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
                <BlurText
                  text="Featured Catering Packages"
                  animateBy="words"
                  direction="top"
                  delay={60}
                />
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Live published packages loaded directly from our catering partners.
              </p>
            </div>
            <Link href="/packages">
              <Button variant="outline" size="sm">
                View All Catering Packages
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loadingPackages ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                >
                  <div className="aspect-[16/10] w-full animate-pulse bg-stone-200/70" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200/70" />
                    <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-stone-100" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-stone-200/70 pt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : packages.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, idx) => (
                <motion.div
                  key={pkg._id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="h-full"
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-serif text-lg font-bold text-stone-900">
                No Catering Packages Published Yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
                Featured menus will appear here as soon as our catering partners
                publish their packages.
              </p>
              <Link href="/packages" className="mt-5 inline-block">
                <Button variant="outline" size="sm">
                  All Catering Packages
                </Button>
              </Link>
            </div>
          )}

          <div className="mt-10 text-center">
            <Link href="/packages">
              <Button size="lg">
                Browse All Catering Packages
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. How CaterPro Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
            Simple &amp; Transparent Workflow
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
            How CaterPro Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            Plan, track, and celebrate your event in four straightforward steps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="relative rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-300"
              >
                <span className="font-mono text-xs font-bold text-amber-700">
                  STEP {item.step}
                </span>
                <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-bold text-stone-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4a. Popular Catering Categories */}
      <section className="border-y border-stone-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
                Tailored for Every Occasion
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
                Popular Catering Categories
              </h2>
            </div>
            <Link
              href="/packages"
              className="text-sm font-semibold text-amber-800 hover:underline"
            >
              View all categories →
            </Link>
          </div>

          {loadingCategories ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-36 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
                />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {categories.slice(0, 5).map((cat, idx) => (
                <motion.div
                  key={cat._id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <Link
                    href={`/packages?category=${encodeURIComponent(cat.slug)}`}
                    className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-[#faf8f5] p-5 transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 transition group-hover:bg-amber-700 group-hover:text-white">
                      <Utensils className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3.5 font-bold text-stone-900">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                      {cat.description}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-[#faf8f5] p-10 text-center">
              <p className="text-sm font-semibold text-stone-700">
                No catering categories available yet.
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Categories created by platform administrators will appear here automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4b. Why Choose CaterPro? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
            Platform Advantages
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
            Why Choose CaterPro?
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Engineered to give event hosts total clarity and catering businesses
            a modern operational toolkit.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <SpotlightCard
                  theme="light"
                  spotlightColor="#d97706"
                  intensity={0.18}
                  borderGlow={0.5}
                  className="h-full rounded-2xl border border-stone-200 bg-white p-6 shadow-[0_12px_32px_-16px_rgba(28,25,23,0.12)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-stone-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    {benefit.desc}
                  </p>
                </SpotlightCard>
              </motion.div>
            );
          })}

          {/* AI Assistant Highlight Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-amber-700 to-stone-900 p-6 text-white shadow-sm"
          >
            <div>
              <Sparkles className="h-6 w-6 text-amber-300" />
              <h3 className="mt-4 font-serif text-xl font-bold">
                CaterPro AI Concierge
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-100/90">
                Describe your guest count, budget, and food preferences to get
                recommendations grounded in real published menus.
              </p>
            </div>
            <Link
              href="/assistant"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-200 hover:text-white"
            >
              Ask CaterPro AI
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 5a. Dynamic Customer Testimonials (Shown when real reviews exist) */}
      {testimonials.length > 0 && (
        <section className="border-t border-stone-200/80 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
                Verified Reviews
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">
                What Our Event Hosts Say
              </h2>
            </div>

            <div className="mt-10 flex justify-center">
              <AvatarTestimonial
                items={testimonials.map((review) => ({
                  quote: review.comment,
                  name: review.customerName,
                  role: review.packageTitle || "Verified Catering Order",
                  rating: review.rating,
                  color: "#b45309",
                }))}
                className="w-full max-w-2xl border-stone-200 bg-[#faf8f5] shadow-[0_18px_42px_-18px_rgba(28,25,23,0.14)]"
              />
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((review, idx) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#faf8f5] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-4 w-4 ${
                              starIdx < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-stone-300"
                            }`}
                          />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-amber-300" />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-stone-700">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-stone-200/80 pt-3">
                    <p className="text-sm font-bold text-stone-900">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {review.packageTitle || "Verified Catering Order"}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5b. Become a Catering Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl bg-stone-900 p-8 text-white shadow-lg sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <Aurora
              colorStops={["#b45309", "#f59e0b", "#78350f"]}
              amplitude={0.8}
              blend={0.65}
              speed={0.45}
              mouseInteraction={false}
            />
          </div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-600/25 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-xs">
              <ChefHat className="h-3.5 w-3.5" />
              For Catering Businesses
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold">
              Grow Your Catering Business With CaterPro
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-200 sm:text-base">
              Publish fixed-price menus, manage event schedules, receive
              verified SSLCommerz settlements, and reach hosts planning
              weddings, corporate events, and private celebrations.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <MagneticButton
              variant="solid"
              size="lg"
              strength={0.22}
              onClick={() => router.push("/contact")}
              className="rounded-xl bg-amber-600 px-6 text-white hover:bg-amber-500 shadow-[0_12px_28px_-12px_rgba(245,158,11,0.5)]"
            >
              Become a Catering Partner
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <Link href="/register">
              <Button
                variant="outline"
                size="lg"
                className="border-stone-600 bg-stone-900/75 text-white hover:bg-stone-800"
              >
                <CreditCard className="h-4 w-4" />
                Create Account
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
