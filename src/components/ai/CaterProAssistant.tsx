"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  Utensils,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiMarkdownMessage } from "@/components/ai/AiMarkdownMessage";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { MagneticButton } from "@/components/motion-brew/magnetic-button";
import { ShimmerText } from "@/components/motion-brew/shimmer-text";
import ShinyText from "@/components/react-bits/ShinyText";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/input";
import { StyledSelect } from "@/components/ui/select";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AiRecommendationResponse, GroundedAiPackage } from "@/lib/types";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  packages?: GroundedAiPackage[];
  suggestions?: string[];
  model?: string;
  groundedCount?: number;
}

const DIETARY_CHIPS = [
  "halal",
  "vegetarian",
  "vegan",
  "gluten-free",
  "seafood",
  "bbq",
];

const INITIAL_TURN: ChatTurn = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I am **CaterPro Assistant**. Share your event type, guest count, budget, or dietary preferences for grounded package recommendations—or ask me anything about booking, cancellation, and post-completion SSLCommerz payments.",
  suggestions: [
    "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
    "How does payment after service completion work on CaterPro?",
    "Corporate seminar buffet for 80 guests under BDT 1000/person",
  ],
};

interface CaterProAssistantProps {
  externalPrompt?: { id: number; text: string } | null;
  isDark?: boolean;
}

