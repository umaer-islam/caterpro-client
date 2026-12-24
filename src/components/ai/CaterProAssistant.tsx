"use client";

import { Bot, Send, Sparkles, Star, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AiMarkdownMessage } from "@/components/ai/AiMarkdownMessage";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { ShimmerText } from "@/components/motion-brew/shimmer-text";
import ShinyText from "@/components/react-bits/ShinyText";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AiRecommendationResponse, GroundedAiPackage } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { StyledSelect } from "../ui/select";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  packages?: GroundedAiPackage[];
  suggestions?: string[];
}

export function CaterProAssistant() {
  const [message, setMessage] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [budgetPerPerson, setBudgetPerPerson] = useState("");
  const [dietary, setDietary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: "assistant",
      content:
        "Hello! I am CaterPro Assistant. Share your event type, estimated guest count, budget, or food preferences for grounded package recommendations—or ask me anything about booking, cancellation, and post-completion SSLCommerz payments.",
      suggestions: [
        "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
        "How does payment after service completion work on CaterPro?",
        "Corporate seminar buffet for 80 guests under BDT 1000/person",
      ],
    },
  ]);

  const submitQuery = async (overrideMessage?: string) => {
    const promptText = (overrideMessage ?? message).trim();
    if (!promptText || loading) return;

    setError("");
    setTurns((prev) => [...prev, { role: "user", content: promptText }]);
    if (!overrideMessage) setMessage("");
    setLoading(true);

    try {
      const dietaryList = dietary
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

      const res: AiRecommendationResponse = await api.ai.recommend({
        message: promptText,
        eventType: eventType || undefined,
        guestCount: guestCount ? Number(guestCount) : undefined,
        budgetTotal: budgetTotal ? Number(budgetTotal) : undefined,
        budgetPerPerson: budgetPerPerson ? Number(budgetPerPerson) : undefined,
        dietaryPreferences: dietaryList.length > 0 ? dietaryList : undefined,
      });

      setTurns((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply,
          packages: res.recommendedPackages,
          suggestions: res.followUpSuggestions,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach CaterPro Assistant right now."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="p-5 lg:col-span-4 h-fit">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Sparkles className="h-5 w-5 text-amber-700" />
          <h2 className="text-base font-bold text-stone-900">
            Event Preferences (Optional)
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Event Type
            </label>
            <StyledSelect
              value={eventType}
              onValueChange={setEventType}
              placeholder="Any event type"
              options={[
                { value: "", label: "Any event type" },
                { value: "wedding", label: "Wedding / Reception" },
                { value: "corporate", label: "Corporate / Conference" },
                { value: "birthday", label: "Birthday / Private Dinner" },
                { value: "anniversary", label: "Anniversary" },
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Guest Count
            </label>
            <input
              type="number"
              min={1}
              placeholder="e.g. 150"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Total Budget (BDT)
            </label>
            <input
              type="number"
              min={500}
              placeholder="e.g. 40000"
              value={budgetTotal}
              onChange={(e) => setBudgetTotal(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Max Budget / Person (BDT)
            </label>
            <input
              type="number"
              min={100}
              placeholder="e.g. 1200"
              value={budgetPerPerson}
              onChange={(e) => setBudgetPerPerson(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Dietary Tags (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. halal, vegetarian"
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              setEventType("");
              setGuestCount("");
              setBudgetTotal("");
              setBudgetPerPerson("");
              setDietary("");
            }}
          >
            Reset Preferences
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col overflow-hidden lg:col-span-8">
        <div className="flex items-center justify-between border-b border-stone-100 bg-amber-50/60 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                CaterPro Assistant
              </h2>
              <p className="text-xs text-stone-500">
                Grounded in live MongoDB published catering packages
              </p>
            </div>
          </div>
          <Badge tone="emerald">
            <ShinyText
              text="No invented pricing"
              color="#047857"
              shineColor="#6ee7b7"
              speed={3}
            />
          </Badge>
        </div>

        <div
          data-lenis-prevent
          className="flex-1 space-y-5 overflow-y-auto p-6 max-h-[540px]"
        >
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                turn.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  turn.role === "user"
                    ? "bg-stone-900 text-white whitespace-pre-line"
                    : "border border-stone-200 bg-stone-50/90 text-stone-800"
                }`}
              >
                {turn.role === "assistant" ? (
                  <AiMarkdownMessage content={turn.content} />
                ) : (
                  turn.content
                )}
              </div>

              {turn.packages && turn.packages.length > 0 && (
                <div className="mt-3 grid w-full gap-3 sm:grid-cols-2">
                  {turn.packages.map((pkg) => (
                    <Link
                      key={pkg.id}
                      href={`/packages/${pkg.id}`}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs transition hover:border-amber-400"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="amber">{pkg.categoryName}</Badge>
                          {pkg.ratingCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {pkg.ratingAverage.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <h4 className="mt-2 font-bold text-stone-900">
                          {pkg.title}
                        </h4>
                        <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                          <Users className="h-3.5 w-3.5" /> {pkg.minGuests}–
                          {pkg.maxGuests} guests
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                        <span className="text-sm font-extrabold text-amber-800">
                          {formatBDT(pkg.pricePerPerson)} / person
                        </span>
                        <span className="text-xs font-semibold text-amber-700">
                          View Package →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {turn.suggestions && turn.suggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {turn.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void submitQuery(suggestion)}
                      className="rounded-full border border-amber-200 bg-amber-50/70 px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-sm text-stone-500">
              <BrandIcon animated className="h-8 w-8 shrink-0" />
              <ShimmerText
                text="Checking live catering catalog with CaterPro Assistant..."
                duration={1.6}
                className="font-medium [--shimmer-base:#78716c] [--shimmer-shine:#b45309]"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuery();
          }}
          className="flex gap-2 border-t border-stone-100 bg-white p-4"
        >
          <input
            type="text"
            placeholder="Describe your event, menu preferences, or guest count..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
          />
          <Button type="submit" loading={loading} disabled={!message.trim()}>
            <Send className="h-4 w-4" />
            Ask AI
          </Button>
        </form>
      </Card>
    </div>
  );
}
