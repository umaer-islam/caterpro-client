"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  Command,
  Globe,
  Keyboard,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import type { UserRole } from "@/lib/types";
import { useToast } from "../ui/Toast";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  icon: typeof Search;
  action: () => void;
}

const CHORD_ROUTES: Record<UserRole, Record<string, string>> = {
  admin: {
    o: "/dashboard/admin",
    b: "/dashboard/admin/bookings",
    p: "/dashboard/admin/packages",
    t: "/dashboard/admin/transactions",
    m: "/dashboard/admin/managers",
    c: "/dashboard/admin/customers",
    k: "/dashboard/admin/categories",
    a: "/dashboard/admin/audit-logs",
    n: "/dashboard/notifications",
    u: "/dashboard/profile",
  },
  manager: {
    o: "/dashboard/manager",
    b: "/dashboard/manager/bookings",
    p: "/dashboard/manager/packages",
    e: "/dashboard/manager/events",
    t: "/dashboard/manager/payments",
    n: "/dashboard/notifications",
    u: "/dashboard/manager/profile",
  },
  customer: {
    o: "/dashboard/customer",
    b: "/dashboard/customer/bookings",
    p: "/dashboard/customer/packages",
    t: "/dashboard/customer/payments",
    m: "/dashboard/customer/become-manager",
    n: "/dashboard/notifications",
    u: "/dashboard/customer/profile",
  },
};

