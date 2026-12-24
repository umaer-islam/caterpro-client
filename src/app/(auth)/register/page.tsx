"use client";

import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BrandLogo } from "@/components/brand/BrandLogo";
import Aurora from "@/components/react-bits/Aurora";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/Toast";
import { clearCachedToken } from "@/lib/api";
import { signIn, signUp } from "@/lib/auth-client";

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordChecks = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter (A–Z)", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a–z)", met: /[a-z]/.test(password) },
    { label: "One number (0–9)", met: /\d/.test(password) },
  ];
  const isPasswordStrong = passwordChecks.every((rule) => rule.met);

  const handleGoogleSignUp = async () => {
    setError("");
    clearCachedToken();
    setGoogleLoading(true);
    const res = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (res?.error) {
      setError(res.error.message || "Google sign-up failed");
      setGoogleLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanImage = image.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!isPasswordStrong) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, and a number."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (cleanImage && !isValidHttpUrl(cleanImage)) {
      setError("Profile photo URL must start with https:// or http://.");
      return;
    }

    setLoading(true);
    clearCachedToken();

    const payload: Parameters<typeof signUp.email>[0] & { phone?: string } = {
      name: cleanName,
      email: cleanEmail,
      password,
      ...(cleanImage ? { image: cleanImage } : {}),
      ...(cleanPhone ? { phone: cleanPhone } : {}),
    };

    const res = await signUp.email(payload);

    setLoading(false);

    if (res.error) {
      const msg = res.error.message || "Unable to create account";
      setError(
        /already|exists|duplicate/i.test(msg)
          ? "An account with this email address already exists. Please sign in instead."
          : msg
      );
      return;
    }

    showToast("Account created! Welcome to CaterPro.", "success");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[#faf8f5] p-6 md:p-10">
      <div className="w-full max-w-md md:max-w-5xl">
        <Card className="overflow-hidden border-stone-200 p-0 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.18)]">
          <div className="grid md:grid-cols-12">
            {/* Form Column (login-04 split style) */}
            <form onSubmit={handleRegister} className="p-6 sm:p-8 lg:p-10 md:col-span-7">
              <div className="flex flex-col items-center text-center">
                <Link
                  href="/"
                  className="group inline-flex items-center justify-center"
                  aria-label="CaterPro Home"
                >
                  <BrandLogo interactive className="h-11 w-auto" />
                </Link>
                <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-stone-900">
                  Create your CaterPro account
                </h1>
                <p className="mt-1 text-sm text-stone-500">
                  Book catering packages, track events, and manage payments.
                </p>
              </div>

              {error && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">
                    Full Name <span className="text-rose-600">*</span>
                  </Label>
                  <Input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amina Rahman"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">
                    Email Address <span className="text-rose-600">*</span>
                  </Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-phone">Phone Number</Label>
                    <Input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+88017..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-image">Photo URL</Label>
                    <Input
                      id="reg-image"
                      type="url"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-password">
                      Password <span className="text-rose-600">*</span>
                    </Label>
                    <Input
                      id="reg-password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Strong password"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-confirm">
                      Confirm Password <span className="text-rose-600">*</span>
                    </Label>
                    <Input
                      id="reg-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                    />
                  </div>
                </div>

                {password.length > 0 && (
                  <ul className="grid grid-cols-2 gap-1.5">
                    {passwordChecks.map((rule) => (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-1 text-[11px] font-medium ${
                          rule.met ? "text-emerald-700" : "text-stone-400"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            rule.met ? "text-emerald-600" : "text-stone-300"
                          }`}
                        />
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-start gap-2 rounded-xl border border-stone-200/80 bg-stone-50 p-3 text-xs text-stone-600">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    New accounts receive the <strong>Customer</strong> role by default.
                    Catering partner upgrades are authorized by an Administrator.
                  </span>
                </div>

                <Button type="submit" loading={loading} className="w-full" size="lg">
                  Create Account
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
                onClick={() => void handleGoogleSignUp()}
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
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-amber-800 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </form>

            {/* Right Visual Showcase Column (login-04) */}
            <div className="relative hidden overflow-hidden bg-stone-950 p-9 text-white md:col-span-5 md:flex md:flex-col md:justify-between">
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
                Join CaterPro
              </div>

              <div className="relative z-10 flex flex-col items-center py-8 text-center">
                <BrandIcon tone="light" animated className="h-24 w-24" />
                <h2 className="mt-5 font-serif text-2xl font-bold leading-snug">
                  One account for every celebration &amp; event
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                  Start booking verified kitchens immediately—or apply inside your
                  dashboard to become a Catering Partner.
                </p>
              </div>

              <div className="relative z-10 space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-stone-200 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>0% advance deposit on every booking request</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>Apply for Manager access via 3-step verification</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
