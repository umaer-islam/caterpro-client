"use client";

import {
  CheckCircle2,
  ChefHat,
  ExternalLink,
  Package,
  Plus,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { ManagerCardsSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type {
  Booking,
  CateringPackage,
  ManagerApplication,
  ManagerApplicationStatus,
  PaginationMeta,
  UserProfile,
  UserStatus,
} from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminManagersPage() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "applications" ? "applications" : "managers";
  const [activeTab, setActiveTab] = useState<"managers" | "applications">(
    initialTab
  );
  const [appStatusFilter, setAppStatusFilter] = useState<
    ManagerApplicationStatus | "all"
  >("pending");
  const [applications, setApplications] = useState<ManagerApplication[]>([]);
  const [appPage, setAppPage] = useState(1);
  const [appLimit, setAppLimit] = useState(DEFAULT_LIMIT);
  const [appPagination, setAppPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [pendingCount, setPendingCount] = useState(0);
  const [appsLoading, setAppsLoading] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<{
    app: ManagerApplication;
    decision: "approved" | "rejected";
  } | null>(null);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [mgrPage, setMgrPage] = useState(1);
  const [mgrLimit, setMgrLimit] = useState(DEFAULT_LIMIT);
  const [mgrPagination, setMgrPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [promoteOpen, setPromoteOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const [detailManager, setDetailManager] = useState<UserProfile | null>(null);
  const [mgrPackages, setMgrPackages] = useState<CateringPackage[]>([]);
  const [mgrBookings, setMgrBookings] = useState<Booking[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const [mgrRes, custRes] = await Promise.all([
        api.users.listAdmin({
          role: "manager",
          search: search || undefined,
          page: mgrPage,
          limit: mgrLimit,
        }),
        api.users.listAdmin({ role: "customer", limit: 100 }),
      ]);
      setManagers(mgrRes.items);
      setMgrPagination(mgrRes.pagination);
      setCustomers(custRes.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load managers",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, mgrPage, mgrLimit, showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.users.listAdmin({
        role: "manager",
        search: search || undefined,
        page: mgrPage,
        limit: mgrLimit,
      }),
      api.users.listAdmin({ role: "customer", limit: 100 }),
    ])
      .then(([mgrRes, custRes]) => {
        if (!active) return;
        setManagers(mgrRes.items);
        setMgrPagination(mgrRes.pagination);
        setCustomers(custRes.items);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load managers",
            "error"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, mgrPage, mgrLimit, showToast]);

  const handleStatusToggle = async (manager: UserProfile) => {
    const next: UserStatus =
      manager.status === "active" ? "suspended" : "active";
    setBusyId(manager.id);
    try {
      await api.users.updateStatus(manager.id, next);
      showToast(
        `Manager account ${next === "active" ? "activated" : "deactivated"}`,
        "success"
      );
      await loadManagers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAuthorizeManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    setBusyId(selectedCustomerId);
    try {
      await api.users.updateRole(selectedCustomerId, "manager");
      showToast("Customer authorized as Catering Manager", "success");
      setPromoteOpen(false);
      setSelectedCustomerId("");
      await loadManagers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Authorization failed",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const openManagerDetails = async (manager: UserProfile) => {
    setDetailManager(manager);
    setDetailLoading(true);
    try {
      const [pkgRes, bookRes] = await Promise.all([
        api.packages.search({ includeAll: true, limit: 100 }),
        api.bookings.listAdmin({ managerId: manager.id, limit: 50 }),
      ]);
      setMgrPackages(pkgRes.items.filter((p) => p.managerId === manager.id));
      setMgrBookings(bookRes.items);
    } catch {
      setMgrPackages([]);
      setMgrBookings([]);
    } finally {
      setDetailLoading(false);
    }
  };

  const loadApplications = useCallback(async () => {
    setAppsLoading(true);
    try {
      const res = await api.managerApplications.listAdmin({
        status: appStatusFilter === "all" ? undefined : appStatusFilter,
        search: search || undefined,
        page: appPage,
        limit: appLimit,
      });
      setApplications(res.items);
      setAppPagination(res.pagination);
      setPendingCount(res.pendingCount);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load applications",
        "error"
      );
    } finally {
      setAppsLoading(false);
    }
  }, [appStatusFilter, search, appPage, appLimit, showToast]);

  useEffect(() => {
    let active = true;
    api.managerApplications
      .listAdmin({
        status: appStatusFilter === "all" ? undefined : appStatusFilter,
        search: search || undefined,
        page: appPage,
        limit: appLimit,
      })
      .then((res) => {
        if (!active) return;
        setApplications(res.items);
        setAppPagination(res.pagination);
        setPendingCount(res.pendingCount);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load applications",
            "error"
          );
        }
      })
      .finally(() => {
        if (active) setAppsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appStatusFilter, search, appPage, appLimit, showToast]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    if (
      reviewTarget.decision === "rejected" &&
      reviewMessage.trim().length < 5
    ) {
      showToast(
        "Please provide a clear reason (at least 5 characters) when rejecting.",
        "error"
      );
      return;
    }
    setReviewSubmitting(true);
    try {
      await api.managerApplications.review(reviewTarget.app._id, {
        decision: reviewTarget.decision,
        message: reviewMessage.trim() || undefined,
      });
      showToast(
        reviewTarget.decision === "approved"
          ? `Approved "${reviewTarget.app.businessName}" as Catering Manager.`
          : `Rejected "${reviewTarget.app.businessName}" and notified applicant.`,
        "success"
      );
      setReviewTarget(null);
      setReviewMessage("");
      await Promise.all([loadApplications(), loadManagers()]);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit review",
        "error"
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Manage Catering Managers
          </h1>
          <p className="text-sm text-stone-500">
            Review incoming manager applications, authorize catering partners,
            and inspect associated packages &amp; bookings.
          </p>
        </div>
        <Button onClick={() => setPromoteOpen(true)}>
          <Plus className="h-4 w-4" />
          Authorize Manager
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <PillTabs
          tabs={[
            {
              id: "managers",
              label: "Active Managers",
              badge: mgrPagination.total || managers.length,
            },
            { id: "applications", label: "Applications", badge: pendingCount },
          ]}
          value={activeTab}
          onValueChange={(id) =>
            setActiveTab(id as "managers" | "applications")
          }
          label="Manager views"
          className="bg-stone-200/70 shadow-[0_8px_24px_-14px_rgba(28,25,23,0.16)]"
        />

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder={
              activeTab === "applications"
                ? "Search applicants or businesses..."
                : "Search managers by name, email, or business..."
            }
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setMgrPage(1);
              setAppPage(1);
            }}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
      </div>

      {activeTab === "applications" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["pending", "approved", "rejected", "all"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setAppStatusFilter(st);
                    setAppPage(1);
                  }}
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold capitalize transition cursor-pointer ${
                    appStatusFilter === st
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-stone-300 bg-white text-stone-600 hover:border-amber-400"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {appsLoading ? (
            <ManagerCardsSkeleton count={3} />
          ) : applications.length === 0 ? (
            <EmptyState
              icon={<ChefHat className="h-6 w-6" />}
              title={`No ${appStatusFilter === "all" ? "" : appStatusFilter} manager applications`}
              description="When customers submit the Become a Manager form, their applications will appear here for review."
            />
          ) : (
            <div className="grid gap-4">
              {applications.map((app) => (
                <Card key={app._id} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-stone-900">
                          {app.businessName}
                        </h3>
                        <Badge
                          tone={
                            app.status === "approved"
                              ? "emerald"
                              : app.status === "rejected"
                                ? "rose"
                                : "amber"
                          }
                        >
                          {app.status}
                        </Badge>
                        {app.hygieneCertified && (
                          <Badge tone="emerald">
                            <ShieldCheck className="h-3 w-3" />
                            Hygiene Certified
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-stone-500">
                        Applicant: <strong>{app.userName}</strong> ({app.userEmail}) •{" "}
                        {app.businessPhone} • Applied {formatDateTime(app.createdAt)}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-600">
                        {app.businessAddress} • Serves: {app.serviceAreas}
                      </p>
                    </div>
                    <div className="text-right text-xs text-stone-600">
                      <p className="font-bold text-stone-900">
                        {app.yearsExperience} yrs exp
                      </p>
                      <p>Up to {app.maxGuestCapacity} guests</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {app.specialties.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 rounded-xl bg-stone-50 p-4 text-xs">
                    <div>
                      <p className="font-bold uppercase tracking-wide text-stone-500">
                        Kitchen &amp; Motivation
                      </p>
                      <p className="mt-1 leading-relaxed text-stone-700">
                        {app.whyJoin}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold uppercase tracking-wide text-stone-500">
                        Signature Dishes / Strengths
                      </p>
                      <p className="mt-1 leading-relaxed text-stone-700">
                        {app.sampleMenuHighlight}
                      </p>
                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
                        >
                          View Portfolio <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {app.adminMessage && app.status !== "pending" && (
                    <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs text-stone-700">
                      <strong>Admin Decision Note:</strong> {app.adminMessage}
                      {app.reviewedByName ? ` — ${app.reviewedByName}` : ""}
                    </div>
                  )}

                  {app.status === "pending" && (
                    <div className="flex flex-wrap justify-end gap-2 border-t border-stone-100 pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-rose-200 text-rose-700 hover:bg-rose-50"
                        onClick={() => {
                          setReviewTarget({ app, decision: "rejected" });
                          setReviewMessage("");
                        }}
                      >
                        <XCircle className="h-4 w-4" />
                        Reject with Reason
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setReviewTarget({ app, decision: "approved" });
                          setReviewMessage("");
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve as Manager
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

          {!appsLoading && applications.length > 0 && (
            <Pagination
              pagination={appPagination}
              onPageChange={setAppPage}
              onLimitChange={(next) => {
                setAppLimit(next);
                setAppPage(1);
              }}
              limitOptions={[12, 24, 50]}
              itemLabel="applications"
              disabled={appsLoading}
            />
          )}
        </div>
      ) : loading ? (
        <ManagerCardsSkeleton count={4} />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={<ChefHat className="h-6 w-6" />}
          title="No catering managers found"
          description="Authorize a registered customer account to onboard them as a Catering Manager."
          action={
            <Button onClick={() => setPromoteOpen(true)}>
              Authorize Manager
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {managers.map((m) => (
            <Card key={m.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-stone-900">
                      {m.businessName || m.name}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Manager: {m.name} • {m.email}
                    </p>
                    {m.phone && (
                      <p className="mt-1 text-xs text-stone-600">
                        Phone: {m.phone}
                      </p>
                    )}
                    {m.businessAddress && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        {m.businessAddress}
                      </p>
                    )}
                  </div>
                  <Badge tone={m.status === "active" ? "emerald" : "rose"}>
                    {m.status}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void openManagerDetails(m)}
                >
                  View Details &amp; Packages
                </Button>
                <Button
                  variant={m.status === "active" ? "danger" : "secondary"}
                  size="sm"
                  loading={busyId === m.id}
                  onClick={() => void handleStatusToggle(m)}
                >
                  {m.status === "active" ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "managers" && !loading && managers.length > 0 && (
        <Pagination
          pagination={mgrPagination}
          onPageChange={setMgrPage}
          onLimitChange={(next) => {
            setMgrLimit(next);
            setMgrPage(1);
          }}
          limitOptions={[12, 24, 50]}
          itemLabel="managers"
          disabled={loading}
        />
      )}

      {/* Approve / Reject Application Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => {
          setReviewTarget(null);
          setReviewMessage("");
        }}
        title={
          reviewTarget?.decision === "approved"
            ? `Approve "${reviewTarget.app.businessName}"?`
            : `Reject "${reviewTarget?.app.businessName}"`
        }
        description={
          reviewTarget?.decision === "approved"
            ? "This upgrades the applicant's role to Catering Manager and copies their business profile."
            : "Explain clearly why the application is rejected so the applicant can revise and re-apply."
        }
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
              {reviewTarget?.decision === "approved"
                ? "Welcome Message (Optional)"
                : "Rejection Reason / Feedback *"}
            </label>
            <textarea
              rows={4}
              required={reviewTarget?.decision === "rejected"}
              minLength={reviewTarget?.decision === "rejected" ? 5 : 0}
              maxLength={600}
              value={reviewMessage}
              onChange={(e) => setReviewMessage(e.target.value)}
              placeholder={
                reviewTarget?.decision === "approved"
                  ? "Welcome aboard! You can now publish catering packages and manage bookings."
                  : "e.g. Please provide a verifiable kitchen address and food-safety details before re-applying."
              }
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setReviewTarget(null);
                setReviewMessage("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={
                reviewTarget?.decision === "rejected" ? "danger" : "primary"
              }
              loading={reviewSubmitting}
            >
              {reviewTarget?.decision === "approved"
                ? "Confirm Approval"
                : "Send Rejection"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Authorize Manager Modal */}
      <Modal
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        title="Authorize Catering Manager"
        description="Select a registered customer account to grant Catering Manager permissions. Action is audit logged."
      >
        <form onSubmit={handleAuthorizeManager} className="space-y-4">
          <StyledSelect
            value={selectedCustomerId}
            onValueChange={setSelectedCustomerId}
            placeholder="Select customer account..."
            options={customers.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.email})`,
            }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPromoteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={busyId === selectedCustomerId && Boolean(selectedCustomerId)}
            >
              Authorize as Manager
            </Button>
          </div>
        </form>
      </Modal>

      {/* Manager Details Modal */}
      <Modal
        open={Boolean(detailManager)}
        onClose={() => setDetailManager(null)}
        title={detailManager?.businessName || detailManager?.name || "Manager"}
        description={detailManager?.email}
        maxWidth="max-w-3xl"
      >
        {detailManager && (
          <div className="space-y-5 text-sm">
            {detailManager.businessDescription && (
              <p className="rounded-xl bg-stone-50 p-3 text-stone-700">
                {detailManager.businessDescription}
              </p>
            )}
            {detailLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : (
              <>
                <div>
                  <h4 className="flex items-center gap-1.5 font-bold text-stone-900">
                    <Package className="h-4 w-4 text-amber-700" />
                    Associated Packages ({mgrPackages.length})
                  </h4>
                  {mgrPackages.length === 0 ? (
                    <p className="mt-1 text-xs text-stone-500">
                      No packages created yet.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {mgrPackages.map((p) => (
                        <div
                          key={p._id}
                          className="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-stone-900">
                            {p.title}
                          </span>
                          <span className="text-stone-600">
                            {formatBDT(p.pricePerPerson)} / person · {p.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-stone-900">
                    Associated Bookings ({mgrBookings.length})
                  </h4>
                  {mgrBookings.length === 0 ? (
                    <p className="mt-1 text-xs text-stone-500">
                      No bookings received yet.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {mgrBookings.map((b) => (
                        <div
                          key={b._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs"
                        >
                          <span>
                            <strong className="font-mono">{b.bookingCode}</strong>{" "}
                            · {b.customerName} ({formatDate(b.eventDate)})
                          </span>
                          <span className="font-semibold text-amber-800">
                            {formatBDT(b.totalAmount)} · {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
