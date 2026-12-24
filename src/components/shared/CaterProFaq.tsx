"use client";

import { ArrowRight, MessageSquare, Sparkles } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/brand/BrandIcon";
import {
  BlurAccordion,
  type BlurAccordionItem,
} from "@/components/motion-brew/blur-accordion";
import { Button } from "@/components/ui/Button";

interface CaterProFaqProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: BlurAccordionItem[];
  defaultOpen?: string[];
  compact?: boolean;
}

/**
 * Editorial 2-column FAQ section with a sticky support/AI rail on desktop
 * and a full-width, warm-themed Motion Brew BlurAccordion on the right.
 */
export function CaterProFaq({
  id,
  eyebrow = "Clear Answers",
  title,
  subtitle = "Everything you should know about booking, pricing locks, cancellations, and post-completion SSLCommerz payments.",
  items,
  defaultOpen,
  compact = false,
}: CaterProFaqProps) {
  if (compact) {
    return (
      <section id={id} data-gsap-reveal className="scroll-mt-24">
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
            {eyebrow}
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            {title}
          </h2>
        </div>
        <BlurAccordion
          items={items}
          defaultOpen={defaultOpen ?? (items[0] ? [items[0].id] : [])}
          blur={4}
          stiffness={360}
        />
      </section>
    );
  }

  return (
    <section
      id={id}
      data-gsap-reveal
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Sticky Editorial Rail */}
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-amber-800">
            {eyebrow}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-stone-900 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            {subtitle}
          </p>

          <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3.5">
              <BrandIcon animated className="h-12 w-12 shrink-0" />
              <div>
                <p className="font-serif text-base font-bold text-stone-900">
                  Still have a question?
                </p>
                <p className="text-xs text-stone-500">
                  Get instant answers grounded in live menus.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link href="/assistant" className="w-full">
                <Button className="w-full" size="md">
                  <Sparkles className="h-4 w-4" />
                  Ask CaterPro AI
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact" className="w-full">
                <Button variant="outline" className="w-full" size="md">
                  <MessageSquare className="h-4 w-4" />
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Full-Width Animated Accordion */}
        <div className="lg:col-span-8">
          <BlurAccordion
            items={items}
            defaultOpen={defaultOpen ?? (items[0] ? [items[0].id] : [])}
            blur={4}
            stiffness={360}
          />
        </div>
      </div>
    </section>
  );
}
