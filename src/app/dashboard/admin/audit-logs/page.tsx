"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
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
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Security Audit Logs
        </h1>
        <p className="text-sm text-stone-500">
          Immutable log of sensitive administrative operations across users, categories, packages, and bookings.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Actor ID</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, r) => (
                  <tr key={r}>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-16 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-36 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-24 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-44 rounded-md" /></td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-stone-500">
                    No administrative actions logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-5 py-3.5">
                      <Badge tone="amber">{log.action}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {log.targetType}: {log.targetId}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-stone-600">
                      {log.actorId}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-600 max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-stone-500">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
