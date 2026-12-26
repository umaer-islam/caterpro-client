"use client";

import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Sparkles,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, clearCachedToken } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/types";
import { BrandLogo } from "../brand/BrandLogo";
import { useNotificationAlerts } from "../providers/NotificationAlertsProvider";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { unreadCount } = useNotificationAlerts();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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

  const overlayHero =
    pathname === "/" ||
    pathname === "/packages" ||
    pathname === "/about" ||
    pathname === "/contact";

  return (
    <header
      className={`pointer-events-none z-40 px-3 pt-3 sm:px-6 sm:pt-5 ${
        overlayHero ? "fixed inset-x-0 top-0" : "sticky top-0"
      }`}
    >
      <div
        className={`pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl border px-4 transition-all duration-300 sm:h-[76px] sm:px-7 ${
          scrolled
            ? "border-stone-200/45 bg-white/45 shadow-[0_12px_36px_-18px_rgba(28,25,23,0.22)] backdrop-blur-xl dark:border-stone-700/45 dark:bg-stone-950/45"
            : overlayHero
              ? "border-transparent bg-transparent backdrop-blur-none"
              : "border-stone-200/35 bg-white/30 backdrop-blur-lg dark:border-stone-700/35 dark:bg-stone-950/30"
        }`}
      >
        <Link
          href="/"
          className="group flex shrink-0 items-center"
          aria-label="CaterPro Home"
        >
          <BrandLogo interactive className="h-9 w-auto sm:h-11" />
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex">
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
                className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[15px] font-semibold transition ${
                  active
                    ? "text-amber-800 dark:text-amber-400"
                    : "text-stone-700 hover:bg-stone-900/5 hover:text-stone-900 dark:text-stone-200 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 430, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-xl bg-amber-500/12 dark:bg-amber-400/15"
                  />
                )}
                {Icon && <Icon className="relative z-10 h-4 w-4 text-amber-700 dark:text-amber-400" />}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-10 w-36 animate-pulse rounded-xl bg-stone-900/5 dark:bg-white/10" />
          ) : session?.user ? (
            <>
              <Link
                href="/dashboard/notifications"
                className="relative rounded-xl p-2.5 text-stone-700 transition hover:bg-stone-900/5 hover:text-stone-900 dark:text-stone-200 dark:hover:bg-white/10"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {badgeCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-700 px-1 text-[10px] font-bold text-white">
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
                  className="flex items-center gap-2.5 rounded-full border border-stone-200/60 bg-white/55 py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-stone-800 backdrop-blur-md transition hover:border-amber-300 hover:bg-white/80 dark:border-stone-700/60 dark:bg-stone-900/55 dark:text-stone-100 dark:hover:bg-stone-900/80 cursor-pointer"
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
                <Button variant="ghost" size="md">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="md">Register</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-stone-700 transition-colors hover:bg-stone-900/5 dark:text-stone-200 dark:hover:bg-white/10"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            <span className="relative h-4 w-5" aria-hidden="true">
              <motion.span
                animate={
                  mobileOpen
                    ? { top: "50%", y: "-50%", rotate: 45 }
                    : { top: "0%", y: "0%", rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="absolute left-0 block h-[2px] w-5 rounded-full bg-current"
              />
              <motion.span
                animate={
                  mobileOpen
                    ? { opacity: 0, scaleX: 0.2 }
                    : { opacity: 1, scaleX: 1 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-1/2 block h-[2px] w-5 -translate-y-1/2 rounded-full bg-current"
              />
              <motion.span
                animate={
                  mobileOpen
                    ? { bottom: "50%", y: "50%", rotate: -45 }
                    : { bottom: "0%", y: "0%", rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="absolute left-0 block h-[2px] w-5 rounded-full bg-current"
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          style={{ transformOrigin: "top center" }}
          className="pointer-events-auto mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-stone-200/70 bg-white/88 px-4 py-4 shadow-[0_22px_50px_-18px_rgba(28,25,23,0.28)] backdrop-blur-2xl lg:hidden dark:border-white/[0.1] dark:bg-[#14110e]/90"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link, idx) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-amber-500/12 text-amber-800 dark:text-amber-400"
                        : "text-stone-700 hover:bg-stone-900/5 dark:text-stone-200 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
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
