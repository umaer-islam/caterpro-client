"use client";

import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BrandLogo } from "@/components/brand/BrandLogo";
import Aurora from "@/components/react-bits/Aurora";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/Toast";
import { clearCachedToken } from "@/lib/api";
import { signIn } from "@/lib/auth-client";

function sanitizeRedirectPath(raw: string | null): string {
  if (
    !raw ||
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.startsWith("/\\")
  ) {
    return "/dashboard";
  }
  return raw;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const redirectPath = sanitizeRedirectPath(searchParams.get("redirect"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    const res = await signIn.social({
      provider: "google",
      callbackURL: redirectPath,
    });
    if (res?.error) {
      setError(res.error.message || "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    clearCachedToken();

    const res = await signIn.email({
      email: email.trim().toLowerCase(),
      password,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error.message || "Invalid email or password");
      return;
    }

    showToast("Signed in successfully", "success");
    router.push(redirectPath);
    router.refresh();
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[#faf8f5] p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <Card className="overflow-hidden border-stone-200 p-0 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.18)]">
          <div className="grid md:grid-cols-2">
            {/* Form Column (login-04) */}
            <form onSubmit={handleLogin} className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col items-center text-center">
                <Link
                  href="/"
                  className="group inline-flex items-center justify-center"
                  aria-label="CaterPro Home"
                >
                  <BrandLogo interactive className="h-11 w-auto" />
                </Link>
                <h1 className="mt-5 font-serif text-2xl font-bold tracking-tight text-stone-900">
                  Welcome back
                </h1>
                <p className="mt-1 text-balance text-sm text-stone-500">
                  Sign in to manage bookings, menus, events, or payments.
                </p>
              </div>

              {error && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email Address</Label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                <Button type="submit" loading={loading} className="w-full" size="lg">
                  Sign in
                </Button>
              </div>

              <div className="relative my-5 flex items-center justify-center">
                <div className="h-px w-full bg-stone-200" />
                <span className="absolute bg-white px-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Or continue with
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                loading={googleLoading}
                onClick={() => void handleGoogleLogin()}
                className="w-full"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </Button>

              <p className="mt-6 text-center text-sm text-stone-600">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-amber-800 hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </form>

            {/* Right Visual Showcase Column (login-04) */}
            <div className="relative hidden overflow-hidden bg-stone-950 p-10 text-white md:flex md:flex-col md:justify-between">
              <div className="pointer-events-none absolute inset-0 opacity-45">
                <Aurora
                  colorStops={["#b45309", "#f59e0b", "#78350f"]}
                  amplitude={0.8}
                  blend={0.65}
                  speed={0.4}
                  mouseInteraction={false}
                />
              </div>

              <div className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                Verified Hospitality Portal
              </div>

              <div className="relative z-10 flex flex-col items-center py-8 text-center">
                <BrandIcon tone="light" animated className="h-28 w-28" />
                <h2 className="mt-5 font-serif text-2xl font-bold leading-snug">
                  Plan events with total clarity &amp; zero upfront deposits
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                  Fixed per-person pricing, real-time preparation updates, and
                  server-verified SSLCommerz settlement after service completion.
                </p>
              </div>

              <div className="relative z-10 space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-stone-200 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Protected by BetterAuth &amp; JWKS-verified JWTs</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>Role-isolated dashboards for hosts, managers &amp; admins</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <p className="mt-5 px-6 text-center text-xs text-stone-500">
          By signing in, you agree to CaterPro&apos;s{" "}
          <Link href="/about" className="underline underline-offset-2 hover:text-stone-800">
            Platform Terms
          </Link>{" "}
          and{" "}
          <Link href="/contact" className="underline underline-offset-2 hover:text-stone-800">
            Support Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-[#faf8f5]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