export function CaterProAssistant({
  externalPrompt = null,
  isDark = false,
}: CaterProAssistantProps) {
  const prefersReduced = useReducedMotion();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const lastExternalIdRef = useRef<number | null>(null);
  const idCounterRef = useRef(1);

  const [message, setMessage] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [budgetPerPerson, setBudgetPerPerson] = useState("");
  const [dietary, setDietary] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_TURN]);

  const parsedDietary = useMemo(
    () =>
      dietary
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    [dietary]
  );

  const activePrefCount = useMemo(() => {
    let count = 0;
    if (eventType) count += 1;
    if (guestCount) count += 1;
    if (budgetTotal) count += 1;
    if (budgetPerPerson) count += 1;
    if (parsedDietary.length > 0) count += 1;
    return count;
  }, [budgetPerPerson, budgetTotal, eventType, guestCount, parsedDietary.length]);

  const computedPerGuest = useMemo(() => {
    const g = Number(guestCount);
    const total = Number(budgetTotal);
    if (!Number.isFinite(g) || !Number.isFinite(total) || g <= 0 || total <= 0) {
      return null;
    }
    return Math.round(total / g);
  }, [budgetTotal, guestCount]);

  // Smoothly scroll chat container to newest turn
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el || turns.length <= 1) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [turns, loading, prefersReduced]);

  const submitQuery = async (overrideMessage?: string) => {
    const promptText = (overrideMessage ?? message).trim();
    if (!promptText || loading) return;

    const userTurnId = `u-${idCounterRef.current++}`;
    setError("");
    setTurns((prev) => [
      ...prev,
      { id: userTurnId, role: "user", content: promptText },
    ]);
    if (!overrideMessage) setMessage("");
    setLoading(true);

    try {
      const res: AiRecommendationResponse = await api.ai.recommend({
        message: promptText,
        eventType: eventType || undefined,
        guestCount: guestCount ? Number(guestCount) : undefined,
        budgetTotal: budgetTotal ? Number(budgetTotal) : undefined,
        budgetPerPerson: budgetPerPerson ? Number(budgetPerPerson) : undefined,
        dietaryPreferences: parsedDietary.length > 0 ? parsedDietary : undefined,
      });

      const assistantTurnId = `a-${idCounterRef.current++}`;
      setTurns((prev) => [
        ...prev,
        {
          id: assistantTurnId,
          role: "assistant",
          content: res.reply,
          packages: res.recommendedPackages,
          suggestions: res.followUpSuggestions,
          model: res.model,
          groundedCount: res.groundedCount,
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

  // Trigger query when user selects a prompt from the Prompt Gallery
  useEffect(() => {
    if (!externalPrompt || externalPrompt.id === lastExternalIdRef.current) {
      return;
    }
    lastExternalIdRef.current = externalPrompt.id;
    void submitQuery(externalPrompt.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const toggleDietaryChip = (tag: string) => {
    const set = new Set(parsedDietary);
    if (set.has(tag)) {
      set.delete(tag);
    } else {
      set.add(tag);
    }
    setDietary(Array.from(set).join(", "));
  };

  const resetPreferences = () => {
    setEventType("");
    setGuestCount("");
    setBudgetTotal("");
    setBudgetPerPerson("");
    setDietary("");
  };

  const applyBriefToChat = () => {
    const parts: string[] = [];
    parts.push(
      eventType ? `I am planning a ${eventType} event` : "Suggest suitable catering packages"
    );
    if (guestCount) parts.push(`for ${guestCount} guests`);
    if (budgetTotal) parts.push(`with a total budget of BDT ${Number(budgetTotal).toLocaleString()}`);
    if (budgetPerPerson) parts.push(`up to BDT ${Number(budgetPerPerson).toLocaleString()} per person`);
    if (parsedDietary.length > 0) parts.push(`preferring ${parsedDietary.join(", ")} options`);
    setMobileFiltersOpen(false);
    void submitQuery(`${parts.join(" ")}. Which live packages fit best?`);
  };

  const handleCopyTurn = async (turn: ChatTurn) => {
    try {
      await navigator.clipboard.writeText(turn.content);
      setCopiedId(turn.id);
      setTimeout(() => setCopiedId((prev) => (prev === turn.id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable in insecure context
    }
  };

  const handleResetChat = () => {
    setTurns([INITIAL_TURN]);
    setError("");
    setMessage("");
  };

  const briefFields = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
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
            { value: "outdoor", label: "Outdoor / BBQ Lounge" },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Guests
          </label>
          <Input
            type="number"
            min={1}
            placeholder="e.g. 120"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Per Person
          </label>
          <Input
            type="number"
            min={100}
            placeholder="BDT 950"
            value={budgetPerPerson}
            onChange={(e) => setBudgetPerPerson(e.target.value)}
            className="rounded-xl"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
          Total Budget (BDT)
        </label>
        <Input
          type="number"
          min={500}
          placeholder="e.g. 120000"
          value={budgetTotal}
          onChange={(e) => setBudgetTotal(e.target.value)}
          className="rounded-xl"
        />
        {computedPerGuest !== null && (
          <p className="mt-1.5 text-[11px] font-semibold text-amber-800">
            ≈ {formatBDT(computedPerGuest)} target / guest for {guestCount} guests
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
          Dietary Preferences
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DIETARY_CHIPS.map((tag) => {
            const active = parsedDietary.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleDietaryChip(tag)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                  active
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-stone-200 bg-stone-50 text-stone-600 hover:border-amber-400 hover:text-amber-800"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
        <Input
          type="text"
          placeholder="Custom tags (comma-separated)"
          value={dietary}
          onChange={(e) => setDietary(e.target.value)}
          className="mt-2 rounded-xl text-xs"
        />
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="button"
          size="md"
          disabled={loading}
          onClick={applyBriefToChat}
          className="w-full rounded-xl"
        >
          <Wand2 className="h-4 w-4" />
          Recommend from Brief
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full rounded-xl"
          onClick={resetPreferences}
          disabled={activePrefCount === 0}
        >
          Reset Preferences
        </Button>
      </div>
    </div>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Left Sticky Event Brief Builder (Desktop) / Collapsible Drawer (Mobile) */}
      <Card className="overflow-hidden rounded-3xl border-stone-200/90 bg-white/95 shadow-sm lg:sticky lg:top-24 lg:col-span-4">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-expanded={mobileFiltersOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left lg:pointer-events-none lg:border-b lg:border-stone-100"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Event Brief Builder
              </h2>
              <p className="text-[11px] text-stone-500">
                {activePrefCount > 0
                  ? `${activePrefCount} filter${activePrefCount === 1 ? "" : "s"} active`
                  : "Optional smart filters"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {activePrefCount > 0 && (
              <Badge tone="amber">{activePrefCount}</Badge>
            )}
            <ChevronDown
              className={`h-4 w-4 text-stone-500 transition-transform duration-200 ${
                mobileFiltersOpen ? "rotate-180" : ""
              }`}
            />
          </div>
        </button>

        {/* Desktop always visible */}
        <div className="hidden p-5 lg:block">{briefFields}</div>

        {/* Mobile animated collapse */}
        <AnimatePresence initial={false}>
          {mobileFiltersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-stone-100 lg:hidden"
            >
              <div className="p-5">{briefFields}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Right Live AI Chat Console */}
      <Card className="flex min-h-[540px] flex-col overflow-hidden rounded-3xl border-stone-200/90 bg-white shadow-[0_24px_60px_-28px_rgba(28,25,23,0.18)] lg:col-span-8 lg:min-h-[620px]">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-gradient-to-r from-amber-50/80 via-white to-stone-50/80 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-200/80 bg-white shadow-2xs">
              <BrandIcon animated className="h-7 w-7" />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
              />
            </div>
            <div>
              <h2 className="font-serif text-base font-bold text-stone-900">
                CaterPro Concierge
              </h2>
              <p className="text-[11px] text-stone-500">
                Real-time recommendations from published MongoDB menus
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="emerald">
              <ShinyText
                text="Zero invented pricing"
                color={isDark ? "#6ee7b7" : "#047857"}
                shineColor={isDark ? "#d1fae5" : "#6ee7b7"}
                speed={3.2}
              />
            </Badge>
            {turns.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetChat}
                className="rounded-xl px-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Chat</span>
              </Button>
            )}
          </div>
        </div>

        {/* Scrollable Message Thread */}
        <div
          ref={scrollAreaRef}
          data-lenis-prevent
          className="flex-1 space-y-5 overflow-y-auto bg-[#faf8f5]/45 p-4 sm:p-6 max-h-[560px]"
        >
          <AnimatePresence initial={false}>
            {turns.map((turn) => (
              <motion.div
                key={turn.id}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, y: 12, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`flex flex-col ${
                  turn.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`group relative max-w-[94%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed sm:max-w-[88%] ${
                    turn.role === "user"
                      ? "rounded-br-md bg-stone-900 text-white shadow-sm whitespace-pre-line"
                      : "rounded-bl-md border border-stone-200/90 bg-white text-stone-800 shadow-2xs"
                  }`}
                >
                  {turn.role === "assistant" ? (
                    <>
                      <AiMarkdownMessage content={turn.content} />
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-[10.5px] text-stone-500">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                            <Sparkles className="h-3 w-3" />
                            {turn.model || "CaterPro AI"}
                          </span>
                          {typeof turn.groundedCount === "number" && (
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 font-medium text-stone-600">
                              {turn.groundedCount} live menu
                              {turn.groundedCount === 1 ? "" : "s"} checked
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyTurn(turn)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                        >
                          {copiedId === turn.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    turn.content
                  )}
                </div>

                {/* Grounded Recommended Package Cards */}
                {turn.packages && turn.packages.length > 0 && (
                  <div className="mt-3 grid w-full gap-3 sm:grid-cols-2">
                    {turn.packages.map((pkg) => {
                      const estGuests = Number(guestCount);
                      const showEstimate =
                        Number.isFinite(estGuests) &&
                        estGuests >= pkg.minGuests &&
                        estGuests <= pkg.maxGuests;
                      return (
                        <Link
                          key={pkg.id}
                          href={`/packages/${pkg.id}`}
                          className="group/card flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
                        >
                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                            {pkg.coverImage ? (
                              <img
                                src={pkg.coverImage}
                                alt={pkg.title}
                                className="h-full w-full object-cover transition duration-500 group-hover/card:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-amber-50 text-amber-700">
                                <Utensils className="h-7 w-7 opacity-60" />
                              </div>
                            )}
                            <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                              <Badge
                                tone="amber"
                                className="bg-white/95 shadow-xs backdrop-blur-xs"
                              >
                                {pkg.categoryName}
                              </Badge>
                            </div>
                            {pkg.ratingCount > 0 && (
                              <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-stone-950/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {pkg.ratingAverage.toFixed(1)}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-4">
                            <div>
                              <h4 className="font-serif text-base font-bold leading-snug text-stone-900">
                                {pkg.title}
                              </h4>
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                                <Users className="h-3.5 w-3.5 text-amber-700" />
                                {pkg.minGuests}–{pkg.maxGuests} guests
                              </p>

                              {pkg.menuHighlights?.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1">
                                  {pkg.menuHighlights.slice(0, 2).map((item) => (
                                    <span
                                      key={item.name}
                                      className="max-w-full truncate rounded-md bg-stone-100 px-2 py-0.5 text-[10.5px] font-medium text-stone-600"
                                    >
                                      {item.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="mt-3 flex items-end justify-between gap-2 border-t border-stone-100 pt-2.5">
                              <div>
                                <p className="text-sm font-extrabold text-amber-800">
                                  {formatBDT(pkg.pricePerPerson)}{" "}
                                  <span className="text-[11px] font-medium text-stone-500">
                                    / person
                                  </span>
                                </p>
                                {showEstimate && (
                                  <p className="text-[10.5px] font-semibold text-emerald-700">
                                    Est. {formatBDT(pkg.pricePerPerson * estGuests)} for{" "}
                                    {estGuests}
                                  </p>
                                )}
                              </div>
                              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-700 transition group-hover/card:translate-x-0.5">
                                View
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Follow-up Suggestion Chips */}
                {turn.suggestions && turn.suggestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {turn.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={loading}
                        onClick={() => void submitQuery(suggestion)}
                        className="cursor-pointer rounded-full border border-amber-200/90 bg-amber-50/80 px-3.5 py-1.5 text-left text-xs font-medium text-amber-900 transition hover:border-amber-400 hover:bg-amber-100 disabled:opacity-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white px-4 py-3 text-sm text-stone-500 shadow-2xs"
            >
              <BrandIcon animated className="h-8 w-8 shrink-0" />
              <ShimmerText
                text="Matching live published menus to your brief..."
                duration={1.5}
                className="font-medium [--shimmer-base:#78716c] [--shimmer-shine:#b45309]"
              />
            </motion.div>
          )}

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}
        </div>

        {/* Sticky Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuery();
          }}
          className="border-t border-stone-200/80 bg-white p-3.5 sm:p-4"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              placeholder="Describe your event, budget, guest count, or dietary needs..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void submitQuery();
                }
              }}
              aria-label="Message CaterPro AI Assistant"
              className="max-h-28 min-h-[44px] flex-1 resize-none rounded-2xl border border-stone-300 bg-stone-50/70 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none"
            />
            <MagneticButton
              type="submit"
              variant="solid"
              size="md"
              strength={0.18}
              disabled={loading || !message.trim()}
              className="h-[44px] shrink-0 rounded-2xl bg-amber-700 px-5 text-white hover:bg-amber-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </MagneticButton>
          </div>
          <p className="mt-2 px-1 text-[11px] text-stone-400">
            Press <kbd className="rounded border border-stone-200 bg-stone-50 px-1 py-0.5 font-mono text-[10px]">Enter</kbd> to send ·{" "}
            <kbd className="rounded border border-stone-200 bg-stone-50 px-1 py-0.5 font-mono text-[10px]">Shift + Enter</kbd> for a new line.
          </p>
        </form>
      </Card>
    </div>
  );
}
