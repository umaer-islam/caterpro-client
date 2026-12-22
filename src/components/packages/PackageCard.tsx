import { Star, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";
import { Badge } from "../ui/Badge";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80";

export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  const signatureItems = pkg.menuItems.slice(0, 3);

  return (
    <Link
      href={`/packages/${pkg._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
        <img
          src={pkg.coverImage || FALLBACK_IMAGE}
          alt={pkg.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge tone="amber" className="bg-white/95 backdrop-blur-xs">
            {pkg.categoryName || "Catering"}
          </Badge>
        </div>
        {pkg.ratingCount > 0 && (
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-stone-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{pkg.ratingAverage.toFixed(1)}</span>
            <span className="text-stone-300">({pkg.ratingCount})</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-stone-900 group-hover:text-amber-800">
          {pkg.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-stone-600">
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

        <div className="mt-auto flex items-end justify-between border-t border-stone-100 pt-4 mt-4">
          <div>
            <span className="text-xs font-medium text-stone-500">Per person</span>
            <p className="text-lg font-extrabold text-amber-800">
              {formatBDT(pkg.pricePerPerson)}
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-stone-600">
            <Users className="h-4 w-4 text-stone-400" />
            {pkg.minGuests}–{pkg.maxGuests} guests
          </div>
        </div>
      </div>
    </Link>
  );
}
