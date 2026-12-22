"use client";

import { ChefHat, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { signUp } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signUp.email({
      name,
      email,
      password,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error.message || "Unable to create account");
      return;
    }

    showToast("Account created! Welcome to CaterPro.", "success");
    router.push("/dashboard");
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
          Create your CaterPro account
        </h1>
        <p className="mt-1 text-center text-sm text-stone-500">
          Book catering packages, track events, and manage payments.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina Rahman"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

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
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-stone-50 p-3 text-xs text-stone-600 border border-stone-200/70">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
            <span>
              New accounts receive the <strong>Customer</strong> role by default.
              Catering partner upgrades are authorized by an Administrator.
            </span>
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-amber-800 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
