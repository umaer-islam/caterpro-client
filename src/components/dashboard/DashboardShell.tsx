"use client";

import {
  Bell,
  CalendarClock,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError, api, clearCachedToken } from "@/lib/api";
import { authClient, signOut } from "@/lib/auth-client";
import type { UserProfile, UserRole } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { ThemeToggle } from "../ui/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Package },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/customer/become-manager", label: "Become a Manager", icon: ChefHat },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Packages & Menus", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarClock },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: TrendingUp },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Platform Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: ChefHat },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/packages", label: "All Packages", icon: Package },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
  ],
};

export function DashboardShell({
  initialUser,
  children,
}: {
  initialUser: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [accountSuspended, setAccountSuspended] = useState(false);

  useEffect(() => {
    let active = true;
    api.users
      .getMe()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setAccountSuspended(data.status === "suspended");
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          if (err.status === 403) {
            setAccountSuspended(true);
          } else if (err.status === 401) {
            clearCachedToken();
            authClient
              .getSession()
              .then((sess) => {
                if (active && !sess.data?.session) {
                  router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
                }
              })
              .catch(() => {});
          }
        }
      });

    api.notifications
      .list({ limit: 1, unreadOnly: true })
      .then((res) => {
        if (active) setUnreadCount(res.unreadCount);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname, router]);

  const activeRole: UserRole = profile?.role ?? initialUser.role;
  const displayName = profile?.name ?? initialUser.name;
  const displayEmail = profile?.email ?? initialUser.email;

  const isRoleMismatch =
    (pathname.startsWith("/dashboard/admin") && activeRole !== "admin") ||
    (pathname.startsWith("/dashboard/manager") && activeRole !== "manager") ||
    (pathname.startsWith("/dashboard/customer") && activeRole !== "customer");

  const navItems = ROLE_NAV[activeRole];

  const handleSignOut = async () => {
    clearCachedToken();
    await signOut();
    router.push("/");
    router.refresh();
  };

  const renderSidebar = (compact: boolean) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        <div className={`flex items-center ${compact ? "justify-center" : "justify-between"} px-1 py-2`}>
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white shadow-xs">
              <ChefHat className="h-5 w-5" />
            </div>
            {!compact && (
              <span className="font-serif text-xl font-bold text-stone-900 whitespace-nowrap">
                CaterPro
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
          >
            {compact ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {!compact && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3">
            <p className="truncate text-sm font-bold text-stone-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-stone-500">{displayEmail}</p>
            <Badge tone="amber" className="mt-2 uppercase">
              {activeRole}
            </Badge>
          </div>
        )}

        <nav className="mt-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={compact ? item.label : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`relative flex items-center ${compact ? "justify-center px-2" : "gap-2.5 px-3"} rounded-xl py-2.5 text-sm font-semibold transition ${
                  active
                    ? "text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-active-nav"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-xl bg-amber-700 shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                {!compact && <span className="relative z-10 truncate">{item.label}</span>}
              </Link>
            );
          })}

          <div className="my-3 border-t border-stone-200" />

          <Link
            href="/dashboard/notifications"
            title={compact ? "Notifications" : undefined}
            onClick={() => setSidebarOpen(false)}
            className={`relative flex items-center ${compact ? "justify-center px-2" : "justify-between px-3"} rounded-xl py-2.5 text-sm font-semibold transition ${
              pathname === "/dashboard/notifications"
                ? "bg-amber-700 text-white"
                : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 shrink-0" />
              {!compact && "Notifications"}
            </span>
            {!compact && unreadCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                {unreadCount}
              </span>
            )}
            {compact && unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-600" />
            )}
          </Link>

          <Link
            href={
              activeRole === "customer"
                ? "/dashboard/customer/profile"
                : activeRole === "manager"
                  ? "/dashboard/manager/profile"
                  : "/dashboard/profile"
            }
            title={compact ? "Profile Settings" : undefined}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center ${compact ? "justify-center px-2" : "gap-2.5 px-3"} rounded-xl py-2.5 text-sm font-semibold transition ${
              pathname === "/dashboard/profile" ||
              pathname === "/dashboard/customer/profile" ||
              pathname === "/dashboard/manager/profile"
                ? "bg-amber-700 text-white"
                : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            <User className="h-4 w-4 shrink-0" />
            {!compact && "Profile Settings"}
          </Link>
        </nav>
      </div>

      <div className="space-y-2 border-t border-stone-200 pt-3">
        <div className={`flex ${compact ? "justify-center" : "px-2"}`}>
          <ThemeToggle variant={compact ? "icon" : "segmented"} className={compact ? "" : "w-full justify-between"} />
        </div>
        {!compact && (
          <Link
            href="/packages"
            className="block rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
          >
            ← Browse Marketplace
          </Link>
        )}
        <button
          type="button"
          title={compact ? "Sign out" : undefined}
          onClick={handleSignOut}
          className={`flex w-full items-center ${compact ? "justify-center px-2" : "gap-2 px-3"} rounded-xl py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!compact && "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#faf8f5]">
      <aside
        className={`hidden shrink-0 border-r border-stone-200 bg-white transition-[width] duration-200 lg:block ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div
          data-lenis-prevent
          className="sticky top-0 h-screen overflow-y-auto"
        >
          {renderSidebar(collapsed)}
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-xs lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              data-lenis-prevent
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="h-full w-72 overflow-y-auto bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebar(false)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-stone-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-stone-700 hover:bg-stone-100"
            aria-label="Open menu"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-serif text-lg font-bold text-stone-900">
            CaterPro Dashboard
          </span>
          <div className="flex items-center gap-1.5">
            <ThemeToggle className="h-8 w-8" />
            <Link href="/dashboard/notifications" className="relative p-1.5">
              <Bell className="h-5 w-5 text-stone-700" />
              {unreadCount > 0 && (
                <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-amber-700" />
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            {accountSuspended ? (
              <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
                <h2 className="text-lg font-bold text-rose-800">
                  Account Suspended
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Your CaterPro account has been suspended by an administrator.
                </p>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="mt-4 inline-block rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : isRoleMismatch ? (
              <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
                <h2 className="text-lg font-bold text-stone-900">
                  Access Restricted
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Your account role ({activeRole}) does not have permission to view this dashboard section.
                </p>
                <Link
                  href={`/dashboard/${activeRole}`}
                  className="mt-4 inline-block rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  Go to Your Dashboard
                </Link>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
