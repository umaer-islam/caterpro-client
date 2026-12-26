"use client";

import { Calendar, Inbox, Mail, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { EventListSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ContactInquiry, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function ManagerInquiriesPage() {
  const [items, setItems] = useState<ContactInquiry[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.inquiries
      .listAssigned({ page, limit })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setPagination(res.pagination);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, limit]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          Forwarded Contact Leads
        </h1>
        <p className="text-sm text-stone-500">
          Public inquiries selectively routed to your catering business by a
          CaterPro Administrator.
        </p>
      </div>

      {loading ? (
        <EventListSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-6 w-6" />}
          title="No forwarded inquiries yet"
          description="When an Admin routes a booking lead or inquiry matching your kitchen, it will appear here with a notification alert."
        />
      ) : (
        <div className="space-y-4">
          {items.map((inq) => (
            <Card key={inq._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-800">
                      {inq.refCode}
                    </span>
                    <Badge tone="amber" className="capitalize">
                      {inq.topic}
                    </Badge>
                    <Badge tone="blue">{inq.status.replace("_", " ")}</Badge>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-stone-900">
                    {inq.name}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {inq.email} · Received {formatDateTime(inq.createdAt)}
                  </p>
                </div>

                <a
                  href={`mailto:${inq.email}?subject=${encodeURIComponent(
                    `Re: [${inq.refCode}] Catering Inquiry — CaterPro`
                  )}`}
                >
                  <Button size="sm">
                    <Mail className="h-4 w-4" />
                    Reply via Email
                  </Button>
                </a>
              </div>

              {(inq.eventDate || inq.guests) && (
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-stone-600">
                  {inq.eventDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-amber-700" />
                      {inq.eventDate}
                    </span>
                  )}
                  {inq.guests && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-amber-700" />
                      {inq.guests} guests
                    </span>
                  )}
                </div>
              )}

              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-stone-50 p-3.5 text-sm text-stone-700">
                {inq.message}
              </p>

              {inq.adminNote && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                  <strong>Admin Handoff Note:</strong> {inq.adminNote}
                </div>
              )}
            </Card>
          ))}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[12, 24, 50]}
            itemLabel="leads"
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
