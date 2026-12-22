import { ChefHat, ShieldCheck, Sparkles, Utensils } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
                <ChefHat className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-bold text-white">
                CaterPro
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-400">
              Multi-vendor catering marketplace with fixed per-person pricing,
              real-time event stage tracking, grounded AI recommendations, and
              post-completion SSLCommerz payment security.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/packages" className="hover:text-amber-400">
                  Browse Packages
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <Sparkles className="h-3.5 w-3.5" /> CaterPro Assistant
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-amber-400">
                  Create Customer Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-400">
                  Dashboard Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Platform Guarantees
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Pay only after completion
              </li>
              <li className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-amber-400" />
                Fixed transparent per-person pricing
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-stone-800 pt-6 text-xs text-stone-500 flex flex-wrap items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} CaterPro Marketplace. All rights reserved.</span>
          <span>Powered by Next.js, Express, MongoDB Atlas, SSLCommerz &amp; Gemini</span>
        </div>
      </div>
    </footer>
  );
}
