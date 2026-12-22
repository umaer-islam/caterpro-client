"use client";

import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AppNotification } from "@/lib/types";

export default function NotificationsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.notifications
      .list({ limit: 40 })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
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
  }, [showToast]);

  const handleMarkRead = async (id: string) => {
    await api.notifications.markRead(id);
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAll = async () => {
    await api.notifications.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    showToast("All notifications marked as read", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Notifications
          </h1>
          <p className="text-sm text-stone-500">
            Real-time updates for bookings, event stages, reviews, and verified payments.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications yet"
          description="You will receive updates here whenever a booking changes status or a payment is verified."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item._id}
              className={`p-4 transition ${
                item.isRead ? "bg-white" : "border-amber-300 bg-amber-50/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-stone-900">
                      {item.title}
                    </h3>
                    {!item.isRead && <Badge tone="amber">New</Badge>}
                  </div>
                  <p className="text-sm text-stone-600">{item.message}</p>
                  <p className="text-xs text-stone-400">
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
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
                      Mark read
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
