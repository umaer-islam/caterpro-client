"use client";

import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, clearCachedToken } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/types";
import { BrandLogo } from "../brand/BrandLogo";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!session?.user) {
      return;
    }
    let active = true;
    api.users
      .getMe()
      .then((me) => {
        if (active) setProfile(me);
      })
      .catch(() => {});

    api.notifications
      .list({ limit: 1, unreadOnly: true })
      .then((res) => {
        if (active) setUnreadCount(res.unreadCount);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [session?.user, pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const badgeCount = session?.user ? unreadCount : 0;
  const userName = profile?.name || session?.user?.name || "Account";
  const userEmail = profile?.email || session?.user?.email || "";
  const userRole =
    profile?.role ||
    ((session?.user as { role?: string } | undefined)?.role ?? "customer");
  const avatarUrl = profile?.image || session?.user?.image || null;
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleSignOut = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    clearCachedToken();
    await signOut();
    setProfile(null);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/packages", label: "Catering Services" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/assistant", label: "CaterPro AI", icon: Sparkles },
  ];

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-3 pt-2.5 sm:px-6 sm:pt-3.5">
      <div
        className={`pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl border px-3.5 backdrop-blur-xl transition-all duration-300 sm:h-[60px] sm:px-5 ${
          scrolled
            ? "border-stone-200/95 bg-white/92 shadow-[0_14px_38px_-16px_rgba(28,25,23,0.26)] dark:border-stone-700/90 dark:bg-stone-950/90"
            : "border-stone-200/75 bg-white/80 shadow-[0_8px_28px_-14px_rgba(28,25,23,0.16)] dark:border-stone-700/70 dark:bg-stone-950/75"
        }`}
      >
        <Link
          href="/"
          className="group flex shrink-0 items-center"
          aria-label="CaterPro Home"
        >
          <BrandLogo interactive className="h-8 w-auto sm:h-9" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "text-amber-800"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 430, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-xl bg-amber-50"
                  />
                )}
                {Icon && <Icon className="relative z-10 h-4 w-4 text-amber-700" />}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-32 animate-pulse rounded-xl bg-stone-100" />
          ) : session?.user ? (
            <>
              <Link
                href="/dashboard/notifications"
                className="relative rounded-xl p-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {badgeCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-700 px-1 text-[10px] font-bold text-white">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50/80 py-1 pl-1.5 pr-3 text-sm font-semibold text-stone-800 transition hover:border-amber-300 hover:bg-white cursor-pointer"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userName}
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-stone-200"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-white">
                      {initials || "CP"}
                    </span>
                  )}
                  <span className="max-w-28 truncate">{userName}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-stone-500 transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl"
                  >
                    <div className="border-b border-stone-100 bg-stone-50/70 px-4 py-3">
                      <p className="truncate text-sm font-bold text-stone-900">
                        {userName}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {userEmail}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        {userRole}
                      </span>
                    </div>

                    <div className="p-1.5">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-amber-50 hover:text-amber-900"
                      >
                        <LayoutDashboard className="h-4 w-4 text-amber-700" />
                        Dashboard
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                      >
                        <User className="h-4 w-4 text-stone-500" />
                        Profile Settings
                      </Link>
                      <Link
                        href="/dashboard/notifications"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                      >
                        <span className="flex items-center gap-2.5">
                          <Bell className="h-4 w-4 text-stone-500" />
                          Notifications
                        </span>
                        {badgeCount > 0 && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                            {badgeCount}
                          </span>
                        )}
                      </Link>
                    </div>

                    <div className="border-t border-stone-100 p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleSignOut()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-xl p-2 text-stone-700 hover:bg-stone-100"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-stone-200/90 bg-white/95 px-4 py-4 shadow-[0_18px_44px_-16px_rgba(28,25,23,0.28)] backdrop-blur-xl lg:hidden dark:border-stone-700/80 dark:bg-stone-950/95"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                    active
                      ? "bg-amber-50 text-amber-800"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="my-1.5 border-t border-stone-100" />
            {session?.user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-stone-50 px-3 py-2.5">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userName}
                      className="h-9 w-9 rounded-full object-cover ring-1 ring-stone-200"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-white">
                      {initials || "CP"}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {userName}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {userEmail}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  <User className="h-4 w-4" />
                  Profile Settings
                </Link>
                <Link
                  href="/dashboard/notifications"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  <Bell className="h-4 w-4" />
                  Notifications {badgeCount > 0 ? `(${badgeCount})` : ""}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  <Button variant="outline" className="w-full" size="sm">
                    Login
                  </Button>
                </Link>
                <Link
                  href="/register"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  <Button className="w-full" size="sm">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </header>
  );
}
