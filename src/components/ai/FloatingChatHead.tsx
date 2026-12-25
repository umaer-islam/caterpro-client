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
import {
  buildChatTitle,
  chatHistoryStore,
  makeLocalId,
  nowTimestamp,
  type ChatTurn,
} from "@/components/ai/chatHistoryStore";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { ShimmerText } from "@/components/motion-brew/shimmer-text";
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

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeChatId) ?? null,
    [sessions, activeChatId]
  );
  const turns = useMemo(() => activeSession?.turns ?? [], [activeSession]);

  // Hide widget on the dedicated full-screen /assistant workspace
  const hidden = pathname === "/assistant";
  // Keep clear of the mobile sticky booking bar on /packages/[id]
  const liftOnMobile = /^\/packages\/[^/]+$/.test(pathname);

  // Close with Escape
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

  // Auto-focus composer when opened
  useEffect(() => {
    if (!open || showHistory) return;
    const id = setTimeout(() => inputRef.current?.focus(), 140);
    return () => clearTimeout(id);
  }, [open, showHistory]);

  // Auto-scroll conversation stream to bottom
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!open || !el || turns.length === 0) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [open, turns, loading, prefersReduced]);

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

  return (
    <div
      className={`fixed right-4 z-[45] flex flex-col items-end gap-3 sm:right-6 ${
        liftOnMobile ? "bottom-24 lg:bottom-6" : "bottom-5 sm:bottom-6"
      }`}
    >
      {/* Floating Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="CaterPro AI Chat"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.92 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.94 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-3 bottom-3 z-[46] flex h-[min(78dvh,560px)] flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-[0_28px_70px_-20px_rgba(28,25,23,0.34)] sm:static sm:inset-auto sm:h-[550px] sm:w-[390px] sm:max-h-[calc(100dvh-7.5rem)]"
          >
            {/* Header */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-stone-200/80 bg-white px-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50">
                  <BrandIcon animated={loading} className="h-5 w-5" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate font-serif text-sm font-bold text-stone-900">
                    CaterPro AI
                  </p>
                  <p className="truncate text-[10.5px] text-stone-500">
                    {loading ? "Checking menus…" : "Live catalog concierge"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowHistory((prev) => !prev)}
                    aria-label="Toggle chat history"
                    title="Chat history"
                    className={`cursor-pointer rounded-lg p-1.5 transition ${
                      showHistory
                        ? "bg-amber-100 text-amber-800"
                        : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    <History className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNewChat}
                  aria-label="Start new chat"
                  title="New chat"
                  className="cursor-pointer rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <Link
                  href="/assistant"
                  onClick={() => setOpen(false)}
                  aria-label="Open full assistant page"
                  title="Open full view"
                  className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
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
                  title="Minimize"
                  className="cursor-pointer rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Body: History Drawer OR Conversation */}
            {showHistory ? (
              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto bg-[#faf8f5] p-3"
              >
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Saved in browser
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      chatHistoryStore.clearAll();
                      setActiveChatId(null);
                      setShowHistory(false);
                    }}
                    className="cursor-pointer text-[11px] font-medium text-stone-400 transition hover:text-rose-600"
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
                        className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs transition ${
                          active
                            ? "bg-amber-50 font-semibold text-amber-900"
                            : "bg-white text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate">
                          {session.title}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteChat(session.id, e)}
                          aria-label={`Delete chat ${session.title}`}
                          className="shrink-0 cursor-pointer rounded-md p-1 text-stone-400 transition hover:bg-white hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                ref={scrollAreaRef}
                data-lenis-prevent
                className="flex-1 overflow-y-auto bg-[#faf8f5]/70 px-4 py-4"
              >
                {turns.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                    <BrandIcon animated className="h-12 w-12" />
                    <h3 className="mt-3 font-serif text-xl font-bold text-stone-900">
                      Ask CaterPro AI
                    </h3>
                    <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-stone-500">
                      Get live catering menu recommendations, budget math, or
                      booking answers.
                    </p>

                    <div className="mt-5 w-full space-y-2">
                      {QUICK_STARTERS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void submitQuery(prompt)}
                          className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-stone-200/90 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-stone-700 transition hover:border-amber-400 hover:text-amber-900"
                        >
                          <span>{prompt}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-stone-400 transition group-hover:text-amber-700" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {turns.map((turn) => (
                      <div
                        key={turn.id}
                        className={
                          turn.role === "user"
                            ? "flex justify-end"
                            : "flex gap-2.5"
                        }
                      >
                        {turn.role === "user" ? (
                          <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-900 px-3.5 py-2.5 text-[13px] leading-relaxed text-white whitespace-pre-line">
                            {turn.content}
                          </div>
                        ) : (
                          <>
                            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white">
                              <BrandIcon className="h-3.5 w-3.5" />
                            </div>

                            <div className="min-w-0 flex-1 space-y-2.5">
                              <div className="text-[13px]">
                                <AiMarkdownMessage content={turn.content} />
                              </div>

                              {turn.packages && turn.packages.length > 0 && (
                                <div className="space-y-2 pt-0.5">
                                  {turn.packages.slice(0, 3).map((pkg) => (
                                    <Link
                                      key={pkg.id}
                                      href={`/packages/${pkg.id}`}
                                      onClick={() => setOpen(false)}
                                      className="group/card flex items-center gap-2.5 rounded-xl border border-stone-200/90 bg-white p-2 transition hover:border-amber-400"
                                    >
                                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                                        {pkg.coverImage ? (
                                          <img
                                            src={pkg.coverImage}
                                            alt={pkg.title}
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          <div className="flex h-full w-full items-center justify-center text-amber-700">
                                            <Utensils className="h-4 w-4 opacity-60" />
                                          </div>
                                        )}
                                      </div>

                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-semibold text-stone-900">
                                          {pkg.title}
                                        </p>
                                        <div className="flex items-center gap-1.5 text-[10.5px] text-stone-500">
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
                                        <p className="text-[11px] font-bold text-amber-800">
                                          {formatBDT(pkg.pricePerPerson)} / guest
                                        </p>
                                      </div>
                                      <ArrowUpRight className="mr-0.5 h-3.5 w-3.5 shrink-0 text-stone-400 group-hover/card:text-amber-700" />
                                    </Link>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(turn)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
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

                              {turn.suggestions && turn.suggestions.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {turn.suggestions.slice(0, 2).map((s) => (
                                    <button
                                      key={s}
                                      type="button"
                                      disabled={loading}
                                      onClick={() => void submitQuery(s)}
                                      className="cursor-pointer rounded-full border border-stone-200 bg-white px-2.5 py-1 text-left text-[11px] text-stone-600 transition hover:border-amber-400 hover:text-amber-800 disabled:opacity-50"
                                    >
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ))}

                    {loading && (
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white">
                          <BrandIcon animated className="h-3.5 w-3.5" />
                        </div>
                        <ShimmerText
                          text="Thinking…"
                          duration={1.4}
                          className="text-xs font-medium [--shimmer-base:#78716c] [--shimmer-shine:#b45309]"
                        />
                      </div>
                    )}

                    {error && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        {error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Composer */}
            {!showHistory && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitQuery();
                }}
                className="shrink-0 border-t border-stone-200/80 bg-white p-2.5"
              >
                <div className="flex items-end gap-2 rounded-2xl border border-stone-200 bg-stone-50/80 p-1.5 pl-3 focus-within:border-amber-500/70 focus-within:bg-white">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    placeholder="Ask about menus or budgets…"
                    value={message}
                    onChange={handleTextareaChange}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void submitQuery();
                      }
                    }}
                    aria-label="Message CaterPro AI"
                    className="max-h-28 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-[13px] leading-snug text-stone-900 placeholder:text-stone-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-stone-900 text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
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
        className={`group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-amber-500/80 bg-[#141210] text-white shadow-[0_14px_34px_-8px_rgba(28,25,23,0.55),0_0_0_4px_rgba(245,158,11,0.16)] transition-shadow hover:shadow-[0_18px_38px_-8px_rgba(217,119,6,0.5),0_0_0_6px_rgba(245,158,11,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 sm:h-14 sm:w-14 ${
          open ? "hidden sm:flex" : "flex"
        }`}
      >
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

        {/* Live Online Dot */}
        {!open && (
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#141210] bg-emerald-500"
          />
        )}

        {/* Saved Chats Count Badge */}
        {!open && sessions.length > 0 && (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-amber-600 px-1 text-[10px] font-bold text-white shadow-xs">
            {sessions.length > 9 ? "9+" : sessions.length}
          </span>
        )}
      </motion.button>
    </div>
  );
}
