import { ArrowLeft, Star, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/packages/BookingForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { EmbeddedMenuItem, MenuCourse } from "@/lib/types";

export const dynamic = "force-dynamic";

const COURSE_LABELS: Record<MenuCourse, string> = {
  starter: "Starters & Appetizers",
  main: "Main Courses",
  side: "Sides & Accompaniments",
  dessert: "Desserts",
  beverage: "Beverages",
};

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let pkg;
  try {
    pkg = await api.packages.getById(id);
  } catch {
    notFound();
  }

  const groupedMenu = pkg.menuItems.reduce<Record<MenuCourse, EmbeddedMenuItem[]>>(
    (acc, item) => {
      acc[item.course].push(item);
      return acc;
    },
    { starter: [], main: [], side: [], dessert: [], beverage: [] }
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-amber-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Packages
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-8 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
            {pkg.coverImage ? (
              <img
                src={pkg.coverImage}
                alt={pkg.title}
                className="aspect-[16/9] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-amber-50/70 text-amber-800">
                <UtensilsCrossed className="h-12 w-12" />
                <span className="mt-2 text-sm font-semibold">No cover image uploaded</span>
              </div>
            )}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">{pkg.categoryName || "Catering"}</Badge>
                {pkg.dietaryTags.map((tag) => (
                  <Badge key={tag} tone="emerald">
                    {tag}
                  </Badge>
                ))}
                {pkg.ratingCount > 0 && (
                  <span className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-stone-800">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {pkg.ratingAverage.toFixed(1)} ({pkg.ratingCount} reviews)
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
                {pkg.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-stone-500">
                Catered by{" "}
                <span className="text-stone-800">
                  {pkg.managerName || "CaterPro Partner"}
                </span>
              </p>

              <p className="mt-4 leading-relaxed text-stone-700">
                {pkg.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-4 border-t border-stone-100 pt-5 text-sm text-stone-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users className="h-4 w-4 text-amber-700" />
                  {pkg.minGuests} – {pkg.maxGuests} guests
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <UtensilsCrossed className="h-4 w-4 text-amber-700" />
                  {pkg.menuItems.length} curated menu items
                </span>
              </div>
            </div>
          </div>

          {/* Embedded Menu Section */}
          <Card className="p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Included Menu Courses
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Every item below is locked into your booking snapshot for historical accuracy.
            </p>

            <div className="mt-6 space-y-6">
              {(Object.keys(COURSE_LABELS) as MenuCourse[]).map((course) => {
                const items = groupedMenu[course];
                if (!items || items.length === 0) return null;
                return (
                  <div key={course}>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      {COURSE_LABELS[course]}
                    </h3>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      {items.map((item, idx) => (
                        <div
                          key={item._id || idx}
                          className="rounded-xl border border-stone-200 bg-stone-50/60 p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-stone-900">
                              {item.name}
                            </h4>
                            {item.isSignature && (
                              <Badge tone="amber">Signature</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-stone-600">
                            {item.description}
                          </p>
                          {item.dietaryTags.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {item.dietaryTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-stone-600 border border-stone-200"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Customer Reviews */}
          <Card className="p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Verified Customer Reviews
            </h2>
            {pkg.recentReviews && pkg.recentReviews.length > 0 ? (
              <div className="mt-5 space-y-4">
                {pkg.recentReviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-xl border border-stone-100 bg-stone-50/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">
                        {review.customerName}
                      </span>
                      <span className="text-xs text-stone-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-stone-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone-500">
                No reviews yet. Customers can leave a review after event completion.
              </p>
            )}
          </Card>
        </div>

        {/* Right Booking Sidebar */}
        <div className="lg:col-span-4">
          <BookingForm pkg={pkg} />
        </div>
      </div>
    </div>
  );
}
