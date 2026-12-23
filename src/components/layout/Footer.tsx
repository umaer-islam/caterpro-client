"use client";

import {
  CheckCircle2,
  ChefHat,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="mt-auto border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Social */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
                <ChefHat className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-bold text-white">
                Cater<span className="text-amber-500">Pro</span>
              </span>
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-stone-400">
              CaterPro is a centralized catering service management platform
              connecting customers with verified catering businesses—featuring
              transparent per-person packages, real-time event tracking, and
              post-completion SSLCommerz payment security.
            </p>

            {/* Social Media Links */}
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CaterPro on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-400 transition hover:border-amber-600 hover:text-amber-400"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4Z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CaterPro on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-400 transition hover:border-amber-600 hover:text-amber-400"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CaterPro on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-400 transition hover:border-amber-600 hover:text-amber-400"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 0 0 3.3 4.97c0 1.08.87 1.97 1.95 1.97a1.97 1.97 0 0 0 1.97-1.97A1.97 1.97 0 0 0 5.25 3ZM20.44 13.42c0-3.36-1.8-5.17-4.43-5.17-1.94 0-2.96 1.07-3.47 1.88V8.5H9.26V20h3.38v-6.1c0-1.6.3-3.15 2.28-3.15 1.95 0 1.98 1.82 1.98 3.25V20h3.54v-6.58Z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CaterPro on X"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-400 transition hover:border-amber-600 hover:text-amber-400"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-400">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-amber-400">
                  Catering Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-400">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-1 hover:text-amber-400"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  CaterPro AI
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-400">
                  Dashboard Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Contact Information
            </h4>
            <ul className="mt-3.5 space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>House 42, Road 11, Gulshan-2, Dhaka 1212, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-500" />
                <a href="tel:+8801711000000" className="hover:text-amber-400">
                  +880 1711-000000
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                <a
                  href="mailto:concierge@caterpro.bd"
                  className="hover:text-amber-400"
                >
                  concierge@caterpro.bd
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscription (UI Requirement) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Culinary Newsletter
            </h4>
            <p className="mt-3 text-sm text-stone-400">
              Subscribe for seasonal banquet menus, wedding catering guides, and
              partner highlights.
            </p>

            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-800/60 bg-emerald-950/60 px-3.5 py-3 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Thanks for subscribing to CaterPro updates!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Newsletter email address"
                  className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-500 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/80 pt-6 text-xs text-stone-500">
          <span>
            © {new Date().getFullYear()} CaterPro – Catering Service Management
            Platform. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-stone-300">
              About
            </Link>
            <Link href="/packages" className="hover:text-stone-300">
              Services
            </Link>
            <Link href="/contact" className="hover:text-stone-300">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
