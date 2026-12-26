import { ArrowUpRight, Star, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import GlareHover from "@/components/react-bits/GlareHover";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";

export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  const href = `/packages/${pkg.slug || pkg._id}`;
  const dishPreview = pkg.menuItems
    .slice(0, 2)
    .map((item) => item.name)
    .filter(Boolean);
  const extraCount = Math.max(0, pkg.menuItems.length - dishPreview.length);
  const guestLabel = pkg.maxGuests
    ? `${pkg.minGuests}–${pkg.maxGuests} guests`
    : `${pkg.minGuests}+ guests`;

  return (
    <article className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[18px] border border-stone-200/85 bg-white shadow-[0_6px_24px_-16px_rgba(28,25,23,0.16)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-amber-400/70 hover:shadow-[0_22px_48px_-22px_rgba(28,25,23,0.24)] sm:rounded-[22px] dark:border-[#2a241f] dark:bg-[#171411] dark:shadow-[0_8px_30px_-18px_rgba(0,0,0,0.65)] dark:hover:border-amber-500/45 dark:hover:shadow-[0_24px_54px_-22px_rgba(0,0,0,0.85)]">
      {/* Clean Edge-to-Edge Media Frame (absolute child keeps aspect-ratio locked on iOS Safari & mobile) */}
      <Link
        href={href}
        className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-stone-100 dark:bg-[#1f1a16]"
      >
        <div className="absolute inset-0">
          <GlareHover
            width="100%"
            height="100%"
            borderRadius="0px"
            glareColor="#fef3c7"
            glareOpacity={0.28}
            glareSize={36}
            transitionDuration={700}
            className="h-full w-full"
          >
            {pkg.coverImage ? (
              <img
                src={pkg.coverImage}
                alt={pkg.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-amber-50/70 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                <UtensilsCrossed className="h-7 w-7 opacity-80" />
                <span className="mt-1.5 text-[11px] font-medium opacity-80">
                  No cover photo
                </span>
              </div>
            )}
          </GlareHover>
        </div>

        {/* Subtle bottom scrim for crisp category pill contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        />

        <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 inline-flex max-w-[calc(100%-1.25rem)] items-center truncate rounded-full bg-stone-950/65 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white backdrop-blur-md sm:bottom-3 sm:left-3 sm:max-w-[calc(100%-1.5rem)] sm:text-[11px]">
          <span className="truncate">{pkg.categoryName || "Catering"}</span>
        </span>
      </Link>

      {/* Editorial Body */}
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        {/* Quiet Meta Line: Capacity + Rating */}
        <div className="flex min-w-0 items-center justify-between gap-2 text-[11px] font-medium text-stone-500 sm:gap-3 sm:text-[11.5px] dark:text-stone-400">
          <span className="inline-flex min-w-0 items-center gap-1 truncate tabular-nums sm:gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
            <span className="truncate">{guestLabel}</span>
          </span>

          {pkg.ratingCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-stone-800 tabular-nums dark:text-stone-200">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {pkg.ratingAverage.toFixed(1)}
              <span className="font-normal text-stone-400 dark:text-stone-500">
                ({pkg.ratingCount})
              </span>
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-stone-400 sm:text-[10.5px] dark:text-stone-500">
              New
            </span>
          )}
        </div>

        {/* Title & Summary */}
        <Link href={href} className="mt-2 block min-w-0 sm:mt-2.5">
          <h3 className="line-clamp-1 text-[16px] font-bold leading-snug tracking-[-0.02em] text-stone-900 transition-colors duration-200 group-hover:text-amber-700 sm:text-[17px] dark:text-[#f5f0e8] dark:group-hover:text-amber-400">
            {pkg.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-stone-500 sm:mt-1.5 sm:text-[13px] dark:text-stone-400">
            {pkg.description}
          </p>
        </Link>

        {/* Minimal Single-Line Course Preview */}
        {dishPreview.length > 0 && (
          <p className="mt-3 flex min-w-0 items-center gap-1.5 text-[11.5px] text-stone-600 sm:mt-3.5 sm:text-[12px] dark:text-stone-300/85">
            <UtensilsCrossed className="h-3 w-3 shrink-0 text-amber-600/85 dark:text-amber-400/80" />
            <span className="min-w-0 truncate">
              {dishPreview.join(" · ")}
              {extraCount > 0 ? ` · +${extraCount} more` : ""}
            </span>
          </p>
        )}

        {/* Hairline Price & Affordance Footer */}
        <div className="mt-auto pt-3.5 sm:pt-4">
          <div className="flex items-center justify-between gap-2.5 border-t border-stone-100 pt-3 sm:gap-3 sm:pt-3.5 dark:border-[#2a241f]">
            <div className="min-w-0">
              <p className="truncate text-[17px] font-extrabold leading-none tracking-[-0.02em] text-stone-900 tabular-nums sm:text-[19px] dark:text-[#f5f0e8]">
                {formatBDT(pkg.pricePerPerson)}
                <span className="ml-1 text-[11px] font-medium tracking-normal text-stone-400 sm:text-[11.5px] dark:text-stone-500">
                  /guest
                </span>
              </p>
            </div>

            <Link
              href={href}
              aria-label={`View ${pkg.title}`}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 text-[11.5px] font-semibold text-stone-800 transition-all duration-200 group-hover:border-amber-700 group-hover:bg-amber-700 group-hover:text-white sm:h-9 sm:px-3.5 sm:text-xs dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-200 dark:group-hover:border-amber-500 dark:group-hover:bg-amber-600 dark:group-hover:text-white"
            >
              <span>View</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
