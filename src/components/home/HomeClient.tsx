"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Cake,
  CalendarCheck,
  ChefHat,
  ClipboardList,
  CreditCard,
  FileCheck2,
  HeartHandshake,
  Layers,
  Lock,
  PartyPopper,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trees,
  Users,
  Utensils,
  Building2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PackageCard } from "@/components/packages/PackageCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import type { Category, CateringPackage, Review } from "@/lib/types";

const DEFAULT_CATEGORIES = [
  {
    slug: "wedding-catering",
    name: "Wedding Catering",
    description:
      "Grand multi-course banquets, traditional kacchi feasts, and elegant reception service.",
    icon: HeartHandshake,
  },
  {
    slug: "corporate-catering",
    name: "Corporate Catering",
    description:
      "Punctual executive buffets, conference lunches, and seminar refreshment tables.",
    icon: Building2,
  },
  {
    slug: "birthday-party-catering",
    name: "Birthday Party Catering",
    description:
      "Crowd-pleasing platters, live dessert stations, and vibrant party spreads for all ages.",
    icon: Cake,
  },
  {
    slug: "outdoor-event-catering",
    name: "Outdoor Event Catering",
    description:
      "Garden receptions, rooftop BBQ lounges, and self-contained open-air culinary setups.",
    icon: Trees,
  },
  {
    slug: "family-gathering-catering",
    name: "Family Gathering Catering",
    description:
      "Warm homestyle menus crafted for anniversaries, reunions, and intimate celebrations.",
    icon: Users,
  },
];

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
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);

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
      .catch(() => {});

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
              Post-Completion Payment Guarantee
            </Badge>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Curated Catering for Unforgettable Gatherings.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              CaterPro connects event hosts with professional catering businesses
              in one organized platform. Compare fixed per-person menus, track
              every preparation milestone live, and pay securely via SSLCommerz
              only after service completion.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/packages">
                <Button size="lg">
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg">
                  <ChefHat className="h-4 w-4 text-amber-700" />
                  Become a Catering Partner
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-3 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1100&q=80"
                alt="Professional banquet catering table spread"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-stone-50 p-3.5 text-center">
                <div>
                  <p className="text-lg font-extrabold text-amber-800">Fixed</p>
                  <p className="text-[11px] font-medium text-stone-500">
                    Per-person pricing
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-emerald-700">0%</p>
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
            </div>
          </motion.div>
        </div>
      </section>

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
                Featured Catering Packages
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

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.length > 0
              ? categories.slice(0, 5).map((cat, idx) => (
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
                ))
              : DEFAULT_CATEGORIES.map((cat, idx) => {
                  const Icon = cat.icon;
                  return (
                    <motion.div
                      key={cat.slug}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                    >
                      <Link
                        href="/packages"
                        className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-[#faf8f5] p-5 transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white hover:shadow-sm"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 transition group-hover:bg-amber-700 group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-3.5 font-bold text-stone-900">
                          {cat.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                          {cat.description}
                        </p>
                      </Link>
                    </motion.div>
                  );
                })}
          </div>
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
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-300"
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

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review, idx) => (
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
          className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-stone-900 p-8 text-white shadow-lg sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-600/20 px-3 py-1 text-xs font-semibold text-amber-300">
              <ChefHat className="h-3.5 w-3.5" />
              For Catering Businesses
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold">
              Grow Your Catering Business With CaterPro
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-300 sm:text-base">
              Publish fixed-price menus, manage event schedules, receive
              verified SSLCommerz settlements, and reach hosts planning
              weddings, corporate events, and private celebrations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/contact">
              <Button size="lg">
                Become a Catering Partner
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button
                variant="outline"
                size="lg"
                className="border-stone-700 bg-stone-800 text-white hover:bg-stone-700"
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
