import { ArrowRight, Star, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import GlareHover from "@/components/react-bits/GlareHover";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";
import { Badge } from "../ui/Badge";

export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  const signatureItems = pkg.menuItems.slice(0, 3);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg">
      <Link
        href={`/packages/${pkg.slug || pkg._id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100"
      >
        <GlareHover
          width="100%"
          height="100%"
          borderRadius="0px"
          glareColor="#fef3c7"
          glareOpacity={0.38}
          glareSize={35}
          transitionDuration={650}
          className="h-full w-full"
        >
          {pkg.coverImage ? (
            <img
              src={pkg.coverImage}
              alt={pkg.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-amber-50/70 text-amber-800">
              <UtensilsCrossed className="h-8 w-8" />
              <span className="mt-1.5 text-xs font-semibold">No image uploaded</span>
            </div>
          )}
        </GlareHover>
        <div className="pointer-events-none absolute left-3 top-3 z-10">
          <Badge tone="amber" className="bg-white/95 backdrop-blur-xs">
            {pkg.categoryName || "Catering"}
          </Badge>
        </div>
        {pkg.ratingCount > 0 && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-stone-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{pkg.ratingAverage.toFixed(1)}</span>
            <span className="text-stone-300">({pkg.ratingCount})</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/packages/${pkg.slug || pkg._id}`}>
          <h3 className="line-clamp-1 font-serif text-lg font-bold text-stone-900 transition group-hover:text-amber-800">
            {pkg.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
          {pkg.description}
        </p>

        {signatureItems.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {signatureItems.map((item, idx) => (
              <span
                key={item._id || idx}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2 py-0.5 text-xs text-stone-700"
              >
                <UtensilsCrossed className="h-3 w-3 text-amber-700" />
                {item.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between border-t border-stone-100 pt-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                Price per person
              </span>
              <p className="text-lg font-extrabold text-amber-800">
                {formatBDT(pkg.pricePerPerson)}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-700 border border-stone-200/70">
              <Users className="h-3.5 w-3.5 text-amber-700" />
              Min {pkg.minGuests} guests
            </div>
          </div>

          <Link
            href={`/packages/${pkg.slug || pkg._id}`}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
