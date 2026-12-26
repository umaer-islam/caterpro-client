"use client";

import {
  CheckCircle2,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type {
  ContactInquiry,
  ContactInquiryCounts,
  ContactInquiryStatus,
  ContactInquiryTopic,
  PaginationMeta,
  UserProfile,
} from "@/lib/types";

const DEFAULT_LIMIT = 15;

const STATUS_LABEL: Record<ContactInquiryStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  replied: "Replied",
  archived: "Archived",
};

const TOPIC_LABEL: Record<ContactInquiryTopic, string> = {
  booking: "Event Booking",
  partnership: "Partnership",
  billing: "Billing",
  feedback: "Feedback",
};

function getStatusTone(status: ContactInquiryStatus) {
  if (status === "new") return "amber" as const;
  if (status === "in_progress") return "blue" as const;
  if (status === "replied") return "emerald" as const;
  return "neutral" as const;
}

export default function AdminInquiriesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ContactInquiry[]>([]);
  const [counts, setCounts] = useState<ContactInquiryCounts>({
    total: 0,
    new: 0,
    in_progress: 0,
    replied: 0,
  });
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContactInquiryStatus>("all");
  const [topicFilter, setTopicFilter] = useState<"all" | ContactInquiryTopic>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [editStatus, setEditStatus] = useState<ContactInquiryStatus>("new");
  const [editManagerId, setEditManagerId] = useState<string>("");
  const [editNote, setEditNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ContactInquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.inquiries.listAdmin({
        status: statusFilter === "all" ? undefined : statusFilter,
        topic: topicFilter === "all" ? undefined : topicFilter,
        search: search.trim() || undefined,
        page,
        limit,
      });
      setItems(res.items);
      setPagination(res.pagination);
      setCounts(res.counts);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load contact inquiries",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, topicFilter, search, page, limit, showToast]);

  useEffect(() => {
    api.users
      .listAdmin({ role: "manager", status: "active", limit: 100 })
      .then((res) => setManagers(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      api.inquiries
        .listAdmin({
          status: statusFilter === "all" ? undefined : statusFilter,
          topic: topicFilter === "all" ? undefined : topicFilter,
          search: search.trim() || undefined,
          page,
          limit,
        })
        .then((res) => {
          if (!active) return;
          setItems(res.items);
          setPagination(res.pagination);
          setCounts(res.counts);
        })
        .catch((err) => {
          if (!active) return;
          showToast(
            err instanceof Error ? err.message : "Failed to load contact inquiries",
            "error"
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [statusFilter, topicFilter, search, page, limit, showToast]);

  const openModal = (inq: ContactInquiry) => {
    setSelected(inq);
    setEditStatus(inq.status);
    setEditManagerId(inq.assignedManagerId ?? "");
    setEditNote(inq.adminNote ?? "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.inquiries.updateAdmin(selected._id, {
        status: editStatus,
        adminNote: editNote,
        assignedManagerId: editManagerId || null,
      });
      showToast(
        editManagerId
          ? "Inquiry updated & forwarded to selected manager"
          : "Inquiry updated",
        "success"
      );
      setSelected(null);
      await loadInquiries();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update inquiry",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.inquiries.remove(deleteTarget._id);
      showToast(`Deleted inquiry ${deleteTarget.refCode}`, "success");
      setDeleteTarget(null);
      await loadInquiries();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete inquiry",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Contact Inquiries</h1>
          <p className="text-sm text-stone-500">
            Every public message from the Contact page lands here. Forward
            booking leads selectively to a specific Catering Manager when
            needed.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadInquiries()}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Total
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900 tabular-nums">
            {counts.total}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            New
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-800 tabular-nums">
            {counts.new}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            In Progress
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-sky-800 tabular-nums">
            {counts.in_progress}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Replied
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {counts.replied}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search reference, name, email, or message..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <StyledSelect
          value={topicFilter}
          onValueChange={(v) => {
            setTopicFilter(v as "all" | ContactInquiryTopic);
            setPage(1);
          }}
          className="h-10 w-full sm:w-44"
          options={[
            { value: "all", label: "All Topics" },
            { value: "booking", label: "Event Booking" },
            { value: "partnership", label: "Partnership" },
            { value: "billing", label: "Billing" },
            { value: "feedback", label: "Feedback" },
          ]}
        />
        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v as "all" | ContactInquiryStatus);
            setPage(1);
          }}
          className="h-10 w-full sm:w-44"
          options={[
            { value: "all", label: "All Statuses" },
            { value: "new", label: "New" },
            { value: "in_progress", label: "In Progress" },
            { value: "replied", label: "Replied" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-6 w-6" />}
          title="No contact inquiries yet"
          description="Messages submitted from the public /contact page will appear here immediately."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {items.map((inq) => (
              <Card key={inq._id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-amber-800">
                      {inq.refCode}
                    </p>
                    <p className="truncate font-bold text-stone-900">{inq.name}</p>
                    <p className="truncate text-xs text-stone-500">{inq.email}</p>
                  </div>
                  <Badge tone={getStatusTone(inq.status)}>
                    {STATUS_LABEL[inq.status]}
                  </Badge>
                </div>
                <p className="line-clamp-2 text-xs text-stone-600">{inq.message}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{TOPIC_LABEL[inq.topic]}</Badge>
                    {inq.assignedManagerName && (
                      <Badge tone="blue">
                        <UserCheck className="h-3 w-3" />
                        {inq.assignedManagerName}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => openModal(inq)}>
                      Review
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${inq.refCode}`}
                      onClick={() => setDeleteTarget(inq)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3.5">Ref / Sender</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Topic</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Assigned To</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Received</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {items.map((inq) => (
                    <tr key={inq._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <p className="font-mono text-[11px] font-bold text-amber-800">
                          {inq.refCode}
                        </p>
                        <p className="font-semibold text-stone-900">{inq.name}</p>
                        <p className="text-xs text-stone-500">{inq.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone="neutral">{TOPIC_LABEL[inq.topic]}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={getStatusTone(inq.status)}>
                          {STATUS_LABEL[inq.status]}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-600">
                        {inq.assignedManagerName || "Admin only"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-500">
                        {formatDateTime(inq.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openModal(inq)}
                          >
                            Review &amp; Route
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${inq.refCode}`}
                            onClick={() => setDeleteTarget(inq)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[15, 25, 50]}
            itemLabel="inquiries"
            disabled={loading}
          />
        </>
      )}

      {/* Review & Forward Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.refCode} — ${selected.name}` : "Inquiry"}
        description={
          selected
            ? `${TOPIC_LABEL[selected.topic]} · ${selected.email}`
            : undefined
        }
        maxWidth="max-w-xl"
      >
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700">
              {(selected.eventDate || selected.guests) && (
                <div className="mb-2 flex flex-wrap gap-3 border-b border-stone-200 pb-2 text-xs text-stone-600">
                  {selected.eventDate && (
                    <span>
                      <strong>Event Date:</strong> {selected.eventDate}
                    </span>
                  )}
                  {selected.guests && (
                    <span>
                      <strong>Guests:</strong> {selected.guests}
                    </span>
                  )}
                </div>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">
                {selected.message}
              </p>
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  `Re: [${selected.refCode}] ${TOPIC_LABEL[selected.topic]} — CaterPro`
                )}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline"
              >
                <Mail className="h-3.5 w-3.5" />
                Reply directly via Email
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">
                  Status
                </label>
                <StyledSelect
                  value={editStatus}
                  onValueChange={(v) => setEditStatus(v as ContactInquiryStatus)}
                  options={[
                    { value: "new", label: "New" },
                    { value: "in_progress", label: "In Progress" },
                    { value: "replied", label: "Replied" },
                    { value: "archived", label: "Archived" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-600">
                  Forward to Manager (Optional)
                </label>
                <StyledSelect
                  value={editManagerId}
                  onValueChange={setEditManagerId}
                  placeholder="Admin only"
                  options={[
                    { value: "", label: "Admin only (do not forward)" },
                    ...managers.map((m) => ({
                      value: m.id,
                      label: m.businessName || m.name,
                    })),
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">
                Internal / Handoff Note
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Notes for yourself or the assigned catering manager..."
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                <CheckCircle2 className="h-4 w-4" />
                Save Update
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Contact Inquiry?"
        description={`Permanently remove inquiry ${deleteTarget?.refCode ?? ""} from ${deleteTarget?.email ?? "this sender"}?`}
        confirmLabel="Delete"
        loading={deleting}
        destructive
      />
    </div>
  );
}
