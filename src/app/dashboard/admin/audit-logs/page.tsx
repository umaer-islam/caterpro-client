"use client";

import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { AuditLogEntry } from "@/lib/types";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.auditLogs
      .list({ limit: 50 })
      .then((res) => setLogs(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Security Audit Logs
        </h1>
        <p className="text-sm text-stone-500">
          Immutable log of sensitive administrative operations across users,
          categories, packages, and bookings.
        </p>
      </div>

      {loading ? (
        <Card className="space-y-3 p-4 sm:p-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="No administrative actions logged yet"
          description="Sensitive role, category, and moderation events appear here automatically."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {logs.map((log) => (
              <Card key={log._id} className="space-y-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="amber">{log.action}</Badge>
                  <span className="text-[11px] text-stone-500">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
                <p className="break-all font-mono text-[11px] text-stone-700">
                  <span className="font-sans font-semibold text-stone-500">
                    Target:{" "}
                  </span>
                  {log.targetType}: {log.targetId}
                </p>
                <p className="break-all font-mono text-[11px] text-stone-600">
                  <span className="font-sans font-semibold text-stone-500">
                    Actor:{" "}
                  </span>
                  {log.actorId}
                </p>
                {log.details && (
                  <p className="break-all rounded-lg bg-stone-50 p-2 font-mono text-[10.5px] text-stone-600">
                    {JSON.stringify(log.details)}
                  </p>
                )}
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">Action</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Target</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Actor ID</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Details</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-stone-50/60">
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone="amber">{log.action}</Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        {log.targetType}: {log.targetId}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-stone-600">
                        {log.actorId}
                      </td>
                      <td className="max-w-xs truncate px-5 py-3.5 text-xs text-stone-600">
                        {log.details ? JSON.stringify(log.details) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-stone-500">
                        {formatDateTime(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
