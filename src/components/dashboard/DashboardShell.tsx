"use client";

import {
  Bell,
  CalendarClock,
  ChefHat,
  ClipboardList,
  CreditCard,
  FolderTree,
  Inbox,
  Keyboard,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Package,
  Search,
  ShieldAlert,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ApiError, api, clearCachedToken } from "@/lib/api";
import { authClient, signOut } from "@/lib/auth-client";
import type { UserProfile, UserRole } from "@/lib/types";
import { BrandIcon } from "../brand/BrandIcon";
import { BrandLogo } from "../brand/BrandLogo";
import { useNotificationAlerts } from "../providers/NotificationAlertsProvider";
import { DashboardCommandPalette } from "./DashboardCommandPalette";
import { Badge } from "../ui/Badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";
import { Separator } from "../ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "../ui/sidebar";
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
    { href: "/dashboard/customer/support", label: "Support Tickets", icon: LifeBuoy },
    { href: "/dashboard/customer/become-manager", label: "Become a Manager", icon: ChefHat },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Packages & Menus", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarClock },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: TrendingUp },
    { href: "/dashboard/manager/inquiries", label: "Forwarded Leads", icon: Inbox },
    { href: "/dashboard/manager/support", label: "Support & Complaints", icon: LifeBuoy },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Platform Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: ChefHat },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/packages", label: "All Packages", icon: Package },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/inquiries", label: "Contact Inquiries", icon: Inbox },
    { href: "/dashboard/admin/support", label: "Support Tickets", icon: LifeBuoy },
    { href: "/dashboard/admin/newsletter", label: "Newsletter", icon: Mail },
    { href: "/dashboard/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
  ],
};

