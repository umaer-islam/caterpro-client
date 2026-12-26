"use client";

import {
  ArrowLeft,
  LifeBuoy,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type {
  Booking,
  ManagerReplyTarget,
  PaginationMeta,
  SupportMessageVisibility,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketCounts,
  SupportTicketPriority,
  SupportTicketStatus,
  UserProfile,
} from "@/lib/types";

const TICKETS_PER_PAGE = 12;

const STATUS_OPTIONS: Array<{ value: SupportTicketStatus; label: string }> = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "awaiting_manager", label: "Awaiting Manager" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const CATEGORY_OPTIONS: Array<{ value: SupportTicketCategory; label: string }> = [
  { value: "complaint", label: "Complaint" },
  { value: "booking", label: "Booking Issue" },
  { value: "payment", label: "Payment / Refund" },
  { value: "package", label: "Package / Menu" },
  { value: "account", label: "Account Access" },
  { value: "technical", label: "Technical Bug" },
  { value: "other", label: "Other" },
];

const PRIORITY_OPTIONS: Array<{ value: SupportTicketPriority; label: string }> = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
];

function getStatusTone(status: SupportTicketStatus) {
  switch (status) {
    case "open":
      return "amber" as const;
    case "in_progress":
      return "blue" as const;
    case "awaiting_manager":
      return "amber" as const;
    case "resolved":
      return "emerald" as const;
    case "closed":
      return "neutral" as const;
  }
}

function getStatusLabel(status: SupportTicketStatus) {
  return STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}

function getPriorityTone(priority: SupportTicketPriority) {
  if (priority === "high") return "rose" as const;
  if (priority === "low") return "neutral" as const;
  return "blue" as const;
}

function getCategoryLabel(category: SupportTicketCategory) {
  return CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? category;
}

interface SupportTicketCenterProps {
  role: "customer" | "manager" | "admin";
}

