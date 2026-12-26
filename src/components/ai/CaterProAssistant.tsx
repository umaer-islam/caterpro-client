"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Plus,
  SlidersHorizontal,
  Star,
  Trash2,
  Users,
  Utensils,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AiMarkdownMessage } from "@/components/ai/AiMarkdownMessage";
import { AiThinkingStatus } from "@/components/ai/AiThinkingStatus";
import {
  buildChatTitle,
  chatHistoryStore,
  makeLocalId,
  nowTimestamp,
  type ChatTurn,
} from "@/components/ai/chatHistoryStore";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { StyledSelect } from "@/components/ui/select";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AiRecommendationResponse } from "@/lib/types";

const DIETARY_CHIPS = [
  "halal",
  "vegetarian",
  "vegan",
  "gluten-free",
  "seafood",
  "bbq",
];

const STARTER_PROMPTS = [
  "Compare all published Wedding Catering packages by price and guest minimum",
  "Birthday party for 80 guests with a budget of BDT 40,000",
  "How does payment after service completion work?",
];

export function CaterProAssistant() {
  const prefersReduced = useReducedMotion();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const sessions = useSyncExternalStore(
    chatHistoryStore.subscribe,
    chatHistoryStore.getSnapshot,
    chatHistoryStore.getServerSnapshot
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [budgetPerPerson, setBudgetPerPerson] = useState("");
  const [dietary, setDietary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [streamingTurnId, setStreamingTurnId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState("");

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeChatId) ?? null,
    [sessions, activeChatId]
  );

  const turns = useMemo(() => activeSession?.turns ?? [], [activeSession]);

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

  // Auto-scroll conversation stream to bottom (tracks progressive reveal too)
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el || turns.length === 0) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: streamingTurnId || prefersReduced ? "auto" : "smooth",
    });
  }, [turns, loading, streamedText, streamingTurnId, prefersReduced]);

  // Progressive typewriter reveal strictly for newly received AI responses
  useEffect(() => {
    if (!streamingTurnId) return undefined;
    const turn = turns.find((t) => t.id === streamingTurnId);
    if (!turn || prefersReduced) {
      return undefined;
    }

    const full = turn.content;
    let cursor = 0;
    const stepSize = Math.max(2, Math.ceil(full.length / 180));

    const timer = window.setInterval(() => {
      cursor = Math.min(full.length, cursor + stepSize);
      if (cursor < full.length) {
        const nextSpace = full.indexOf(" ", cursor);
        if (nextSpace !== -1 && nextSpace - cursor < 8) {
          cursor = nextSpace + 1;
        }
      }
      setStreamedText(full.slice(0, cursor));
      if (cursor >= full.length) {
        window.clearInterval(timer);
        setStreamingTurnId(null);
        setStreamedText("");
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, [streamingTurnId, turns, prefersReduced]);

  const submitQuery = async (overrideMessage?: string) => {
    const promptText = (overrideMessage ?? message).trim();
    if (!promptText || loading) return;

    const now = nowTimestamp();
    const userTurn: ChatTurn = {
      id: makeLocalId("au"),
      role: "user",
      content: promptText,
    };

    let targetChatId = activeChatId;
    if (!targetChatId || !sessions.some((s) => s.id === targetChatId)) {
      targetChatId = makeLocalId("chat");
      chatHistoryStore.upsertSession({
        id: targetChatId,
        title: buildChatTitle(promptText),
        updatedAt: now,
        turns: [userTurn],
      });
      setActiveChatId(targetChatId);
    } else {
      chatHistoryStore.appendTurn(targetChatId, userTurn, now);
    }

    setError("");
    if (!overrideMessage) setMessage("");
    if (inputRef.current) inputRef.current.style.height = "auto";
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

      const assistantTurn: ChatTurn = {
        id: makeLocalId("aa"),
        role: "assistant",
        content: res.reply,
        packages: res.recommendedPackages,
        suggestions: res.followUpSuggestions,
      };
      chatHistoryStore.appendTurn(targetChatId, assistantTurn, nowTimestamp());
      if (!prefersReduced) {
        setStreamedText("");
        setStreamingTurnId(assistantTurn.id);
      }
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

  const toggleDietaryChip = (tag: string) => {
    const set = new Set(parsedDietary);
    if (set.has(tag)) set.delete(tag);
    else set.add(tag);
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
      eventType
        ? `I am planning a ${eventType} event`
        : "Suggest suitable catering packages"
    );
    if (guestCount) parts.push(`for ${guestCount} guests`);
    if (budgetTotal) {
      parts.push(`with a total budget of BDT ${Number(budgetTotal).toLocaleString()}`);
    }
    if (budgetPerPerson) {
      parts.push(`under BDT ${Number(budgetPerPerson).toLocaleString()} per person`);
    }
    if (parsedDietary.length > 0) {
      parts.push(`with ${parsedDietary.join(", ")} options`);
    }
    setSidebarOpen(false);
    void submitQuery(`${parts.join(" ")}. Compare the best live options.`);
  };

  const handleCopyTurn = async (turn: ChatTurn) => {
    try {
      await navigator.clipboard.writeText(turn.content);
      setCopiedId(turn.id);
      setTimeout(
        () => setCopiedId((prev) => (prev === turn.id ? null : prev)),
        1800
      );
    } catch {
      // Clipboard unavailable
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setError("");
    setMessage("");
    setSidebarOpen(false);
    inputRef.current?.focus();
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    setError("");
    setSidebarOpen(false);
  };

  const handleDeleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    chatHistoryStore.deleteSession(chatId);
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setError("");
    }
  };

  const handleClearAllChats = () => {
    chatHistoryStore.clearAll();
    setActiveChatId(null);
    setError("");
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };

  const preferencesForm = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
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

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Guests
          </label>
          <Input
            type="number"
            min={1}
            placeholder="120"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="h-9 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Max / Guest
          </label>
          <Input
            type="number"
            min={100}
            placeholder="BDT 950"
            value={budgetPerPerson}
            onChange={(e) => setBudgetPerPerson(e.target.value)}
            className="h-9 rounded-xl text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Total Budget (BDT)
        </label>
        <Input
          type="number"
          min={500}
          placeholder="e.g. 120000"
          value={budgetTotal}
          onChange={(e) => setBudgetTotal(e.target.value)}
          className="h-9 rounded-xl text-sm"
        />
        {computedPerGuest !== null && (
          <p className="mt-1.5 text-[11px] font-medium text-amber-800">
            ≈ {formatBDT(computedPerGuest)} / guest
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Dietary
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DIETARY_CHIPS.map((tag) => {
            const active = parsedDietary.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleDietaryChip(tag)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                  active
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:border-amber-400 hover:text-amber-800"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="button"
          size="sm"
          disabled={loading}
          onClick={applyBriefToChat}
          className="w-full rounded-xl"
        >
          Apply to chat
        </Button>
        {activePrefCount > 0 && (
          <button
            type="button"
            onClick={resetPreferences}
            className="cursor-pointer py-1 text-xs font-medium text-stone-500 transition hover:text-stone-800"
          >
            Clear filters ({activePrefCount})
          </button>
        )}
      </div>
    </div>
  );

  const isEmpty = turns.length === 0;
  const canSend = !loading && message.trim().length > 0;

  return (
    <div className="relative flex h-[calc(100dvh-5rem)] w-full overflow-hidden bg-[#faf8f5] sm:h-[calc(100dvh-6rem)] dark:bg-[#12100e]">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="assistant-mobile-backdrop"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-stone-950/35 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            key="assistant-mobile-sidebar"
            initial={prefersReduced ? false : { x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{
              duration: prefersReduced ? 0 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-label="Chat history and filters"
            className="fixed inset-y-0 left-0 z-40 flex w-[288px] max-w-[85vw] flex-col border-r border-stone-200/80 bg-white shadow-2xl shadow-stone-950/15 lg:hidden dark:border-[#2a241f] dark:bg-[#171411] dark:shadow-black/50"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-stone-100 px-4 dark:border-[#2a241f]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                <MessageSquare className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
                Chats
              </div>
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="cursor-pointer rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="cp-thin-scroll flex-1 overflow-y-auto p-3" data-lenis-prevent>
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={handleNewChat}
                className="mb-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-semibold text-stone-800 transition hover:border-amber-400 hover:bg-amber-50/60 dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-100 dark:hover:border-amber-500/50 dark:hover:bg-amber-500/10"
              >
                <Plus className="h-4 w-4" />
                New chat
              </motion.button>

              {sessions.length > 0 && (
                <div className="mb-4">
                  <div className="mb-1.5 flex items-center justify-between px-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      Recent
                    </span>
                    <button
                      type="button"
                      onClick={handleClearAllChats}
                      className="cursor-pointer text-[11px] font-medium text-stone-400 transition hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="space-y-0.5">
                    <AnimatePresence initial={false}>
                      {sessions.map((session) => {
                        const isActive = session.id === activeChatId;
                        return (
                          <motion.div
                            key={session.id}
                            layout={!prefersReduced}
                            initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={prefersReduced ? undefined : { opacity: 0, x: -10, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelectChat(session.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleSelectChat(session.id);
                              }
                            }}
                            className={`group relative flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                              isActive
                                ? "bg-amber-50 font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
                                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
                            }`}
                          >
                            <span className="min-w-0 flex-1 truncate">
                              {session.title}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteChat(session.id, e)}
                              aria-label={`Delete chat ${session.title}`}
                              className="shrink-0 cursor-pointer rounded-md p-1 text-stone-400 transition hover:bg-white hover:text-rose-600 dark:hover:bg-[#171411] dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              <div className="border-t border-stone-100 pt-3 dark:border-[#2a241f]">
                <button
                  type="button"
                  onClick={() => setShowFilters((prev) => !prev)}
                  aria-expanded={showFilters}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-50 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
                    Event Filters
                    {activePrefCount > 0 ? ` (${activePrefCount})` : ""}
                  </span>
                  <motion.span
                    animate={{ rotate: showFilters ? 180 : 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="text-stone-400"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {showFilters && (
                    <motion.div
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-1 pb-2 pt-3">{preferencesForm}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <p className="shrink-0 border-t border-stone-100 px-4 py-2.5 text-[11px] text-stone-400 dark:border-[#2a241f] dark:text-stone-500">
              Chats are saved locally in your browser.
            </p>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Smooth Collapsible History & Preferences Rail */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarOpen ? 288 : 0,
          opacity: sidebarOpen ? 1 : 0,
        }}
        transition={{
          duration: prefersReduced ? 0 : 0.36,
          ease: [0.22, 1, 0.36, 1],
        }}
        aria-hidden={!sidebarOpen}
        aria-label="Chat history and filters"
        className={`relative hidden shrink-0 overflow-hidden bg-white lg:flex lg:flex-col dark:bg-[#171411] ${
          sidebarOpen
            ? "border-r border-stone-200/80 dark:border-[#2a241f]"
            : "border-r border-transparent pointer-events-none"
        }`}
      >
        <motion.div
          initial={false}
          animate={{ x: sidebarOpen ? 0 : -16 }}
          transition={{
            duration: prefersReduced ? 0 : 0.36,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex h-full w-[288px] flex-col"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-stone-100 px-4 dark:border-[#2a241f]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              <MessageSquare className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
              Chats
            </div>
            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.92 }}
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="cursor-pointer rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
            >
              <PanelLeftClose className="h-4 w-4" />
            </motion.button>
          </div>

          <div className="cp-thin-scroll flex-1 overflow-y-auto p-3" data-lenis-prevent>
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              onClick={handleNewChat}
              className="mb-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-semibold text-stone-800 transition hover:border-amber-400 hover:bg-amber-50/60 dark:border-[#342c24] dark:bg-[#1f1a16] dark:text-stone-100 dark:hover:border-amber-500/50 dark:hover:bg-amber-500/10"
            >
              <Plus className="h-4 w-4" />
              New chat
            </motion.button>

            {/* Saved Local Chat History */}
            {sessions.length > 0 && (
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between px-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                    Recent
                  </span>
                  <button
                    type="button"
                    onClick={handleClearAllChats}
                    className="cursor-pointer text-[11px] font-medium text-stone-400 transition hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    Clear all
                  </button>
                </div>
                <div className="space-y-0.5">
                  <AnimatePresence initial={false}>
                    {sessions.map((session) => {
                      const isActive = session.id === activeChatId;
                      return (
                        <motion.div
                          key={session.id}
                          layout={!prefersReduced}
                          initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={prefersReduced ? undefined : { opacity: 0, x: -12, height: 0 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          role="button"
                          tabIndex={sidebarOpen ? 0 : -1}
                          onClick={() => handleSelectChat(session.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectChat(session.id);
                            }
                          }}
                          className={`group relative flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                            isActive
                              ? "font-semibold text-amber-900 dark:text-amber-200"
                              : "text-stone-600 hover:bg-stone-100/80 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b]/80 dark:hover:text-stone-100"
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="assistant-active-chat"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 34,
                              }}
                              aria-hidden="true"
                              className="absolute inset-0 -z-0 rounded-xl bg-amber-50 dark:bg-amber-500/15"
                            />
                          )}
                          <span className="relative z-10 min-w-0 flex-1 truncate">
                            {session.title}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteChat(session.id, e)}
                            tabIndex={sidebarOpen ? 0 : -1}
                            aria-label={`Delete chat ${session.title}`}
                            className="relative z-10 shrink-0 cursor-pointer rounded-md p-1 text-stone-400 opacity-0 transition hover:bg-white hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-[#171411] dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Collapsible Optional Event Filters */}
            <div className="border-t border-stone-100 pt-3 dark:border-[#2a241f]">
              <button
                type="button"
                tabIndex={sidebarOpen ? 0 : -1}
                onClick={() => setShowFilters((prev) => !prev)}
                aria-expanded={showFilters}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-50 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
                  Event Filters
                  {activePrefCount > 0 ? ` (${activePrefCount})` : ""}
                </span>
                <motion.span
                  animate={{ rotate: showFilters ? 180 : 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="text-stone-400"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {showFilters && (
                  <motion.div
                    initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-1 pb-2 pt-3">{preferencesForm}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <p className="shrink-0 border-t border-stone-100 px-4 py-2.5 text-[11px] text-stone-400 dark:border-[#2a241f] dark:text-stone-500">
            Chats are saved locally in your browser.
          </p>
        </motion.div>
      </motion.aside>

      {/* Main Centered Chat Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Subtle Minimal Top Bar */}
        <div className="flex h-12 shrink-0 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? "Hide sidebar" : "Show chats and filters"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-[#241f1b] dark:hover:text-stone-100"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={sidebarOpen ? "open" : "closed"}
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.8, rotate: -10 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.8, rotate: 10 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex"
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="h-4 w-4" />
                  ) : (
                    <PanelLeft className="h-4 w-4" />
                  )}
                </motion.span>
              </AnimatePresence>
              <span className="hidden sm:inline">
                Chats
                {sessions.length > 0 ? ` (${sessions.length})` : ""}
              </span>
            </motion.button>
          </div>

          {!isEmpty && (
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <Plus className="h-3.5 w-3.5" />
              New chat
            </button>
          )}
        </div>

        {/* Scrollable Conversation Stream */}
        <div
          ref={scrollAreaRef}
          data-lenis-prevent
          className="cp-thin-scroll flex-1 overflow-y-auto px-4 sm:px-6"
        >
          {isEmpty ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-10 text-center">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <BrandIcon animated className="h-14 w-14" />
              </motion.div>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06 }}
                className="mt-5 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl"
              >
                How can I help plan your event?
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 }}
                className="mt-2.5 max-w-md text-sm text-stone-500"
              >
                Compare live published catering packages, estimate totals by
                guest count, or ask how booking works.
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18 }}
                className="mt-8 grid w-full gap-2.5 sm:grid-cols-3"
              >
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitQuery(prompt)}
                    className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-4 text-left text-[13px] leading-snug text-stone-700 transition hover:border-amber-400 hover:shadow-xs"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight className="mt-3 h-3.5 w-3.5 text-stone-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-700" />
                  </button>
                ))}
              </motion.div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-7 pb-8 pt-2">
              <AnimatePresence initial={false}>
                {turns.map((turn) => {
                  const isStreaming =
                    turn.role === "assistant" &&
                    turn.id === streamingTurnId &&
                    !prefersReduced;
                  const visibleContent = isStreaming
                    ? streamedText
                    : turn.content;

                  return (
                    <motion.div
                      key={turn.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className={
                        turn.role === "user" ? "flex justify-end" : "flex gap-3.5"
                      }
                    >
                      {turn.role === "user" ? (
                        <div className="max-w-[82%] rounded-3xl rounded-br-lg bg-stone-900 px-4.5 py-3 text-[14.5px] leading-relaxed text-white whitespace-pre-line dark:bg-amber-600 dark:text-[#fffaf2]">
                          {turn.content}
                        </div>
                      ) : (
                        <>
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-900/[0.04] dark:bg-white/[0.06]">
                            <BrandIcon animated={isStreaming} className="h-4.5 w-4.5" />
                          </div>

                          <div className="group min-w-0 flex-1 space-y-4">
                            <div>
                              <AiMarkdownMessage content={visibleContent} />
                              {isStreaming && (
                                <motion.span
                                  aria-hidden="true"
                                  animate={{ opacity: [1, 0, 1] }}
                                  transition={{ duration: 0.75, repeat: Infinity }}
                                  className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 rounded-full bg-amber-500"
                                />
                              )}
                            </div>

                            {/* Clean Recommended Package Cards */}
                            {!isStreaming && turn.packages && turn.packages.length > 0 && (
                              <motion.div
                                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                className="grid gap-3 pt-1 sm:grid-cols-2"
                              >
                                {turn.packages.map((pkg, pkgIdx) => {
                                  const estGuests = Number(guestCount);
                                  const showEstimate =
                                    Number.isFinite(estGuests) &&
                                    estGuests >= pkg.minGuests &&
                                    estGuests <= pkg.maxGuests;
                                  return (
                                    <motion.div
                                      key={pkg.id}
                                      initial={
                                        prefersReduced
                                          ? false
                                          : { opacity: 0, y: 10, scale: 0.98 }
                                      }
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      transition={{
                                        duration: 0.28,
                                        delay: pkgIdx * 0.08,
                                        ease: [0.22, 1, 0.36, 1],
                                      }}
                                    >
                                      <Link
                                        href={`/packages/${pkg.id}`}
                                        className="group/card flex h-full items-center gap-3 rounded-2xl bg-stone-900/[0.03] p-2.5 transition hover:bg-amber-500/[0.09] dark:bg-white/[0.04] dark:hover:bg-amber-500/[0.11]"
                                      >
                                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-200/70 dark:bg-stone-800">
                                          {pkg.coverImage ? (
                                            <img
                                              src={pkg.coverImage}
                                              alt={pkg.title}
                                              className="h-full w-full object-cover transition duration-300 group-hover/card:scale-105"
                                            />
                                          ) : (
                                            <div className="flex h-full w-full items-center justify-center text-amber-700">
                                              <Utensils className="h-5 w-5 opacity-60" />
                                            </div>
                                          )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                          <h4 className="truncate text-sm font-semibold text-stone-900 dark:text-[#f5f0e8]">
                                            {pkg.title}
                                          </h4>
                                          <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-stone-500 dark:text-stone-400">
                                            <span className="inline-flex items-center gap-1">
                                              <Users className="h-3 w-3" />
                                              {pkg.minGuests}–{pkg.maxGuests}
                                            </span>
                                            {pkg.ratingCount > 0 && (
                                              <span className="inline-flex items-center gap-0.5">
                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                {pkg.ratingAverage.toFixed(1)}
                                              </span>
                                            )}
                                          </div>
                                          <p className="mt-1 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-400">
                                            {formatBDT(pkg.pricePerPerson)} / guest
                                            {showEstimate && (
                                              <span className="ml-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                                                · {formatBDT(pkg.pricePerPerson * estGuests)}
                                              </span>
                                            )}
                                          </p>
                                        </div>

                                        <ArrowUpRight className="mr-1 h-4 w-4 shrink-0 text-stone-400 transition group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-amber-600 dark:group-hover/card:text-amber-400" />
                                      </Link>
                                    </motion.div>
                                  );
                                })}
                              </motion.div>
                            )}

                            {/* Subtle Action Row & Follow-ups */}
                            {!isStreaming && (
                              <motion.div
                                initial={prefersReduced ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.22 }}
                                className="space-y-3"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyTurn(turn)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-stone-400 transition hover:bg-stone-900/[0.05] hover:text-stone-700 dark:hover:bg-white/[0.06] dark:hover:text-stone-200"
                                  >
                                    {copiedId === turn.id ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-500" />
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

                                {turn.suggestions && turn.suggestions.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {turn.suggestions.map((suggestion) => (
                                      <button
                                        key={suggestion}
                                        type="button"
                                        disabled={loading}
                                        onClick={() => void submitQuery(suggestion)}
                                        className="cursor-pointer rounded-full bg-stone-900/[0.04] px-3 py-1.5 text-xs text-stone-600 transition hover:bg-amber-500/12 hover:text-amber-800 disabled:opacity-50 dark:bg-white/[0.05] dark:text-stone-300 dark:hover:bg-amber-500/15 dark:hover:text-amber-200"
                                      >
                                        {suggestion}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </div>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {loading && <AiThinkingStatus />}

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean Floating Bottom Composer */}
        <div className="shrink-0 px-4 pb-4 pt-2 sm:px-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuery();
            }}
            className="mx-auto max-w-3xl"
          >
            <div className="flex items-end gap-2 rounded-[28px] border border-stone-200/85 bg-white py-2 pl-5 pr-2 shadow-[0_14px_38px_-18px_rgba(28,25,23,0.18)] transition-all focus-within:border-amber-500/55 focus-within:ring-2 focus-within:ring-amber-500/15 dark:border-white/[0.08] dark:bg-[#1a1714] dark:focus-within:border-amber-400/45 dark:focus-within:ring-amber-400/15">
              <textarea
                ref={inputRef}
                rows={1}
                placeholder="Ask about menus, budgets, guest capacity, or booking…"
                value={message}
                onChange={handleTextareaChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submitQuery();
                  }
                }}
                aria-label="Message CaterPro AI"
                className="max-h-36 min-h-[40px] flex-1 resize-none border-0 bg-transparent py-2 text-[14.5px] leading-6 text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-[#f5f0e8] dark:placeholder:text-stone-500"
              />
              <motion.button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                whileTap={prefersReduced || !canSend ? undefined : { scale: 0.9 }}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all ${
                  canSend
                    ? "cursor-pointer bg-amber-600 text-white shadow-[0_6px_16px_-6px_rgba(217,119,6,0.7)] hover:bg-amber-500"
                    : "cursor-not-allowed bg-stone-900/[0.08] text-stone-400 dark:bg-white/[0.08] dark:text-stone-500"
                }`}
              >
                <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.25} />
              </motion.button>
            </div>
            <p className="mt-2 text-center text-[11px] text-stone-400">
              Grounded in live published packages · No invented pricing
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