function formatSegment(segment: string): string {
  if (/^[a-f0-9]{16,}$/i.test(segment)) return "Details";
  return segment
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

function CaterProSidebar({
  activeRole,
  displayName,
  displayEmail,
  unreadCount,
  onSignOut,
}: {
  activeRole: UserRole;
  displayName: string;
  displayEmail: string;
  unreadCount: number;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;
  const navItems = ROLE_NAV[activeRole];

  const profileHref =
    activeRole === "customer"
      ? "/dashboard/customer/profile"
      : activeRole === "manager"
        ? "/dashboard/manager/profile"
        : "/dashboard/profile";

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader className="p-3">
        <div
          className={`flex items-center ${isCollapsed ? "justify-center py-1" : "px-1.5 py-1.5"}`}
        >
          <Link
            href="/"
            onClick={() => setOpenMobile(false)}
            aria-label="CaterPro Home"
            title="CaterPro Home"
            className="group inline-flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/60"
          >
            {isCollapsed ? (
              <BrandIcon className="h-9 w-9 shrink-0" />
            ) : (
              <BrandLogo interactive className="h-11 w-auto max-w-full" />
            )}
          </Link>
        </div>

        {!isCollapsed && (
          <div className="mt-2 rounded-xl border border-stone-200/80 bg-stone-50/90 p-3 dark:border-stone-700/80 dark:bg-stone-800/60">
            <p className="truncate text-sm font-bold text-stone-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-stone-500">{displayEmail}</p>
            <Badge tone="amber" className="mt-2 uppercase">
              {activeRole}
            </Badge>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent data-lenis-prevent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
            {activeRole === "admin"
              ? "Administration"
              : activeRole === "manager"
                ? "Kitchen Operations"
                : "Host Portal"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                      className={
                        active
                          ? "!bg-amber-700 !text-white hover:!bg-amber-800 hover:!text-white shadow-xs"
                          : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                      }
                    >
                      <Link href={item.href} onClick={() => setOpenMobile(false)}>
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
            Account
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/dashboard/notifications"}
                  tooltip="Notifications"
                  className={
                    pathname === "/dashboard/notifications"
                      ? "!bg-amber-700 !text-white hover:!bg-amber-800 hover:!text-white"
                      : "text-stone-700 hover:bg-stone-100"
                  }
                >
                  <Link
                    href="/dashboard/notifications"
                    onClick={() => setOpenMobile(false)}
                  >
                    <Bell className="h-4 w-4 shrink-0" />
                    <span>Notifications</span>
                  </Link>
                </SidebarMenuButton>
                {unreadCount > 0 && (
                  <SidebarMenuBadge className="rounded-full bg-amber-100 text-amber-900">
                    {unreadCount}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={
                    pathname === "/dashboard/profile" ||
                    pathname === "/dashboard/customer/profile" ||
                    pathname === "/dashboard/manager/profile"
                  }
                  tooltip="Profile Settings"
                  className={
                    pathname === "/dashboard/profile" ||
                    pathname === "/dashboard/customer/profile" ||
                    pathname === "/dashboard/manager/profile"
                      ? "!bg-amber-700 !text-white hover:!bg-amber-800 hover:!text-white"
                      : "text-stone-700 hover:bg-stone-100"
                  }
                >
                  <Link href={profileHref} onClick={() => setOpenMobile(false)}>
                    <User className="h-4 w-4 shrink-0" />
                    <span>Profile Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-stone-200/80 p-3 dark:border-stone-800">
        <div className={`flex ${isCollapsed ? "justify-center" : "px-1"}`}>
          <ThemeToggle
            variant={isCollapsed ? "icon" : "segmented"}
            className={isCollapsed ? "" : "w-full justify-between"}
          />
        </div>

        <SidebarMenu className="mt-1">
          {!isCollapsed && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Browse Marketplace">
                <Link
                  href="/packages"
                  onClick={() => setOpenMobile(false)}
                  className="text-xs font-semibold text-stone-600"
                >
                  ← Browse Marketplace
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onSignOut}
              tooltip="Sign out"
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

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
  const { unreadCount } = useNotificationAlerts();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accountSuspended, setAccountSuspended] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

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

  const segments = pathname
    .split("/")
    .filter(Boolean)
    .slice(1); // after "dashboard"

  const handleSignOut = async () => {
    clearCachedToken();
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "17.5rem" } as CSSProperties}
      className="bg-[#faf8f5]"
    >
      <CaterProSidebar
        activeRole={activeRole}
        displayName={displayName}
        displayEmail={displayEmail}
        unreadCount={unreadCount}
        onSignOut={() => void handleSignOut()}
      />

      <SidebarInset className="bg-[#faf8f5] min-w-0">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-stone-200/70 bg-white/80 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger className="-ml-1 text-stone-700 hover:bg-stone-100" />
            <Separator orientation="vertical" className="mr-1 h-4 bg-stone-200" />
            <Breadcrumb className="truncate">
              <BreadcrumbList>
                <BreadcrumbItem className="hidden sm:block">
                  <BreadcrumbLink asChild>
                    <Link href={`/dashboard/${activeRole}`}>Dashboard</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {segments.map((segment, index) => {
                  const isLast = index === segments.length - 1;
                  const href = `/dashboard/${segments.slice(0, index + 1).join("/")}`;
                  return (
                    <Fragment key={href}>
                      <BreadcrumbSeparator className={index === 0 ? "hidden sm:block" : undefined} />
                      <BreadcrumbItem>
                        {isLast ? (
                          <BreadcrumbPage className="font-semibold text-stone-900">
                            {formatSegment(segment)}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink asChild>
                            <Link href={href}>{formatSegment(segment)}</Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden sm:inline-flex items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-1.5 text-xs font-medium text-stone-500 transition hover:border-amber-400 hover:bg-white hover:text-stone-800 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-stone-400" />
              <span>Quick jump...</span>
              <kbd className="rounded border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-500">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Quick search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 sm:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              title="Keyboard shortcuts (?)"
              aria-label="Show keyboard shortcuts"
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              <Keyboard className="h-4 w-4" />
            </button>
            <Link
              href="/dashboard/notifications"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-amber-600" />
              )}
            </Link>
            <div className="lg:hidden">
              <ThemeToggle className="h-8 w-8" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6">
          <div className="w-full">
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
      </SidebarInset>

      <DashboardCommandPalette
        role={activeRole}
        navItems={ROLE_NAV[activeRole]}
        paletteOpen={paletteOpen}
        setPaletteOpen={setPaletteOpen}
        helpOpen={helpOpen}
        setHelpOpen={setHelpOpen}
      />
    </SidebarProvider>
  );
}
