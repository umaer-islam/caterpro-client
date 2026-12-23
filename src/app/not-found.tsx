import { ArrowLeft, ChefHat, Compass, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f5] px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 shadow-xs">
        <ChefHat className="h-8 w-8" />
      </div>

      <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-amber-800">
        Error 404 — Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
        This Table Isn&apos;t on Our Floor Plan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
        The page or catering menu you are looking for may have been moved,
        unpublished, or doesn&apos;t exist. Explore our active catering packages or
        head back home.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button variant="outline" size="lg">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
        <Link href="/packages">
          <Button size="lg">
            <UtensilsCrossed className="h-4 w-4" />
            Explore Catering Services
          </Button>
        </Link>
        <Link href="/assistant">
          <Button variant="secondary" size="lg">
            <Compass className="h-4 w-4" />
            Ask CaterPro AI
          </Button>
        </Link>
      </div>
    </div>
  );
}
