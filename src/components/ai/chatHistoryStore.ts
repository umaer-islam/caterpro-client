"use client";

import type { GroundedAiPackage } from "@/lib/types";

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  packages?: GroundedAiPackage[];
  suggestions?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  turns: ChatTurn[];
}

const STORAGE_KEY = "caterpro_ai_chats_v1";
const MAX_SESSIONS = 25;
const EMPTY_SESSIONS: ChatSession[] = [];

let cachedSessions: ChatSession[] | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): ChatSession[] {
  if (typeof window === "undefined") return EMPTY_SESSIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_SESSIONS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_SESSIONS;
    return parsed
      .filter(
        (item): item is ChatSession =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as ChatSession).id === "string" &&
          typeof (item as ChatSession).title === "string" &&
          Array.isArray((item as ChatSession).turns)
      )
      .slice(0, MAX_SESSIONS);
  } catch {
    return EMPTY_SESSIONS;
  }
}

function writeToStorage(next: ChatSession[]): void {
  cachedSessions = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / privacy-mode storage errors gracefully
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): ChatSession[] {
  if (cachedSessions === null) {
    cachedSessions = readFromStorage();
  }
  return cachedSessions;
}

function getServerSnapshot(): ChatSession[] {
  return EMPTY_SESSIONS;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedSessions = readFromStorage();
      listeners.forEach((l) => l());
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function buildChatTitle(firstMessage: string): string {
  const clean = firstMessage.replace(/\s+/g, " ").trim();
  if (!clean) return "New chat";
  return clean.length > 48 ? `${clean.slice(0, 48).trimEnd()}…` : clean;
}

export function makeLocalId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${ts}-${rand}`;
}

export function nowTimestamp(): number {
  return Date.now();
}

export const chatHistoryStore = {
  subscribe,
  getSnapshot,
  getServerSnapshot,

  upsertSession(session: ChatSession): void {
    const current = getSnapshot();
    const rest = current.filter((item) => item.id !== session.id);
    const next = [session, ...rest].slice(0, MAX_SESSIONS);
    writeToStorage(next);
  },

  appendTurn(sessionId: string, turn: ChatTurn, updatedAt: number): void {
    const current = getSnapshot();
    const target = current.find((item) => item.id === sessionId);
    if (!target) return;
    const updated: ChatSession = {
      ...target,
      updatedAt,
      turns: [...target.turns, turn],
    };
    const rest = current.filter((item) => item.id !== sessionId);
    writeToStorage([updated, ...rest].slice(0, MAX_SESSIONS));
  },

  deleteSession(sessionId: string): void {
    const current = getSnapshot();
    writeToStorage(current.filter((item) => item.id !== sessionId));
  },

  clearAll(): void {
    writeToStorage(EMPTY_SESSIONS);
  },
};
