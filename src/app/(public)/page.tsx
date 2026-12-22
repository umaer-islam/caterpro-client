import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { PackageCard } from "@/components/packages/PackageCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import type { Category, CateringPackage } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadLandingData(): Promise<{
  categories: Category[];
  featured: CateringPackage[];
}> {
  try {
    const [categories, pkgRes] = await Promise.all([
      api.categories.list(),
      api.packages.search({ limit: 6, sort: "rating_desc" }),
    ]);
    return { categories, featured: pkgRes.items };
  } catch {
    return { categories: [], featured: [] };
  }
}

export default async function HomePage() {
  const { categories, featured } = await loadLandingData();

  const steps = [
    {
      icon: Search,
      title: "1. Browse Transparent Menus",
      desc: "Filter published catering packages by cuisine category, per-person price, and guest capacity.",
    },
    {
      icon: CalendarCheck,
      title: "2. Request Your Event",
      desc: "Submit your event date, venue, and guest count with fixed server-calculated pricing and menu snapshots.",
    },
    {
      icon: ChefHat,
      title: "3. Track Live Execution",
      desc: "Follow every stage from Confirmation and Preparation through In Progress and Completion.",
    },
    {
      icon: CreditCard,
      title: "4. Pay After Completion",
      desc: "Zero advance deposits. Settle the verified full invoice via SSLCommerz once your event finishes.",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-br from-amber-50 via-[#faf8f5] to-stone-100">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <Badge tone="amber" className="mb-4">
              <ShieldCheck className="h-3.5 w-3.5" />
              Post-Completion Payment Guarantee
            </Badge>
            <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Curated Catering for Unforgettable Gatherings.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-stone-600">
              CaterPro connects event hosts with vetted catering partners. Compare
              fixed per-person menus, track preparation milestones in real time, and
              pay securely via SSLCommerz only after service completion.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/packages">
                <Button size="lg">
                  Explore Packages
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/assistant">
                <Button variant="outline" size="lg">
                  <Sparkles className="h-4 w-4 text-amber-700" />
                  Ask CaterPro AI
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-3 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1100&q=80"
                alt="Curated banquet catering table"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-stone-50 p-3 text-center">
                <div>
                  <p className="text-lg font-extrabold text-amber-800">Fixed</p>
                  <p className="text-xs text-stone-500">Per-person rates</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-emerald-700">0%</p>
                  <p className="text-xs text-stone-500">Advance required</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-stone-900">AI</p>
                  <p className="text-xs text-stone-500">Menu concierge</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              Catering Categories
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Browse packages curated for weddings, corporate summits, and private soirées.
            </p>
          </div>
          <Link
            href="/packages"
            className="text-sm font-semibold text-amber-800 hover:underline"
          >
            View all packages →
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/packages?category=${encodeURIComponent(cat.slug)}`}
                className="group rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-amber-400 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 group-hover:bg-amber-700 group-hover:text-white transition">
                  <Utensils className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-bold text-stone-900">{cat.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white/70 p-6 text-sm text-stone-600">
            Categories will appear here once the backend is connected and seeded.
          </div>
        )}
      </section>

      {/* Featured Packages */}
      <section className="border-y border-stone-200/80 bg-white/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                Featured Catering Packages
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Top-rated menus with transparent per-person rates and verified reviews.
              </p>
            </div>
            <Link href="/packages">
              <Button variant="outline" size="sm">
                Search All Packages
              </Button>
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <p className="text-sm font-medium text-stone-700">
                Start `caterpro-server` and run `npm run seed` to preview sample packages, or create packages from a Manager dashboard.
              </p>
              <Link href="/packages" className="mt-4 inline-block">
                <Button variant="outline" size="sm">
                  Open Catalog Search
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How CaterPro Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            How CaterPro Protects Every Event
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            Every booking follows an auditable lifecycle with locked package snapshots and post-service settlement.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-stone-200 bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-bold text-stone-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* AI Banner */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-stone-900 p-8 text-white sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-600/20 px-3 py-1 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini-Powered Concierge
            </div>
            <h3 className="mt-3 font-serif text-2xl font-bold">
              Not sure which menu fits your guest count and budget?
            </h3>
            <p className="mt-1 text-sm text-stone-300">
              Ask CaterPro Assistant for tailored recommendations grounded directly in our published packages.
            </p>
          </div>
          <Link href="/assistant" className="shrink-0">
            <Button size="lg">
              Launch CaterPro AI
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
