"use client";

import { ChefHat } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { signIn } from "@/lib/auth-client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const redirectPath = searchParams.get("redirect") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn.email({
      email,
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
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-700 text-white">
            <ChefHat className="h-5 w-5" />
          </div>
          <span className="font-serif text-2xl font-bold text-stone-900">
            CaterPro
          </span>
        </Link>

        <h1 className="mt-6 text-center text-xl font-bold text-stone-900">
          Welcome back
        </h1>
        <p className="mt-1 text-center text-sm text-stone-500">
          Sign in to manage bookings, menus, events, or payments.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          New to CaterPro?{" "}
          <Link
            href="/register"
            className="font-semibold text-amber-800 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf8f5]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
