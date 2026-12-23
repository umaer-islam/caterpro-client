"use client";

import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CaterPro Client Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f5] px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 shadow-xs">
        <AlertTriangle className="h-8 w-8" />
      </div>

      <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-rose-700">
        Unexpected Error
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
        Something Went Wrong in the Kitchen
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
        {error.message ||
          "We encountered an unexpected issue while loading this page. Please try again or return to the homepage."}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset} size="lg">
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
        <Link href="/">
          <Button variant="outline" size="lg">
            <ArrowLeft className="h-4 w-4" />
            Return to Homepage
          </Button>
        </Link>
      </div>
    </div>
  );
}
