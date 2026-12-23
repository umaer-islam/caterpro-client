"use client";

import { ArrowRight, CalendarClock, MapPin, User } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BookingStatusStepper } from "@/components/bookings/BookingStatusStepper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate, getBookingStatusTone } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";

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

  const tabs: Array<{ key: EventFilter; label: string }> = [
    { key: "all", label: `All (${events.length})` },
    {
      key: "upcoming",
      label: `Upcoming (${events.filter((e) => e.status === "Confirmed").length})`,
    },
    {
      key: "ongoing",
      label: `Ongoing (${events.filter((e) => e.status === "Preparation" || e.status === "In Progress").length})`,
    },
    {
      key: "completed",
      label: `Completed (${events.filter((e) => e.status === "Completed").length})`,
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

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-stone-200 bg-white p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                filter === tab.key
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No matching events"
          description="Confirm pending booking requests to start tracking event preparation."
        />
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((ev) => {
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
        </div>
      )}
    </div>
  );
}
