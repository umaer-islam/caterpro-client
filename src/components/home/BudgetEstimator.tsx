"use client";

import { motion } from "framer-motion";
import { ArrowRight, Calculator, Sparkles, Users, Utensils } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { StyledSelect } from "@/components/ui/select";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";

export function BudgetEstimator({
  packages,
  loading,
}: {
  packages: CateringPackage[];
  loading: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [rawGuests, setRawGuests] = useState<string>("");

  const activePackage = useMemo(() => {
    if (packages.length === 0) return null;
    return packages.find((p) => p._id === selectedId) ?? packages[0];
  }, [packages, selectedId]);

  const effectiveGuests = useMemo(() => {
    if (!activePackage) return 0;
    const parsed = Number(rawGuests);
    if (rawGuests && Number.isFinite(parsed) && parsed > 0) {
      return Math.floor(parsed);
    }
    return Math.max(activePackage.minGuests, 1);
  }, [activePackage, rawGuests]);

  const estimatedTotal = activePackage
    ? activePackage.pricePerPerson * effectiveGuests
    : 0;
  const belowMin = activePackage ? effectiveGuests < activePackage.minGuests : false;
  const aboveMax = activePackage
    ? Boolean(activePackage.maxGuests && effectiveGuests > activePackage.maxGuests)
    : false;

  const sliderMin = activePackage ? Math.max(10, Math.floor(activePackage.minGuests * 0.5)) : 10;
  const sliderMax = activePackage
    ? Math.max(activePackage.maxGuests || 500, activePackage.minGuests + 200)
    : 500;

  return (
    <section
      id="budget-estimator"
      data-gsap-reveal
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Badge tone="amber" className="mb-3">
            <Calculator className="h-3.5 w-3.5" />
            Live Rate Calculator
          </Badge>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Estimate Your Event in Seconds
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Every total below uses live published package rates from our database
            and follows the exact formula used on our backend:{" "}
            <span className="font-semibold text-stone-900">
              price per person × guest count
            </span>
            . Zero advance deposit required.
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
            <BrandIcon animated className="h-10 w-10 shrink-0" />
            <div>
              <p className="text-sm font-bold text-stone-900">
                Need a tailored menu suggestion?
              </p>
              <Link
                href="/assistant"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask CaterPro AI with your budget →
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            {loading ? (
              <div className="space-y-4">
                <div className="cp-skeleton h-10 w-full rounded-xl" />
                <div className="cp-skeleton h-10 w-full rounded-xl" />
                <div className="cp-skeleton h-28 w-full rounded-2xl" />
              </div>
            ) : activePackage ? (
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="estimator-package"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-500"
                  >
                    Select Live Catering Package
                  </label>
                  <StyledSelect
                    id="estimator-package"
                    value={activePackage._id}
                    onValueChange={(val) => {
                      setSelectedId(val);
                      setRawGuests("");
                    }}
                    placeholder="Choose a package"
                    options={packages.map((pkg) => ({
                      value: pkg._id,
                      label: `${pkg.title} — ${formatBDT(pkg.pricePerPerson)}/person`,
                    }))}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="estimator-guests"
                      className="text-xs font-bold uppercase tracking-wider text-stone-500"
                    >
                      Estimated Guest Count
                    </label>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500">
                      <Users className="h-3.5 w-3.5 text-amber-700" />
                      Range: {activePackage.minGuests}–{activePackage.maxGuests || "Flexible"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="range"
                      min={sliderMin}
                      max={sliderMax}
                      step={5}
                      value={Math.min(Math.max(effectiveGuests, sliderMin), sliderMax)}
                      onChange={(e) => setRawGuests(e.target.value)}
                      aria-label="Guest count slider"
                      className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-stone-200 accent-amber-700"
                    />
                    <Input
                      id="estimator-guests"
                      type="number"
                      min={1}
                      max={sliderMax}
                      value={rawGuests || String(effectiveGuests)}
                      onChange={(e) => setRawGuests(e.target.value)}
                      className="sm:w-28 text-center font-bold"
                    />
                  </div>

                  {(belowMin || aboveMax) && (
                    <p className="mt-2 text-xs font-medium text-amber-700">
                      {belowMin
                        ? `Minimum required guests for this package is ${activePackage.minGuests}.`
                        : `Maximum capacity for this package is ${activePackage.maxGuests} guests.`}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-[#faf8f5] p-5 sm:p-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Estimated Full Total
                      </span>
                      <motion.p
                        key={estimatedTotal}
                        initial={{ opacity: 0.5, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-1 font-serif text-3xl font-bold text-stone-900 sm:text-4xl"
                      >
                        {formatBDT(estimatedTotal)}
                      </motion.p>
                      <p className="mt-1 text-xs text-stone-500">
                        {formatBDT(activePackage.pricePerPerson)} × {effectiveGuests} guests
                        {" · "}Paid only after event completion
                      </p>
                    </div>
                    <Badge tone="emerald">0% Due Today</Badge>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href={`/packages/${activePackage._id}`} className="flex-1 sm:flex-none">
                      <Button className="w-full" size="md">
                        Book This Package
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/packages" className="flex-1 sm:flex-none">
                      <Button variant="outline" className="w-full" size="md">
                        Compare All Menus
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  <Utensils className="h-6 w-6" />
                </div>
                <h3 className="mt-3 font-serif text-lg font-bold text-stone-900">
                  Estimator Activates With Live Menus
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-stone-600">
                  Once catering partners publish packages, you can calculate exact
                  server-matched totals right here.
                </p>
                <Link href="/packages" className="mt-4 inline-block">
                  <Button variant="outline" size="sm">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
