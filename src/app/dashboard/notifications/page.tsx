"use client";

import {
  Bell,
  BellRing,
  CheckCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useNotificationAlerts } from "@/components/providers/NotificationAlertsProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { NotificationListSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { AppNotification, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function NotificationsPage() {
  const { showToast } = useToast();
  const {
    unreadCount,
    setUnreadCount,
    decrementUnread,
    soundEnabled,
    toggleSound,
    browserPermission,
    requestBrowserPermission,
    triggerTestAlert,
  } = useNotificationAlerts();
  const [items, setItems] = useState<AppNotification[]>([]);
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
    api.notifications
      .list({ page, limit })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setPagination(res.pagination);
        setUnreadCount(res.unreadCount);
      })
      .catch((err) => {
        if (!active) return;
        showToast(
          err instanceof Error ? err.message : "Failed to load notifications",
          "error"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, limit, setUnreadCount, showToast]);

  const handleMarkRead = async (id: string) => {
    await api.notifications.markRead(id);
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    decrementUnread(1);
  };

  const handleMarkAll = async () => {
    await api.notifications.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    showToast("All notifications marked as read", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Live alerts for bookings, event stages, support replies, reviews,
            and verified payments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={toggleSound}>
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-700" />
            ) : (
              <VolumeX className="h-4 w-4 text-stone-500" />
            )}
            {soundEnabled ? "Sound On" : "Sound Muted"}
          </Button>

          {browserPermission === "default" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void requestBrowserPermission()}
            >
              <BellRing className="h-4 w-4 text-amber-700" />
              Enable Desktop Alerts
            </Button>
          )}

          {browserPermission === "granted" && (
            <Badge tone="emerald">Desktop Alerts On</Badge>
          )}

          <Button variant="outline" size="sm" onClick={triggerTestAlert}>
            Test Alert
          </Button>

          {unreadCount > 0 && (
            <Button size="sm" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read ({unreadCount})
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <NotificationListSkeleton count={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications yet"
          description="You will receive sound, popup, and favicon badge alerts whenever a booking changes status, a ticket receives a reply, or a payment is verified."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item._id}
              className={`p-4 transition sm:p-5 ${
                item.isRead
                  ? "border-stone-200 bg-white"
                  : "border-amber-300 bg-amber-50/40"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-stone-900">
                      {item.title}
                    </h3>
                    {!item.isRead && <Badge tone="amber">New</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{item.message}</p>
                  <p className="mt-1.5 text-xs text-stone-400">
                    {formatDateTime(item.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.link && (
                    <Link href={item.link}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  )}
                  {!item.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleMarkRead(item._id)}
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[12, 24, 40]}
            itemLabel="notifications"
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
