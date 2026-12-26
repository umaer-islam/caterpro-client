"use client";

import {
  Check,
  Copy,
  Download,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type {
  NewsletterSubscriber,
  NewsletterSubscriberCounts,
  NewsletterSubscriberStatus,
  PaginationMeta,
} from "@/lib/types";

const DEFAULT_LIMIT = 15;

export default function AdminNewsletterPage() {
  const { showToast } = useToast();
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [counts, setCounts] = useState<NewsletterSubscriberCounts>({
    total: 0,
    active: 0,
    unsubscribed: 0,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | NewsletterSubscriberStatus
  >("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.newsletter.listAdmin({
        status: statusFilter === "all" ? undefined : statusFilter,
        search: search.trim() || undefined,
        page,
        limit,
      });
      setSubscribers(res.items);
      setPagination(res.pagination);
      setCounts(res.counts);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Failed to load newsletter subscribers",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      api.newsletter
        .listAdmin({
          status: statusFilter === "all" ? undefined : statusFilter,
          search: search.trim() || undefined,
          page,
          limit,
        })
        .then((res) => {
          if (!active) return;
          setSubscribers(res.items);
          setPagination(res.pagination);
          setCounts(res.counts);
        })
        .catch((err) => {
          if (!active) return;
          showToast(
            err instanceof Error
              ? err.message
              : "Failed to load newsletter subscribers",
            "error"
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, statusFilter, page, limit, showToast]);

  const handleToggleStatus = async (sub: NewsletterSubscriber) => {
    const nextStatus: NewsletterSubscriberStatus =
      sub.status === "active" ? "unsubscribed" : "active";
    setBusyId(sub._id);
    try {
      await api.newsletter.updateStatus(sub._id, nextStatus);
      showToast(
        nextStatus === "active"
          ? `${sub.email} reactivated`
          : `${sub.email} marked unsubscribed`,
        "success"
      );
      await loadSubscribers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update subscriber",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.newsletter.remove(deleteTarget._id);
      showToast(`Removed ${deleteTarget.email}`, "success");
      setDeleteTarget(null);
      await loadSubscribers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete subscriber",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyActiveEmails = async () => {
    const activeEmails = subscribers
      .filter((s) => s.status === "active")
      .map((s) => s.email);
    if (activeEmails.length === 0) {
      showToast("No active subscribers to copy", "info");
      return;
    }
    try {
      await navigator.clipboard.writeText(activeEmails.join(", "));
      setCopiedAll(true);
      showToast(`Copied ${activeEmails.length} active email(s)`, "success");
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      showToast("Clipboard permission denied", "error");
    }
  };

  const handleExportCsv = () => {
    if (subscribers.length === 0) {
      showToast("No subscribers to export", "info");
      return;
    }
    const header = ["Email", "Status", "Source", "Subscribed At"];
    const rows = subscribers.map((s) => [
      s.email,
      s.status,
      s.source || "footer",
      s.subscribedAt || s.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `caterpro-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Newsletter list exported as CSV", "success");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Newsletter Subscribers
          </h1>
          <p className="text-sm text-stone-500">
            Every signup submitted from the website footer is stored here and
            triggers an admin notification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleCopyActiveEmails()}
          >
            {copiedAll ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copiedAll ? "Copied" : "Copy Active Emails"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadSubscribers()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Subscribers
            </p>
            <Mail className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-stone-900 tabular-nums">
            {counts.total}
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Active
            </p>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-emerald-700 tabular-nums">
            {counts.active}
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Unsubscribed
            </p>
            <UserX className="h-4 w-4 text-stone-400" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-stone-700 tabular-nums">
            {counts.unsubscribed}
          </p>
        </Card>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search subscriber email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>

        <StyledSelect
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as "all" | NewsletterSubscriberStatus);
            setPage(1);
          }}
          className="h-10 w-full sm:w-44 text-sm font-medium"
          options={[
            { value: "all", label: "All Statuses" },
            { value: "active", label: "Active" },
            { value: "unsubscribed", label: "Unsubscribed" },
          ]}
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : subscribers.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-6 w-6" />}
          title="No newsletter subscribers yet"
          description={
            search || statusFilter !== "all"
              ? "Try clearing your search or status filter."
              : "Email addresses submitted in the footer newsletter bar will appear here."
          }
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {subscribers.map((sub) => (
              <Card key={sub._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {sub.email}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Source: {sub.source || "footer"} ·{" "}
                      {formatDateTime(sub.subscribedAt || sub.createdAt)}
                    </p>
                  </div>
                  <Badge tone={sub.status === "active" ? "emerald" : "neutral"}>
                    {sub.status}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === sub._id}
                    onClick={() => void handleToggleStatus(sub)}
                  >
                    {sub.status === "active" ? "Unsubscribe" : "Reactivate"}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(sub)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3">Email</th>
                    <th className="whitespace-nowrap px-4 py-3">Status</th>
                    <th className="whitespace-nowrap px-4 py-3">Source</th>
                    <th className="whitespace-nowrap px-4 py-3">Subscribed</th>
                    <th className="whitespace-nowrap px-4 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {subscribers.map((sub) => (
                    <tr
                      key={sub._id}
                      className="transition-colors hover:bg-stone-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">
                        {sub.email}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge
                          tone={sub.status === "active" ? "emerald" : "neutral"}
                        >
                          {sub.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 capitalize text-stone-600">
                        {sub.source || "footer"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">
                        {formatDateTime(sub.subscribedAt || sub.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busyId === sub._id}
                            onClick={() => void handleToggleStatus(sub)}
                          >
                            {sub.status === "active"
                              ? "Unsubscribe"
                              : "Reactivate"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove ${sub.email}`}
                            onClick={() => setDeleteTarget(sub)}
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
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
            limitOptions={[15, 30, 50]}
            itemLabel="subscribers"
            disabled={loading}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Newsletter Subscriber"
        description={`Permanently remove ${deleteTarget?.email ?? "this email"} from the newsletter subscriber list?`}
        confirmLabel="Remove"
        loading={deleting}
        destructive
      />
    </div>
  );
}