const SHORTCUT_LEGEND: Record<UserRole, Array<{ keys: string[]; label: string }>> = {
  admin: [
    { keys: ["Ctrl", "K"], label: "Open Command Palette" },
    { keys: ["?"], label: "Show Keyboard Shortcuts" },
    { keys: ["R"], label: "Refresh Live Analytics" },
    { keys: ["T"], label: "Toggle Light / Dark Theme" },
    { keys: ["Ctrl", "B"], label: "Collapse / Expand Sidebar" },
    { keys: ["G", "O"], label: "Go to Platform Overview" },
    { keys: ["G", "B"], label: "Go to All Bookings" },
    { keys: ["G", "T"], label: "Go to Transactions" },
    { keys: ["G", "M"], label: "Go to Catering Managers" },
    { keys: ["G", "C"], label: "Go to Customers" },
    { keys: ["G", "A"], label: "Go to Audit Logs" },
    { keys: ["G", "N"], label: "Go to Notifications" },
  ],
  manager: [
    { keys: ["Ctrl", "K"], label: "Open Command Palette" },
    { keys: ["?"], label: "Show Keyboard Shortcuts" },
    { keys: ["R"], label: "Refresh Live Dashboard" },
    { keys: ["T"], label: "Toggle Light / Dark Theme" },
    { keys: ["Ctrl", "B"], label: "Collapse / Expand Sidebar" },
    { keys: ["G", "O"], label: "Go to Overview" },
    { keys: ["G", "P"], label: "Go to Packages & Menus" },
    { keys: ["G", "B"], label: "Go to Booking Requests" },
    { keys: ["G", "E"], label: "Go to Confirmed Events" },
    { keys: ["G", "T"], label: "Go to Payments & Revenue" },
  ],
  customer: [
    { keys: ["Ctrl", "K"], label: "Open Command Palette" },
    { keys: ["?"], label: "Show Keyboard Shortcuts" },
    { keys: ["R"], label: "Refresh Live Dashboard" },
    { keys: ["T"], label: "Toggle Light / Dark Theme" },
    { keys: ["Ctrl", "B"], label: "Collapse / Expand Sidebar" },
    { keys: ["G", "O"], label: "Go to Overview" },
    { keys: ["G", "P"], label: "Explore Packages" },
    { keys: ["G", "B"], label: "My Bookings" },
    { keys: ["G", "T"], label: "Payment History" },
    { keys: ["G", "M"], label: "Become a Manager" },
  ],
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function DashboardCommandPalette({
  role,
  navItems,
  paletteOpen,
  setPaletteOpen,
  helpOpen,
  setHelpOpen,
}: {
  role: UserRole;
  navItems: Array<{ href: string; label: string; icon: typeof Search }>;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const chordRef = useRef<{ key: string; at: number } | null>(null);

  const profileHref =
    role === "customer"
      ? "/dashboard/customer/profile"
      : role === "manager"
        ? "/dashboard/manager/profile"
        : "/dashboard/profile";

  const commands = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = navItems.map((item) => ({
      id: `nav-${item.href}`,
      label: item.label,
      group: "Dashboard Navigation",
      icon: item.icon,
      action: () => router.push(item.href),
    }));

    const accountCommands: CommandItem[] = [
      {
        id: "nav-notifications",
        label: "Notifications",
        group: "Account",
        shortcut: "G N",
        icon: Bell,
        action: () => router.push("/dashboard/notifications"),
      },
      {
        id: "nav-profile",
        label: "Profile Settings",
        group: "Account",
        shortcut: "G U",
        icon: User,
        action: () => router.push(profileHref),
      },
      {
        id: "nav-marketplace",
        label: "Open Public Marketplace",
        group: "Quick Links",
        icon: Globe,
        action: () => router.push("/packages"),
      },
      {
        id: "nav-ai",
        label: "Launch CaterPro AI Assistant",
        group: "Quick Links",
        icon: Sparkles,
        action: () => router.push("/assistant"),
      },
    ];

    const actionCommands: CommandItem[] = [
      {
        id: "act-refresh",
        label: "Refresh Live Dashboard Data",
        group: "Actions",
        shortcut: "R",
        icon: RefreshCw,
        action: () => {
          window.dispatchEvent(new CustomEvent("caterpro:dashboard-refresh"));
          showToast("Refreshing live analytics...", "info");
        },
      },
      {
        id: "act-theme",
        label:
          resolvedTheme === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode",
        group: "Actions",
        shortcut: "T",
        icon: resolvedTheme === "dark" ? Sun : Moon,
        action: () => {
          const next = resolvedTheme === "dark" ? "light" : "dark";
          setTheme(next);
          showToast(`Switched to ${next} mode`, "info");
        },
      },
      {
        id: "act-shortcuts",
        label: "View Keyboard Shortcuts",
        group: "Actions",
        shortcut: "?",
        icon: Keyboard,
        action: () => setHelpOpen(true),
      },
    ];

    return [...navCommands, ...accountCommands, ...actionCommands];
  }, [navItems, profileHref, resolvedTheme, router, setHelpOpen, setTheme, showToast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (paletteOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [paletteOpen]);

  // Global keyboard shortcuts & G-chord navigation
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const lower = e.key.toLowerCase();

      // Ctrl/Cmd + K toggles Command Palette even inside inputs
      if ((e.metaKey || e.ctrlKey) && lower === "k") {
        e.preventDefault();
        setHelpOpen(false);
        setPaletteOpen(!paletteOpen);
        setQuery("");
        setSelectedIndex(0);
        return;
      }

      if (e.key === "Escape") {
        if (paletteOpen) setPaletteOpen(false);
        if (helpOpen) setHelpOpen(false);
        return;
      }

      if (paletteOpen || helpOpen || isEditableElement(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Check G-chord follow-up
      const pending = chordRef.current;
      if (pending && pending.key === "g" && Date.now() - pending.at < 1200) {
        chordRef.current = null;
        const target = CHORD_ROUTES[role]?.[lower];
        if (target) {
          e.preventDefault();
          router.push(target);
          return;
        }
      }

      if (lower === "g") {
        chordRef.current = { key: "g", at: Date.now() };
        return;
      }

      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setHelpOpen(true);
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        setPaletteOpen(true);
        setQuery("");
        setSelectedIndex(0);
        return;
      }

      if (lower === "r") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("caterpro:dashboard-refresh"));
        showToast("Refreshing live analytics...", "info");
        return;
      }

      if (lower === "t") {
        e.preventDefault();
        const next = resolvedTheme === "dark" ? "light" : "dark";
        setTheme(next);
        showToast(`Switched to ${next} mode`, "info");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    helpOpen,
    paletteOpen,
    resolvedTheme,
    role,
    router,
    setHelpOpen,
    setPaletteOpen,
    setTheme,
    showToast,
  ]);

  const runSelected = (item?: CommandItem) => {
    const target = item ?? filtered[selectedIndex];
    if (!target) return;
    setPaletteOpen(false);
    setQuery("");
    target.action();
  };

  return (
    <>
      {/* Command Palette Overlay */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-stone-950/50 px-4 pt-[12vh] backdrop-blur-xs"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard command palette"
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-stone-200 px-4 py-3">
                <Search className="h-4.5 w-4.5 shrink-0 text-amber-700" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setSelectedIndex((prev) =>
                        filtered.length ? (prev + 1) % filtered.length : 0
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setSelectedIndex((prev) =>
                        filtered.length
                          ? (prev - 1 + filtered.length) % filtered.length
                          : 0
                      );
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      runSelected();
                    }
                  }}
                  placeholder="Jump to page, run an action, or toggle theme..."
                  className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                  aria-label="Close command palette"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div data-lenis-prevent className="max-h-80 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="py-10 text-center text-sm text-stone-500">
                    No matching commands for &ldquo;{query}&rdquo;
                  </p>
                ) : (
                  filtered.map((cmd, idx) => {
                    const Icon = cmd.icon;
                    const active = idx === selectedIndex;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => runSelected(cmd)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition cursor-pointer ${
                          active
                            ? "bg-amber-50 text-amber-950"
                            : "text-stone-700 hover:bg-stone-50"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              active
                                ? "bg-amber-700 text-white"
                                : "bg-stone-100 text-stone-600"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="truncate">
                            <span className="block font-semibold">{cmd.label}</span>
                            <span className="block text-[11px] text-stone-400">
                              {cmd.group}
                            </span>
                          </span>
                        </span>

                        <span className="flex items-center gap-2 shrink-0">
                          {cmd.shortcut && (
                            <kbd className="rounded-md border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-500">
                              {cmd.shortcut}
                            </kbd>
                          )}
                          <ArrowRight
                            className={`h-3.5 w-3.5 transition ${
                              active ? "opacity-100 text-amber-700" : "opacity-0"
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/80 px-4 py-2 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <Command className="h-3 w-3" /> Use ↑↓ to navigate, Enter to open
                </span>
                <span>Press ? for all hotkeys</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Help Dialog */}
      <AnimatePresence>
        {helpOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
            onClick={() => setHelpOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Keyboard shortcuts"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Keyboard className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-stone-900">
                      Keyboard Shortcuts
                    </h2>
                    <p className="text-xs text-stone-500">
                      Navigate CaterPro faster with quick hotkeys
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                  aria-label="Close keyboard shortcuts"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-2 p-5 sm:grid-cols-2">
                {SHORTCUT_LEGEND[role].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-[#faf8f5] px-3 py-2.5 text-xs"
                  >
                    <span className="font-medium text-stone-700 truncate">
                      {row.label}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      {row.keys.map((k) => (
                        <kbd
                          key={k}
                          className="rounded-md border border-stone-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-800 shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
