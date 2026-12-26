"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  History,
  Maximize2,
  Plus,
  Star,
  Trash2,
  Users,
  Utensils,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AiRecommendationResponse } from "@/lib/types";

const QUICK_STARTERS = [
  "Compare Wedding Catering packages",
  "Birthday party for 80 guests, budget 40,000 BDT",
  "How does Pay After Completion work?",
];

export function FloatingChatHead() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const sessions = useSyncExternalStore(
    chatHistoryStore.subscribe,
    chatHistoryStore.getSnapshot,
    chatHistoryStore.getServerSnapshot
  );

  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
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

  const hidden = pathname === "/assistant";
  const liftOnMobile = /^\/packages\/[^/]+$/.test(pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setShowHistory(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || showHistory) return;
    const id = setTimeout(() => inputRef.current?.focus(), 140);
    return () => clearTimeout(id);
  }, [open, showHistory]);

  // Auto-scroll conversation stream to bottom (tracks progressive reveal too)
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!open || !el || turns.length === 0) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: streamingTurnId || prefersReduced ? "auto" : "smooth",
    });
  }, [open, turns, loading, streamedText, streamingTurnId, prefersReduced]);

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
      // Avoid slicing mid-word when possible for cleaner reading rhythm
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
      id: makeLocalId("wu"),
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
    setShowHistory(false);
    if (!overrideMessage) setMessage("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setLoading(true);

    try {
      const res: AiRecommendationResponse = await api.ai.recommend({
        message: promptText,
      });

      const assistantTurn: ChatTurn = {
        id: makeLocalId("wa"),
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

  const handleCopy = async (turn: ChatTurn) => {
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
    setShowHistory(false);
    setError("");
    setMessage("");
  };

  const handleDeleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    chatHistoryStore.deleteSession(chatId);
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setError("");
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  };

  if (hidden) return null;

  const canSend = !loading && message.trim().length > 0;

  return (
    <div
      className={`fixed right-4 z-[45] flex flex-col items-end gap-3 sm:right-6 ${
        liftOnMobile ? "bottom-24 lg:bottom-6" : "bottom-5 sm:bottom-6"
      }`}
    >
      {/* Sleek Minimal Floating Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="CaterPro AI Chat"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.95 }
            }
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-3 bottom-3 z-[46] flex h-[min(78dvh,560px)] flex-col overflow-hidden rounded-[26px] border border-stone-200/70 bg-white/92 shadow-[0_32px_80px_-24px_rgba(12,10,9,0.38)] backdrop-blur-2xl sm:static sm:inset-auto sm:h-[540px] sm:w-[388px] sm:max-h-[calc(100dvh-7.5rem)] dark:border-white/[0.08] dark:bg-[#14110e]/92 dark:shadow-[0_36px_90px_-20px_rgba(0,0,0,0.82)]"
          >
            {/* Subtle top ambient amber sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_70%_70%_at_50%_-10%,rgba(245,158,11,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_70%_at_50%_-10%,rgba(245,158,11,0.18),transparent_70%)]"
            />

            {/* Minimal Header */}
            <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-stone-900/[0.06] px-4 dark:border-white/[0.06]">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative flex h-7 w-7 shrink-0 items-center justify-center">
                  <BrandIcon animated={loading} className="h-6 w-6" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#14110e]"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate font-serif text-[14.5px] font-bold tracking-tight text-stone-900 dark:text-[#f5f0e8]">
                    CaterPro AI
                  </p>
                  <p className="truncate text-[10.5px] font-medium text-stone-500 dark:text-stone-400">
                    {loading ? "Checking live menus…" : "Live catalog concierge"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5">
                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowHistory((prev) => !prev)}
                    aria-label="Toggle chat history"
                    title="Chat history"
                    className={`cursor-pointer rounded-full p-2 transition ${
                      showHistory
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "text-stone-500 hover:bg-stone-900/[0.05] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.07] dark:hover:text-[#f5f0e8]"
                    }`}
                  >
                    <History className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNewChat}
                  aria-label="Start new chat"
                  title="New chat"
                  className="cursor-pointer rounded-full p-2 text-stone-500 transition hover:bg-stone-900/[0.05] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.07] dark:hover:text-[#f5f0e8]"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <Link
                  href="/assistant"
                  onClick={() => setOpen(false)}
                  aria-label="Open full assistant page"
                  title="Expand"
                  className="rounded-full p-2 text-stone-500 transition hover:bg-stone-900/[0.05] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.07] dark:hover:text-[#f5f0e8]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setShowHistory(false);
                  }}
                  aria-label="Minimize chat"
                  title="Close"
                  className="cursor-pointer rounded-full p-2 text-stone-500 transition hover:bg-stone-900/[0.05] hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/[0.07] dark:hover:text-[#f5f0e8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Body: History Drawer OR Conversation */}
            <AnimatePresence mode="wait" initial={false}>
              {showHistory ? (
                <motion.div
                  key="history"
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  data-lenis-prevent
                  className="cp-thin-scroll relative z-10 flex-1 overflow-y-auto p-3"
                >
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                      Recent chats
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        chatHistoryStore.clearAll();
                        setActiveChatId(null);
                        setShowHistory(false);
                      }}
                      className="cursor-pointer text-[11px] font-medium text-stone-400 transition hover:text-rose-500"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="space-y-1">
                    {sessions.map((session) => {
                      const active = session.id === activeChatId;
                      return (
                        <div
                          key={session.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setActiveChatId(session.id);
                            setShowHistory(false);
                            setError("");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setActiveChatId(session.id);
                              setShowHistory(false);
                              setError("");
                            }
                          }}
                          className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-[12.5px] transition ${
                            active
                              ? "bg-amber-500/12 font-semibold text-amber-800 dark:text-amber-300"
                              : "text-stone-700 hover:bg-stone-900/[0.04] dark:text-stone-300 dark:hover:bg-white/[0.05]"
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">
                            {session.title}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteChat(session.id, e)}
                            aria-label={`Delete chat ${session.title}`}
                            className="shrink-0 cursor-pointer rounded-full p-1 text-stone-400 opacity-70 transition hover:bg-stone-900/[0.06] hover:text-rose-500 hover:opacity-100 dark:hover:bg-white/[0.08]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="chat"
                  ref={scrollAreaRef}
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  data-lenis-prevent
                  className="cp-thin-scroll relative z-10 flex-1 overflow-y-auto px-4 py-4"
                >
                  {turns.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-4 text-center">
                      <motion.div
                        initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        className="relative flex items-center justify-center"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute h-20 w-20 rounded-full bg-amber-500/15 blur-2xl"
                        />
                        <BrandIcon animated className="relative h-12 w-12" />
                      </motion.div>

                      <motion.h3
                        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06, duration: 0.3 }}
                        className="mt-4 font-serif text-[22px] font-bold tracking-tight text-stone-900 dark:text-[#f5f0e8]"
                      >
                        How can I help?
                      </motion.h3>
                      <motion.p
                        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.3 }}
                        className="mt-1 max-w-[250px] text-[12.5px] leading-relaxed text-stone-500 dark:text-stone-400"
                      >
                        Ask about live menus, guest budgets, or how booking works.
                      </motion.p>

                      <div className="mt-6 w-full space-y-1.5">
                        {QUICK_STARTERS.map((prompt, idx) => (
                          <motion.button
                            key={prompt}
                            type="button"
                            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={prefersReduced ? undefined : { x: 2 }}
                            whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                            transition={{
                              delay: 0.14 + idx * 0.05,
                              duration: 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            onClick={() => void submitQuery(prompt)}
                            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-stone-900/[0.035] px-4 py-3 text-left text-[12.5px] font-medium text-stone-700 transition-colors hover:bg-amber-500/[0.1] hover:text-amber-900 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-amber-500/[0.12] dark:hover:text-amber-200"
                          >
                            <span>{prompt}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-400 transition-all group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-amber-600 dark:group-hover:text-amber-400" />
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {turns.map((turn) => {
                        const isStreaming =
                          turn.role === "assistant" && turn.id === streamingTurnId;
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
                              turn.role === "user"
                                ? "flex justify-end"
                                : "flex gap-2.5"
                            }
                          >
                            {turn.role === "user" ? (
                              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-stone-900 px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-xs whitespace-pre-line dark:bg-amber-600 dark:text-[#fffaf2]">
                                {turn.content}
                              </div>
                            ) : (
                              <>
                                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900/[0.04] dark:bg-white/[0.06]">
                                  <BrandIcon animated={isStreaming} className="h-3.5 w-3.5" />
                                </div>

                                <div className="min-w-0 flex-1 space-y-2.5">
                                  <div className="text-[13px]">
                                    <AiMarkdownMessage content={visibleContent} />
                                    {isStreaming && (
                                      <motion.span
                                        aria-hidden="true"
                                        animate={{ opacity: [1, 0, 1] }}
                                        transition={{ duration: 0.75, repeat: Infinity }}
                                        className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 rounded-full bg-amber-500"
                                      />
                                    )}
                                  </div>

                                  {!isStreaming && turn.packages && turn.packages.length > 0 && (
                                    <motion.div
                                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                      className="space-y-1.5 pt-0.5"
                                    >
                                      {turn.packages.slice(0, 3).map((pkg, pkgIdx) => (
                                        <motion.div
                                          key={pkg.id}
                                          initial={prefersReduced ? false : { opacity: 0, y: 10, scale: 0.98 }}
                                          animate={{ opacity: 1, y: 0, scale: 1 }}
                                          transition={{
                                            duration: 0.28,
                                            delay: pkgIdx * 0.08,
                                            ease: [0.22, 1, 0.36, 1],
                                          }}
                                        >
                                          <Link
                                            href={`/packages/${pkg.id}`}
                                            onClick={() => setOpen(false)}
                                            className="group/card flex items-center gap-2.5 rounded-2xl bg-stone-900/[0.03] p-2 transition hover:bg-amber-500/[0.09] dark:bg-white/[0.04] dark:hover:bg-amber-500/[0.11]"
                                          >
                                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-stone-200/70 dark:bg-stone-800">
                                              {pkg.coverImage ? (
                                                <img
                                                  src={pkg.coverImage}
                                                  alt={pkg.title}
                                                  className="h-full w-full object-cover transition-transform duration-300 group-hover/card:scale-105"
                                                />
                                              ) : (
                                                <div className="flex h-full w-full items-center justify-center text-amber-700">
                                                  <Utensils className="h-4 w-4 opacity-60" />
                                                </div>
                                              )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                              <p className="truncate text-xs font-semibold text-stone-900 dark:text-[#f5f0e8]">
                                                {pkg.title}
                                              </p>
                                              <div className="flex items-center gap-1.5 text-[10.5px] text-stone-500 dark:text-stone-400">
                                                <span className="inline-flex items-center gap-0.5">
                                                  <Users className="h-2.5 w-2.5" />
                                                  {pkg.minGuests}–{pkg.maxGuests}
                                                </span>
                                                {pkg.ratingCount > 0 && (
                                                  <span className="inline-flex items-center gap-0.5">
                                                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                                                    {pkg.ratingAverage.toFixed(1)}
                                                  </span>
                                                )}
                                              </div>
                                              <p className="text-[11px] font-bold text-amber-700 tabular-nums dark:text-amber-400">
                                                {formatBDT(pkg.pricePerPerson)} / guest
                                              </p>
                                            </div>
                                            <ArrowUpRight className="mr-1 h-3.5 w-3.5 shrink-0 text-stone-400 transition group-hover/card:text-amber-600 dark:group-hover/card:text-amber-400" />
                                          </Link>
                                        </motion.div>
                                      ))}
                                    </motion.div>
                                  )}

                                  {!isStreaming && (
                                    <motion.div
                                      initial={prefersReduced ? false : { opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      transition={{ duration: 0.22 }}
                                      className="space-y-2"
                                    >
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => void handleCopy(turn)}
                                          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium text-stone-400 transition hover:bg-stone-900/[0.05] hover:text-stone-700 dark:hover:bg-white/[0.06] dark:hover:text-stone-200"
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
                                          {turn.suggestions.slice(0, 2).map((s) => (
                                            <button
                                              key={s}
                                              type="button"
                                              disabled={loading}
                                              onClick={() => void submitQuery(s)}
                                              className="cursor-pointer rounded-full bg-stone-900/[0.04] px-3 py-1 text-left text-[11px] text-stone-600 transition hover:bg-amber-500/12 hover:text-amber-800 disabled:opacity-50 dark:bg-white/[0.05] dark:text-stone-300 dark:hover:bg-amber-500/15 dark:hover:text-amber-200"
                                            >
                                              {s}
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

                      {loading && <AiThinkingStatus />}

                      {error && (
                        <div className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                          {error}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Seamless Single-Pill Composer (zero double border box) */}
            {!showHistory && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitQuery();
                }}
                className="relative z-10 shrink-0 px-3 pb-3 pt-1"
              >
                <div className="flex items-end gap-2 rounded-[24px] border border-stone-200/80 bg-stone-900/[0.03] py-1.5 pl-4 pr-1.5 transition-all focus-within:border-amber-500/50 focus-within:ring-2 focus-within:ring-amber-500/15 dark:border-white/[0.08] dark:bg-white/[0.045] dark:focus-within:border-amber-400/45 dark:focus-within:ring-amber-400/15">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    placeholder="Message CaterPro AI…"
                    value={message}
                    onChange={handleTextareaChange}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void submitQuery();
                      }
                    }}
                    aria-label="Message CaterPro AI"
                    className="max-h-28 min-h-[36px] flex-1 resize-none border-0 bg-transparent py-2 text-[13.5px] leading-5 text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-[#f5f0e8] dark:placeholder:text-stone-500"
                  />
                  <motion.button
                    type="submit"
                    disabled={!canSend}
                    aria-label="Send message"
                    whileTap={prefersReduced || !canSend ? undefined : { scale: 0.9 }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                      canSend
                        ? "cursor-pointer bg-amber-600 text-white shadow-[0_6px_16px_-6px_rgba(217,119,6,0.7)] hover:bg-amber-500"
                        : "cursor-not-allowed bg-stone-900/[0.08] text-stone-400 dark:bg-white/[0.08] dark:text-stone-500"
                    }`}
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
                  </motion.button>
                </div>
              </form>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Circular Chat Head Trigger Button */}
      <motion.button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setShowHistory(false);
        }}
        aria-label={open ? "Close CaterPro AI chat" : "Open CaterPro AI chat"}
        aria-expanded={open}
        whileHover={prefersReduced ? undefined : { scale: 1.07 }}
        whileTap={prefersReduced ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        className={`group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-amber-500/70 bg-[#141210] text-white shadow-[0_14px_34px_-8px_rgba(28,25,23,0.55),0_0_0_4px_rgba(245,158,11,0.14)] transition-shadow hover:shadow-[0_18px_38px_-8px_rgba(217,119,6,0.55),0_0_0_6px_rgba(245,158,11,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 sm:h-14 sm:w-14 ${
          open ? "hidden sm:flex" : "flex"
        }`}
      >
        {!open && !prefersReduced && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.32, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 rounded-full border border-amber-400/60"
          />
        )}

        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={prefersReduced ? false : { rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={prefersReduced ? undefined : { rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <X className="h-5 w-5 text-amber-300" />
            </motion.span>
          ) : (
            <motion.span
              key="head"
              initial={prefersReduced ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? undefined : { scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-center"
            >
              <BrandIcon tone="light" animated className="h-8 w-8" />
            </motion.span>
          )}
        </AnimatePresence>

        {!open && (
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-[#141210]"
          />
        )}

        {!open && sessions.length > 0 && (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white ring-2 ring-[#141210]">
            {sessions.length > 9 ? "9+" : sessions.length}
          </span>
        )}
      </motion.button>
    </div>
  );
}
