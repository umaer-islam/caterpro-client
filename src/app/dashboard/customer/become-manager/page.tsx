"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { BecomeManagerSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ManagerApplication } from "@/lib/types";

const SPECIALTY_OPTIONS = [
  "Wedding Catering",
  "Corporate Events",
  "Birthday Parties",
  "Outdoor BBQ",
  "Traditional Kacchi",
  "Vegetarian & Vegan",
  "Desserts & Live Stations",
  "Family Gatherings",
];

const STEPS = [
  { id: 1, title: "Business Identity" },
  { id: 2, title: "Kitchen & Capacity" },
  { id: 3, title: "Short Q&A & Submit" },
] as const;

export default function BecomeManagerPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [latest, setLatest] = useState<ManagerApplication | null>(null);
  const [history, setHistory] = useState<ManagerApplication[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [serviceAreas, setServiceAreas] = useState("");
  const [yearsExperience, setYearsExperience] = useState("2");
  const [maxGuestCapacity, setMaxGuestCapacity] = useState("300");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [hygieneCertified, setHygieneCertified] = useState(false);
  const [whyJoin, setWhyJoin] = useState("");
  const [sampleMenuHighlight, setSampleMenuHighlight] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const prefillFromApp = (app: ManagerApplication) => {
    setBusinessName(app.businessName);
    setBusinessPhone(app.businessPhone);
    setBusinessAddress(app.businessAddress);
    setServiceAreas(app.serviceAreas);
    setYearsExperience(String(app.yearsExperience));
    setMaxGuestCapacity(String(app.maxGuestCapacity));
    setSpecialties(app.specialties);
    setHygieneCertified(app.hygieneCertified);
    setWhyJoin(app.whyJoin);
    setSampleMenuHighlight(app.sampleMenuHighlight);
    setPortfolioUrl(app.portfolioUrl || "");
  };

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.managerApplications.getMine();
      setLatest(res.latest);
      setHistory(res.history);
      if (!res.latest) {
        setShowForm(true);
      } else {
        setShowForm(false);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load application status",
        "error"
      );
      setShowForm(true);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    api.managerApplications
      .getMine()
      .then((res) => {
        if (!active) return;
        setLatest(res.latest);
        setHistory(res.history);
        setShowForm(!res.latest);
      })
      .catch((err) => {
        if (!active) return;
        showToast(
          err instanceof Error ? err.message : "Failed to load application status",
          "error"
        );
        setShowForm(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const toggleSpecialty = (label: string) => {
    setSpecialties((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const validateStep = (currentStep: 1 | 2 | 3): string | null => {
    if (currentStep === 1) {
      if (businessName.trim().length < 2) return "Enter your catering business name.";
      if (businessPhone.trim().length < 6) return "Enter a valid business phone number.";
      if (businessAddress.trim().length < 5) return "Enter your kitchen or business address.";
      if (serviceAreas.trim().length < 2) return "Specify the areas or cities you serve.";
    }
    if (currentStep === 2) {
      const exp = Number(yearsExperience);
      const cap = Number(maxGuestCapacity);
      if (!Number.isFinite(exp) || exp < 0 || exp > 60)
        return "Years of experience must be between 0 and 60.";
      if (!Number.isFinite(cap) || cap < 10 || cap > 50000)
        return "Max guest capacity must be between 10 and 50,000.";
      if (specialties.length === 0)
        return "Select at least one catering specialty.";
    }
    if (currentStep === 3) {
      if (whyJoin.trim().length < 20)
        return "Please write at least 20 characters about your kitchen and why you want to join.";
      if (sampleMenuHighlight.trim().length < 10)
        return "Please share 1–2 signature dishes or service strengths (at least 10 characters).";
      if (portfolioUrl.trim()) {
        try {
          const parsed = new URL(portfolioUrl.trim());
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return "Portfolio link must start with http:// or https://";
          }
        } catch {
          return "Enter a valid portfolio URL (or leave blank).";
        }
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      showToast(err, "error");
      return;
    }
    setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep(3);
    if (err) {
      showToast(err, "error");
      return;
    }
    setSubmitting(true);
    try {
      await api.managerApplications.submit({
        businessName: businessName.trim(),
        businessPhone: businessPhone.trim(),
        businessAddress: businessAddress.trim(),
        serviceAreas: serviceAreas.trim(),
        yearsExperience: Number(yearsExperience),
        maxGuestCapacity: Number(maxGuestCapacity),
        specialties,
        hygieneCertified,
        whyJoin: whyJoin.trim(),
        sampleMenuHighlight: sampleMenuHighlight.trim(),
        portfolioUrl: portfolioUrl.trim() || undefined,
      });
      showToast(
        "Application submitted! Platform administrators have been notified.",
        "success"
      );
      setStep(1);
      await loadStatus();
    } catch (submitErr) {
      showToast(
        submitErr instanceof Error
          ? submitErr.message
          : "Failed to submit application",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <BecomeManagerSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Become a Catering Manager
          </h1>
          <p className="text-sm text-stone-500">
            Complete this short verification questionnaire. Our admins will review
            your profile and notify you with a decision.
          </p>
        </div>
        <Link href="/dashboard/customer/profile">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Button>
        </Link>
      </div>

      {/* Live Status Banner */}
      {latest && !showForm && (
        <Card
          className={`p-6 border ${
            latest.status === "approved"
              ? "border-emerald-200 bg-emerald-50/40"
              : latest.status === "rejected"
                ? "border-rose-200 bg-rose-50/40"
                : "border-amber-200 bg-amber-50/40"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  latest.status === "approved"
                    ? "bg-emerald-100 text-emerald-700"
                    : latest.status === "rejected"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {latest.status === "approved" && (
                  <CheckCircle2 className="h-6 w-6" />
                )}
                {latest.status === "rejected" && <XCircle className="h-6 w-6" />}
                {latest.status === "pending" && <Clock className="h-6 w-6" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-bold text-stone-900">
                    {latest.businessName}
                  </h2>
                  <Badge
                    tone={
                      latest.status === "approved"
                        ? "emerald"
                        : latest.status === "rejected"
                          ? "rose"
                          : "amber"
                    }
                  >
                    {latest.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  Submitted {formatDateTime(latest.createdAt)}
                  {latest.reviewedAt
                    ? ` • Reviewed ${formatDateTime(latest.reviewedAt)}`
                    : ""}
                </p>

                {latest.status === "pending" && (
                  <p className="mt-3 text-sm text-stone-700">
                    Your manager application is currently in the Admin review
                    queue. Administrators have been notified and you will receive
                    an alert here and in your Notifications inbox once reviewed.
                  </p>
                )}

                {latest.adminMessage && (
                  <div className="mt-3 rounded-xl border border-stone-200 bg-white p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-stone-500">
                      Message from Admin
                      {latest.reviewedByName ? ` (${latest.reviewedByName})` : ""}
                    </p>
                    <p className="mt-1 text-sm text-stone-800">
                      {latest.adminMessage}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {latest.status === "approved" && (
                <Link href="/dashboard/manager">
                  <Button>
                    Go to Manager Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
              {latest.status === "rejected" && (
                <Button
                  onClick={() => {
                    prefillFromApp(latest);
                    setStep(1);
                    setShowForm(true);
                  }}
                >
                  Update &amp; Re-Apply
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Multi-Step Q&A Application Form */}
      {showForm && (
        <Card className="overflow-hidden shadow-[0_14px_38px_-20px_rgba(28,25,23,0.16)]">
          <CardHeader
            title="Catering Partner Application"
            description="3 quick steps to verify your kitchen & business details"
            action={
              <Badge tone="amber">
                <ChefHat className="h-3.5 w-3.5" />
                Step {step} of 3
              </Badge>
            }
          />

          {/* Step Indicator */}
          <div className="border-b border-stone-100 bg-stone-50/70 px-6 py-4">
            <div className="grid grid-cols-3 gap-3">
              {STEPS.map((s) => {
                const active = s.id === step;
                const done = s.id < step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.id < step) setStep(s.id);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? "border-amber-600 bg-white text-amber-900 shadow-xs"
                        : done
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 cursor-pointer"
                          : "border-stone-200 bg-transparent text-stone-400"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        active
                          ? "bg-amber-700 text-white"
                          : done
                            ? "bg-emerald-600 text-white"
                            : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {done ? "✓" : s.id}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-w-3xl">
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Catering Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Royal Spice Catering"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Business Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Kitchen / Office Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="House, Road, Area, City"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Service Areas / Cities Covered *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceAreas}
                    onChange={(e) => setServiceAreas(e.target.value)}
                    placeholder="e.g. Dhaka, Gazipur, Narayanganj"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      required
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Max Guest Capacity per Event *
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={50000}
                      required
                      value={maxGuestCapacity}
                      onChange={(e) => setMaxGuestCapacity(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Cuisine &amp; Event Specialties * (pick one or more)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SPECIALTY_OPTIONS.map((opt) => {
                      const selected = specialties.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleSpecialty(opt)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            selected
                              ? "border-amber-700 bg-amber-700 text-white"
                              : "border-stone-300 bg-white text-stone-700 hover:border-amber-400"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hygieneCertified}
                    onChange={(e) => setHygieneCertified(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-amber-700"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-900">
                      <ShieldCheck className="h-4 w-4 text-emerald-700" />
                      Food Safety &amp; Hygiene Compliance
                    </p>
                    <p className="mt-0.5 text-xs text-stone-600">
                      I confirm our kitchen follows proper food-handling hygiene
                      standards and local catering regulations.
                    </p>
                  </div>
                </label>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Q1. Tell us about your kitchen and why you want to join CaterPro *
                  </label>
                  <textarea
                    rows={4}
                    minLength={20}
                    maxLength={1000}
                    required
                    value={whyJoin}
                    onChange={(e) => setWhyJoin(e.target.value)}
                    placeholder="Briefly describe your culinary team, event track record, and service standards..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Q2. What are 1–2 signature dishes or service strengths? *
                  </label>
                  <textarea
                    rows={3}
                    minLength={10}
                    maxLength={600}
                    required
                    value={sampleMenuHighlight}
                    onChange={(e) => setSampleMenuHighlight(e.target.value)}
                    placeholder="Share a couple of standout dishes, live stations, or plating strengths..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Portfolio / Website / Social Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-5">
              <div className="flex gap-2">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </Button>
                )}
                {latest && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                )}
              </div>

              {step < 3 ? (
                <Button type="button" onClick={handleNext}>
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" loading={submitting}>
                  Submit Manager Application
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* Application History */}
      {history.length > 1 && (
        <Card className="p-6">
          <h3 className="font-serif text-lg font-bold text-stone-900">
            Previous Applications
          </h3>
          <div className="mt-3 space-y-2.5">
            {history.slice(1).map((app) => (
              <div
                key={app._id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-stone-900">{app.businessName}</p>
                  <p className="text-stone-500">
                    {formatDateTime(app.createdAt)}
                  </p>
                  {app.adminMessage && (
                    <p className="mt-1 text-stone-700">
                      Admin Note: {app.adminMessage}
                    </p>
                  )}
                </div>
                <Badge
                  tone={
                    app.status === "approved"
                      ? "emerald"
                      : app.status === "rejected"
                        ? "rose"
                        : "amber"
                  }
                >
                  {app.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