export function SupportTicketCenter({ role }: SupportTicketCenterProps) {
  const { showToast } = useToast();

  // Manager switches between complaints escalated to them and their own tickets
  const [managerTab, setManagerTab] = useState<"assigned" | "mine">("assigned");

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [counts, setCounts] = useState<SupportTicketCounts | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: TICKETS_PER_PAGE,
    totalPages: 1,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  // Create Ticket modal (customer & manager)
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<SupportTicketCategory>(
    role === "customer" ? "complaint" : "payment"
  );
  const [priority, setPriority] = useState<SupportTicketPriority>("normal");
  const [bookingId, setBookingId] = useState("");
  const [creating, setCreating] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Reply state
  const [replyBody, setReplyBody] = useState("");
  const [replyVisibility, setReplyVisibility] =
    useState<SupportMessageVisibility>("public");
  const [replying, setReplying] = useState(false);

  // Admin escalation / assignment state
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [assignManagerId, setAssignManagerId] = useState("");
  const [assignTarget, setAssignTarget] = useState<ManagerReplyTarget>("admin");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [updatingAdmin, setUpdatingAdmin] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoadingList(true);
    try {
      if (role === "admin") {
        const res = await api.support.listAdmin({
          status: statusFilter || undefined,
          requesterRole: roleFilter || undefined,
          search: search.trim() || undefined,
          page,
          limit: TICKETS_PER_PAGE,
        });
        setTickets(res.items);
        setPagination(res.pagination);
        setCounts(res.counts);
      } else if (role === "manager" && managerTab === "assigned") {
        const res = await api.support.listAssigned({
          status: statusFilter || undefined,
          page,
          limit: TICKETS_PER_PAGE,
        });
        setTickets(res.items);
        setPagination(res.pagination);
      } else {
        const res = await api.support.listMy({
          status: statusFilter || undefined,
          page,
          limit: TICKETS_PER_PAGE,
        });
        setTickets(res.items);
        setPagination(res.pagination);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load support tickets",
        "error"
      );
    } finally {
      setLoadingList(false);
    }
  }, [managerTab, role, roleFilter, search, page, showToast, statusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoadingList(true);
      try {
        if (role === "admin") {
          const res = await api.support.listAdmin({
            status: statusFilter || undefined,
            requesterRole: roleFilter || undefined,
            search: search.trim() || undefined,
            page,
            limit: TICKETS_PER_PAGE,
          });
          if (!active) return;
          setTickets(res.items);
          setPagination(res.pagination);
          setCounts(res.counts);
        } else if (role === "manager" && managerTab === "assigned") {
          const res = await api.support.listAssigned({
            status: statusFilter || undefined,
            page,
            limit: TICKETS_PER_PAGE,
          });
          if (!active) return;
          setTickets(res.items);
          setPagination(res.pagination);
        } else {
          const res = await api.support.listMy({
            status: statusFilter || undefined,
            page,
            limit: TICKETS_PER_PAGE,
          });
          if (!active) return;
          setTickets(res.items);
          setPagination(res.pagination);
        }
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load support tickets",
            "error"
          );
        }
      } finally {
        if (active) setLoadingList(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [managerTab, role, roleFilter, search, page, showToast, statusFilter]);

  // Load supporting options (bookings for customer/manager; managers for admin)
  useEffect(() => {
    let active = true;
    if (role === "admin") {
      api.users
        .listAdmin({ role: "manager", limit: 100 })
        .then((res) => {
          if (active) setManagers(res.items);
        })
        .catch(() => {});
    } else if (role === "customer") {
      api.bookings
        .listMy({ limit: 50 })
        .then((res) => {
          if (active) setBookings(res.items);
        })
        .catch(() => {});
    } else if (role === "manager") {
      api.bookings
        .listManager({ limit: 50 })
        .then((res) => {
          if (active) setBookings(res.items);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [role]);

  const openTicket = useCallback(
    async (ticketId: string) => {
      setSelectedId(ticketId);
      setLoadingDetail(true);
      setReplyBody("");
      try {
        const full = await api.support.getById(ticketId);
        setActiveTicket(full);
        setAssignManagerId(full.assignedManagerId || "");
        setAssignTarget(full.managerReplyTarget || "admin");
        setReplyVisibility("public");
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Unable to load ticket details",
          "error"
        );
        setSelectedId(null);
        setActiveTicket(null);
      } finally {
        setLoadingDetail(false);
      }
    },
    [showToast]
  );

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setCreating(true);
    try {
      const created = await api.support.create({
        subject: subject.trim(),
        description: description.trim(),
        category,
        priority,
        ...(bookingId ? { bookingId } : {}),
      });
      showToast(`Ticket ${created.ticketCode} submitted`, "success");
      setCreateOpen(false);
      setSubject("");
      setDescription("");
      setBookingId("");
      setPriority("normal");
      if (role === "manager") setManagerTab("mine");
      await loadTickets();
      await openTicket(created._id);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to create ticket",
        "error"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyBody.trim() || replying) return;
    setReplying(true);
    try {
      const updated = await api.support.reply(activeTicket._id, {
        body: replyBody.trim(),
        visibility: role === "admin" ? replyVisibility : undefined,
      });
      setActiveTicket(updated);
      setReplyBody("");
      setTickets((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      showToast("Reply sent", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to send reply",
        "error"
      );
    } finally {
      setReplying(false);
    }
  };

  const handleAssignManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !assignManagerId) return;
    setAssigning(true);
    try {
      const updated = await api.support.assignManager(activeTicket._id, {
        managerId: assignManagerId,
        managerReplyTarget: assignTarget,
        note: assignNote.trim() || undefined,
      });
      setActiveTicket(updated);
      setAssignNote("");
      setTickets((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      showToast(
        `Assigned to ${updated.assignedManagerName || "Manager"} (reply → ${
          assignTarget === "admin" ? "Admin only" : "Customer"
        })`,
        "success"
      );
      void loadTickets();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to assign complaint",
        "error"
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleAdminUpdate = async (patch: {
    status?: SupportTicketStatus;
    priority?: SupportTicketPriority;
    managerReplyTarget?: ManagerReplyTarget;
  }) => {
    if (!activeTicket) return;
    setUpdatingAdmin(true);
    try {
      const updated = await api.support.updateAdmin(activeTicket._id, patch);
      setActiveTicket(updated);
      if (patch.managerReplyTarget) setAssignTarget(patch.managerReplyTarget);
      setTickets((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      showToast("Ticket updated", "success");
      void loadTickets();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update ticket",
        "error"
      );
    } finally {
      setUpdatingAdmin(false);
    }
  };

  const pageHeading = useMemo(() => {
    if (role === "admin") {
      return {
        title: "Support Tickets & Complaints",
        subtitle:
          "Reply to customer and manager tickets, escalate complaints to managers, and control who receives each manager reply.",
      };
    }
    if (role === "manager") {
      return {
        title: "Support & Escalated Complaints",
        subtitle:
          "Respond to customer complaints assigned by Admin or open your own support ticket with platform administrators.",
      };
    }
    return {
      title: "Support Center",
      subtitle:
        "Open a ticket for bookings, payments, complaints, or account help and receive answers directly from our Admin team.",
    };
  }, [role]);

  const isAssignedComplaintView =
    activeTicket?.viewerRelation === "assigned_manager";

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            {pageHeading.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-500">
            {pageHeading.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadTickets()}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          {role !== "admin" && (
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              New Ticket
            </Button>
          )}
        </div>
      </div>

      {/* Admin KPI Strip */}
      {role === "admin" && counts && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Total Tickets
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-stone-900 tabular-nums">
              {counts.total}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Open
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-amber-800 tabular-nums">
              {counts.open}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
              Awaiting Manager
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-sky-800 tabular-nums">
              {counts.awaiting_manager}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Resolved
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-emerald-700 tabular-nums">
              {counts.resolved}
            </p>
          </Card>
        </div>
      )}

      {/* Manager View Switcher */}
      {role === "manager" && (
        <div className="overflow-x-auto pb-1">
          <PillTabs
            tabs={[
              { id: "assigned", label: "Assigned Complaints" },
              { id: "mine", label: "My Tickets" },
            ]}
            value={managerTab}
            onValueChange={(val) => {
              setManagerTab(val as "assigned" | "mine");
              setPage(1);
              setSelectedId(null);
              setActiveTicket(null);
            }}
            label="Manager support queues"
            className="border border-stone-200/80 bg-stone-100"
          />
        </div>
      )}

      {/* Filters */}
      <div
        className={`grid gap-3 ${
          role === "admin"
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            : "grid-cols-1 sm:max-w-xs"
        }`}
      >
        {role === "admin" && (
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search code, subject, requester, booking..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
        )}

        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="All Statuses"
          options={[
            { value: "", label: "All Statuses" },
            ...STATUS_OPTIONS,
          ]}
        />

        {role === "admin" && (
          <StyledSelect
            value={roleFilter}
            onValueChange={(v) => {
              setRoleFilter(v);
              setPage(1);
            }}
            placeholder="All Requesters"
            options={[
              { value: "", label: "All Requesters" },
              { value: "customer", label: "Customers" },
              { value: "manager", label: "Managers" },
            ]}
          />
        )}
      </div>

      {/* Main Responsive Split View */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Ticket Queue List */}
        <div
          className={`lg:col-span-5 ${
            selectedId ? "hidden lg:block" : "block"
          }`}
        >
          {loadingList ? (
            <Card className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </Card>
          ) : tickets.length === 0 ? (
            <EmptyState
              icon={<LifeBuoy className="h-6 w-6" />}
              title={
                role === "manager" && managerTab === "assigned"
                  ? "No complaints assigned yet"
                  : "No support tickets found"
              }
              description={
                role === "admin"
                  ? "New customer and manager tickets will appear here."
                  : role === "manager" && managerTab === "assigned"
                    ? "Complaints escalated to you by Admin will appear here."
                    : "Click New Ticket whenever you need help from our Admin team."
              }
            />
          ) : (
            <div className="space-y-2.5">
              {tickets.map((t) => {
                const active = t._id === selectedId;
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => void openTicket(t._id)}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-amber-500 bg-amber-50/70 shadow-sm"
                        : "border-stone-200 bg-white hover:border-amber-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-amber-800">
                        {t.ticketCode}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={getPriorityTone(t.priority)}>
                          {t.priority}
                        </Badge>
                        <Badge tone={getStatusTone(t.status)}>
                          {getStatusLabel(t.status)}
                        </Badge>
                      </div>
                    </div>

                    <h3 className="mt-2 line-clamp-1 font-semibold text-stone-900">
                      {t.subject}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                      <span className="truncate">
                        {t.requesterName} · {getCategoryLabel(t.category)}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {t.messageCount}
                      </span>
                    </div>

                    {t.assignedManagerName && (role === "admin" || role === "manager") && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-medium text-stone-600">
                          <UserCheck className="h-3 w-3 text-amber-700" />
                          {t.assignedManagerName}
                        </span>
                        {t.managerReplyTarget && (
                          <Badge
                            tone={
                              t.managerReplyTarget === "admin"
                                ? "neutral"
                                : "emerald"
                            }
                          >
                            Reply → {t.managerReplyTarget}
                          </Badge>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}

              <Pagination
                pagination={pagination}
                onPageChange={setPage}
                itemLabel="tickets"
                disabled={loadingList}
                className="mt-3"
              />
            </div>
          )}
        </div>

        {/* Ticket Thread & Controls */}
        <div
          className={`lg:col-span-7 ${
            selectedId ? "block" : "hidden lg:block"
          }`}
        >
          {!selectedId ? (
            <Card className="flex min-h-[380px] flex-col items-center justify-center p-8 text-center">
              <LifeBuoy className="h-10 w-10 text-amber-600/60" />
              <p className="mt-3 font-serif text-lg font-bold text-stone-800">
                Select a ticket to view the conversation
              </p>
              <p className="mt-1 max-w-sm text-sm text-stone-500">
                Track replies, booking references, and complaint resolutions in
                one place.
              </p>
            </Card>
          ) : loadingDetail || !activeTicket ? (
            <Card className="space-y-4 p-6">
              <Skeleton className="h-6 w-2/3 rounded-lg" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </Card>
          ) : (
            <Card className="overflow-hidden">
              {/* Detail Header */}
              <div className="border-b border-stone-200/80 bg-stone-50/70 p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    setActiveTicket(null);
                  }}
                  className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline lg:hidden"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to tickets
                </button>

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-800">
                        {activeTicket.ticketCode}
                      </span>
                      <Badge tone={getStatusTone(activeTicket.status)}>
                        {getStatusLabel(activeTicket.status)}
                      </Badge>
                      <Badge tone={getPriorityTone(activeTicket.priority)}>
                        {activeTicket.priority}
                      </Badge>
                      <Badge tone="neutral">
                        {getCategoryLabel(activeTicket.category)}
                      </Badge>
                    </div>
                    <h2 className="mt-2 font-serif text-xl font-bold text-stone-900">
                      {activeTicket.subject}
                    </h2>
                    <p className="mt-1 text-xs text-stone-500">
                      Opened by{" "}
                      <strong className="text-stone-700">
                        {activeTicket.requesterName}
                      </strong>{" "}
                      ({activeTicket.requesterRole}) ·{" "}
                      {formatDateTime(activeTicket.createdAt)}
                      {activeTicket.bookingCode && (
                        <>
                          {" "}
                          · Booking{" "}
                          <span className="font-mono font-semibold text-amber-800">
                            {activeTicket.bookingCode}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <p className="mt-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                  {activeTicket.description}
                </p>

                {/* Manager Notice on Assigned Complaint */}
                {isAssignedComplaintView && (
                  <div
                    className={`mt-3 flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-medium ${
                      activeTicket.managerReplyTarget === "customer"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-amber-200 bg-amber-50 text-amber-900"
                    }`}
                  >
                    {activeTicket.managerReplyTarget === "customer" ? (
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    )}
                    <div>
                      <p className="font-bold">
                        {activeTicket.managerReplyTarget === "customer"
                          ? "Reply directly to Customer"
                          : "Private reply to Admin only"}
                      </p>
                      <p className="mt-0.5 opacity-90">
                        {activeTicket.managerReplyTarget === "customer"
                          ? "Your reply below will be visible to both the Customer and Admin."
                          : "Your reply below is confidential between you and the Admin—the Customer will not see it."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Admin Escalation & Routing Controls */}
                {role === "admin" && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                          Status
                        </label>
                        <StyledSelect
                          value={activeTicket.status}
                          disabled={updatingAdmin}
                          onValueChange={(val) =>
                            void handleAdminUpdate({
                              status: val as SupportTicketStatus,
                            })
                          }
                          options={STATUS_OPTIONS}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                          Priority
                        </label>
                        <StyledSelect
                          value={activeTicket.priority}
                          disabled={updatingAdmin}
                          onValueChange={(val) =>
                            void handleAdminUpdate({
                              priority: val as SupportTicketPriority,
                            })
                          }
                          options={PRIORITY_OPTIONS}
                        />
                      </div>
                    </div>

                    {activeTicket.requesterRole === "customer" && (
                      <form
                        onSubmit={handleAssignManager}
                        className="space-y-3 border-t border-stone-100 pt-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800">
                            <ShieldCheck className="h-4 w-4 text-amber-700" />
                            Forward Complaint to Manager
                          </span>
                          {activeTicket.assignedManagerName && (
                            <Badge tone="amber">
                              Assigned: {activeTicket.assignedManagerName}
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase text-stone-500">
                              Select Manager
                            </label>
                            <StyledSelect
                              value={assignManagerId}
                              onValueChange={setAssignManagerId}
                              placeholder="Choose a catering manager"
                              options={managers.map((m) => ({
                                value: m.id,
                                label: m.businessName || m.name,
                              }))}
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase text-stone-500">
                              Manager Must Reply To
                            </label>
                            <StyledSelect
                              value={assignTarget}
                              onValueChange={(val) => {
                                const next = val as ManagerReplyTarget;
                                setAssignTarget(next);
                                if (activeTicket.assignedManagerId) {
                                  void handleAdminUpdate({
                                    managerReplyTarget: next,
                                  });
                                }
                              }}
                              options={[
                                { value: "admin", label: "Admin Only (Private)" },
                                {
                                  value: "customer",
                                  label: "Customer (Public)",
                                },
                              ]}
                            />
                          </div>
                        </div>

                        <Input
                          type="text"
                          placeholder="Optional private instruction note to the manager..."
                          value={assignNote}
                          onChange={(e) => setAssignNote(e.target.value)}
                          className="rounded-xl text-xs"
                        />

                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          loading={assigning}
                          disabled={!assignManagerId}
                        >
                          <UserCheck className="h-4 w-4" />
                          {activeTicket.assignedManagerId
                            ? "Update Assignment & Notify"
                            : "Send to Manager & Notify"}
                        </Button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Conversation Thread */}
              <div
                data-lenis-prevent
                className="max-h-[400px] space-y-3 overflow-y-auto bg-[#faf8f5]/60 p-4 sm:p-5"
              >
                {activeTicket.messages.length === 0 ? (
                  <p className="py-6 text-center text-xs text-stone-500">
                    No replies yet. Write the first message below.
                  </p>
                ) : (
                  activeTicket.messages.map((msg) => {
                    const isInternal = msg.visibility === "admin_manager";
                    const isAdminMsg = msg.senderRole === "admin";
                    return (
                      <div
                        key={msg._id}
                        className={`rounded-2xl border p-3.5 text-sm ${
                          isInternal
                            ? "border-amber-200 bg-amber-50/90"
                            : isAdminMsg
                              ? "border-stone-200 bg-white"
                              : "border-stone-200/80 bg-stone-100/80"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-stone-900">
                              {msg.senderName}
                            </span>
                            <Badge
                              tone={
                                msg.senderRole === "admin"
                                  ? "amber"
                                  : msg.senderRole === "manager"
                                    ? "blue"
                                    : "neutral"
                              }
                            >
                              {msg.senderRole}
                            </Badge>
                            {isInternal && (
                              <Badge tone="rose">
                                <Lock className="mr-1 h-2.5 w-2.5" />
                                Private (Admin ↔ Manager)
                              </Badge>
                            )}
                          </div>
                          <span className="text-[11px] text-stone-500">
                            {formatDateTime(msg.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                          {msg.body}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Reply Composer */}
              {activeTicket.status === "closed" && role !== "admin" ? (
                <div className="border-t border-stone-200 bg-stone-50 p-4 text-center text-xs font-medium text-stone-500">
                  This ticket is closed. Open a new ticket if you need further
                  assistance.
                </div>
              ) : (
                <form
                  onSubmit={handleSendReply}
                  className="space-y-3 border-t border-stone-200 bg-white p-4 sm:p-5"
                >
                  {role === "admin" && activeTicket.assignedManagerId && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        Send as:
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyVisibility("public")}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          replyVisibility === "public"
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-stone-200 bg-stone-50 text-stone-600"
                        }`}
                      >
                        Public Reply ({activeTicket.requesterRole})
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyVisibility("admin_manager")}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          replyVisibility === "admin_manager"
                            ? "border-amber-600 bg-amber-600 text-white"
                            : "border-stone-200 bg-stone-50 text-stone-600"
                        }`}
                      >
                        Private Note (Manager Only)
                      </button>
                    </div>
                  )}

                  <Textarea
                    rows={3}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={
                      isAssignedComplaintView &&
                      activeTicket.managerReplyTarget === "admin"
                        ? "Write your private explanation to Admin..."
                        : isAssignedComplaintView &&
                            activeTicket.managerReplyTarget === "customer"
                          ? "Write your response visible to the Customer..."
                          : "Write your reply..."
                    }
                  />

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      loading={replying}
                      disabled={!replyBody.trim()}
                    >
                      <Send className="h-4 w-4" />
                      {isAssignedComplaintView &&
                      activeTicket.managerReplyTarget === "admin"
                        ? "Send Private Reply to Admin"
                        : isAssignedComplaintView &&
                            activeTicket.managerReplyTarget === "customer"
                          ? "Reply to Customer"
                          : "Send Reply"}
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Create Ticket Modal (Customer & Manager) */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Open Support Ticket"
        description="Our Admin team will review and respond promptly."
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Subject
            </label>
            <Input
              required
              minLength={4}
              maxLength={160}
              placeholder="Brief summary of your issue or question"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Category
              </label>
              <StyledSelect
                value={category}
                onValueChange={(val) =>
                  setCategory(val as SupportTicketCategory)
                }
                options={CATEGORY_OPTIONS}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Priority
              </label>
              <StyledSelect
                value={priority}
                onValueChange={(val) =>
                  setPriority(val as SupportTicketPriority)
                }
                options={PRIORITY_OPTIONS}
              />
            </div>
          </div>

          {bookings.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                Related Booking (Optional)
              </label>
              <StyledSelect
                value={bookingId}
                onValueChange={setBookingId}
                placeholder="None"
                options={[
                  { value: "", label: "No specific booking" },
                  ...bookings.map((b) => ({
                    value: b._id,
                    label: `${b.bookingCode} — ${b.packageSnapshot.title}`,
                  })),
                ]}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
              Describe Your Issue
            </label>
            <Textarea
              required
              minLength={10}
              maxLength={3000}
              rows={4}
              placeholder="Share clear details so our Admin team can help resolve this quickly..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Submit Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
