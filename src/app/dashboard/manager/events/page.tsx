"use client";

import { ArrowRight, CalendarClock, MapPin, User } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BookingStatusStepper } from "@/components/bookings/BookingStatusStepper";
import { PillTabs } from "@/components/motion-brew/pill-tabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { EventListSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate, getBookingStatusTone } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";

const EVENTS_PER_PAGE = 10;

const NEXT_STAGE: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};

type EventFilter = "all" | "upcoming" | "ongoing" | "completed";

export default function ManagerEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<EventFilter>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(EVENTS_PER_PAGE);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.bookings.listManager({ view: "events", limit: 50 });
      setEvents(res.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load events",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    api.bookings
      .listManager({ view: "events", limit: 50 })
      .then((res) => {
        if (active) setEvents(res.items);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load events",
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
  }, [showToast]);

  const advanceStage = async (booking: Booking, nextStatus: BookingStatus) => {
    setBusyId(booking._id);
    try {
      await api.bookings.updateStatus(
        booking._id,
        nextStatus,
        `Stage advanced to ${nextStatus}`
      );
      showToast(`Event ${booking.bookingCode} moved to ${nextStatus}`, "success");
      await loadEvents();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update event stage",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (filter === "upcoming") return ev.status === "Confirmed";
    if (filter === "ongoing")
      return ev.status === "Preparation" || ev.status === "In Progress";
    if (filter === "completed") return ev.status === "Completed";
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / limit));
  const safePage = Math.min(page, totalPages);
  const pagedEvents = filteredEvents.slice(
    (safePage - 1) * limit,
    safePage * limit
  );

  const pillTabs = [
    { id: "all", label: "All", badge: events.length },
    {
      id: "upcoming",
      label: "Upcoming",
      badge: events.filter((e) => e.status === "Confirmed").length,
    },
    {
      id: "ongoing",
      label: "Ongoing",
      badge: events.filter(
        (e) => e.status === "Preparation" || e.status === "In Progress"
      ).length,
    },
    {
      id: "completed",
      label: "Completed",
      badge: events.filter((e) => e.status === "Completed").length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Manage Confirmed Events
          </h1>
          <p className="text-sm text-stone-500">
            Progress events through Confirmed, Preparation, In Progress, and
            Completed. Marking Completed enables customer online payment.
          </p>
        </div>

        <PillTabs
          tabs={pillTabs}
          value={filter}
          onValueChange={(id) => {
            setFilter(id as EventFilter);
            setPage(1);
          }}
          label="Filter confirmed events"
          className="bg-stone-200/70 shadow-[0_8px_24px_-14px_rgba(28,25,23,0.16)]"
        />
      </div>

      {loading ? (
        <EventListSkeleton count={3} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No matching events"
          description="Confirm pending booking requests to start tracking event preparation."
        />
      ) : (
        <div className="space-y-4">
          {pagedEvents.map((ev) => {
            const nextStage = NEXT_STAGE[ev.status];
            return (
              <Card key={ev._id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-500">
                        {ev.bookingCode}
                      </span>
                      <Badge tone={getBookingStatusTone(ev.status)}>
                        {ev.status}
                      </Badge>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-stone-900">
                      {ev.packageSnapshot.title}
                    </h3>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-amber-700" />
                        {ev.customerName} ({ev.customerEmail})
                      </span>
                      <span>
                        {formatDate(ev.eventDate)} · {ev.eventTime}
                      </span>
                      <span>{ev.guestCount} guests</span>
                      <span className="font-bold text-amber-800">
                        {formatBDT(ev.totalAmount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-amber-700" />
                        {ev.venueAddress}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/dashboard/bookings/${ev._id}`}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                    {nextStage && (
                      <Button
                        size="sm"
                        loading={busyId === ev._id}
                        onClick={() => void advanceStage(ev, nextStage)}
                      >
                        Mark {nextStage}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-stone-100 pt-4">
                  <BookingStatusStepper status={ev.status} />
                </div>
              </Card>
            );
          })}

          <Pagination
            pagination={{
              total: filteredEvents.length,
              page: safePage,
              limit,
              totalPages,
            }}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[10, 20, 40]}
            itemLabel="events"
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
