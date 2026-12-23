import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Access Denied | CaterPro",
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f5] px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 shadow-xs">
        <ShieldAlert className="h-8 w-8" />
      </div>

      <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-amber-800">
        Error 403 — Unauthorized Access
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
        You Don&apos;t Have Permission for This Area
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
        This page is restricted to a different CaterPro account role. Switch to
        your assigned dashboard or return to the homepage.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button variant="outline" size="lg">
            <ArrowLeft className="h-4 w-4" />
            Return to Homepage
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button size="lg">
            <LayoutDashboard className="h-4 w-4" />
            Go to My Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
