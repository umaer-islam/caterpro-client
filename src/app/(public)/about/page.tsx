import {
  ArrowRight,
  Award,
  CalendarCheck2,
  ChefHat,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { HighlightText } from "@/components/motion-brew/highlight-text";
import BlurText from "@/components/react-bits/BlurText";
import CircularText from "@/components/react-bits/CircularText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "About Us | CaterPro – Catering Service Management Platform",
  description:
    "Learn how CaterPro connects event hosts with professional catering businesses through transparent fixed-price packages, live event tracking, and post-completion payments.",
};

export default function AboutPage() {
  const pillars = [
    {
      icon: UtensilsCrossed,
      title: "Transparent Fixed-Price Menus",
      description:
        "Compare complete course-by-course menus with upfront per-person BDT pricing and guest capacity limits—no hidden surcharges or endless phone negotiations.",
    },
    {
      icon: CalendarCheck2,
      title: "End-to-End Event Tracking",
      description:
        "Follow every booking from Pending request to Confirmed, Preparation, In Progress, and Completed with immutable menu snapshots preserved on every order.",
    },
    {
      icon: CreditCard,
      title: "Pay Only After Service Completion",
      description:
        "Zero advance deposits required. Full online payment via SSLCommerz unlocks only after your catering manager marks the event service Completed.",
    },
    {
      icon: Sparkles,
      title: "Grounded Culinary AI Concierge",
      description:
        "CaterPro Assistant matches your guest count, event type, dietary needs, and budget strictly against live published menus.",
    },
  ];

  const stakeholders = [
    {
      role: "Customers & Event Hosts",
      icon: Users,
      summary:
        "Discover curated catering packages for weddings, corporate summits, birthdays, and family gatherings, submit event requests in minutes, track preparation live, pay securely post-event, and share verified reviews.",
    },
    {
      role: "Catering Managers",
      icon: ChefHat,
      summary:
        "Publish rich packages with embedded multi-course menus, evaluate incoming event requests against kitchen capacity, update event execution stages, and monitor verified revenue analytics.",
    },
    {
      role: "Platform Administrators",
      icon: ShieldCheck,
      summary:
        "Authorize professional catering partners, curate service categories, oversee bookings and verified payment ledgers, and maintain full accountability via immutable audit logs.",
    },
  ];

  return (
    <div className="bg-[#faf8f5]">
      {/* Editorial Hero */}
      <section className="border-b border-stone-200/80 bg-gradient-to-b from-amber-50/70 via-[#faf8f5] to-[#faf8f5]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="amber">Our Story &amp; Mission</Badge>
            <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
              <BlurText
                text="Bringing Clarity & Craft to Every Catered Gathering"
                animateBy="words"
                direction="top"
                delay={70}
                trigger="load"
                className="justify-center"
              />
            </h1>
            <HighlightText
              text="Planning food for a 300-guest wedding banquet or an executive seminar shouldn't require dozens of scattered phone calls and uncertain quotes. CaterPro unifies discovery, menu comparison, booking management, and post-completion payments into one trusted hospitality platform."
              highlights={["post-completion payments", "one trusted hospitality platform"]}
              color="rgba(251, 191, 36, 0.32)"
              className="mt-5 text-base leading-relaxed text-stone-600 sm:text-lg"
            />
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/packages">
                <Button size="lg">
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg">
                  Contact Our Team
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
            Why CaterPro Exists
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900">
            Built for Trust Between Hosts &amp; Culinary Teams
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Every workflow on CaterPro is engineered to protect both the host&apos;s
            peace of mind and the caterer&apos;s operational schedule.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <SpotlightCard
                key={pillar.title}
                theme="light"
                spotlightColor="#d97706"
                intensity={0.18}
                borderGlow={0.55}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-[0_12px_32px_-16px_rgba(28,25,23,0.12)]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-bold text-stone-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {pillar.description}
                </p>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Three Stakeholders Section */}
      <section className="border-y border-stone-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
              How the Ecosystem Works
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900">
              One Platform, Three Dedicated Experiences
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {stakeholders.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="rounded-2xl border border-stone-200 bg-[#faf8f5] p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-stone-900">
                      {item.role}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">
                    {item.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-stone-900 px-6 py-12 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-10 -top-10 hidden opacity-25 md:block">
            <CircularText
              text="VERIFIED CATERING • PAY AFTER EVENT • "
              size={180}
              fontSize={12}
              fontWeight={700}
              spinDuration={24}
              color="#fbbf24"
              onHover="slowDown"
            />
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600 text-white">
            <Award className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-bold">
            Ready to Plan Your Next Celebration?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-300">
            Browse verified catering packages with transparent per-person rates,
            or ask CaterPro Assistant for tailored menu recommendations.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/packages">
              <Button size="lg">Browse Catering Packages</Button>
            </Link>
            <Link href="/register">
              <Button
                variant="outline"
                size="lg"
                className="border-stone-700 bg-stone-800 text-white hover:bg-stone-700"
              >
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
