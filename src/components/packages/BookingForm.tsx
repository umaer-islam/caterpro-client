"use client";

import { Calendar, CheckCircle2, MapPin, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { useToast } from "../ui/Toast";

export function BookingForm({ pkg }: { pkg: CateringPackage }) {
  const router = useRouter();
  const { data: session } = useSession();
  const { showToast } = useToast();

  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("19:00");
  const [eventType, setEventType] = useState(pkg.eventTypes[0] || "wedding");
  const [venueAddress, setVenueAddress] = useState("");
  const [guestCount, setGuestCount] = useState(pkg.minGuests);
  const [specialNotes, setSpecialNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validGuests = Math.max(
    pkg.minGuests,
    Math.min(pkg.maxGuests, Number(guestCount) || pkg.minGuests)
  );
  const estimatedTotal = pkg.pricePerPerson * validGuests;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      router.push(`/login?redirect=/packages/${pkg._id}`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.bookings.create({
        packageId: pkg._id,
        eventDate,
        eventTime,
        eventType,
        venueAddress,
        guestCount: Number(guestCount),
        specialNotes: specialNotes || undefined,
      });
      showToast(
        `Booking ${created.bookingCode} submitted! Awaiting manager confirmation.`,
        "success"
      );
      router.push(`/dashboard/bookings/${created._id}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit booking request",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="sticky top-24 p-6">
      <div className="border-b border-stone-100 pb-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Fixed Rate
        </span>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-amber-800">
            {formatBDT(pkg.pricePerPerson)}
          </span>
          <span className="text-sm text-stone-500">/ person</span>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
          <Users className="h-3.5 w-3.5" />
          Capacity: {pkg.minGuests} – {pkg.maxGuests} guests
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Event Date
            </label>
            <div className="relative mt-1">
              <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Event Time
            </label>
            <input
              type="time"
              required
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Guest Count
            </label>
            <input
              type="number"
              required
              min={pkg.minGuests}
              max={pkg.maxGuests}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Event Type
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            >
              {pkg.eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700">
            Venue Address
          </label>
          <div className="relative mt-1">
            <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              required
              minLength={5}
              placeholder="Convention hall or street address"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700">
            Special Notes (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Allergies, serving time notes, or setup access"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>

        <div className="rounded-xl bg-stone-50 p-4 border border-stone-200/80">
          <div className="flex items-center justify-between text-sm text-stone-600">
            <span>
              {formatBDT(pkg.pricePerPerson)} × {guestCount || pkg.minGuests} guests
            </span>
            <span className="font-bold text-stone-900">
              {formatBDT(estimatedTotal)}
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            No advance payment. Full payment unlocks after event completion.
          </p>
        </div>

        {session?.user ? (
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            <CheckCircle2 className="h-4 w-4" />
            Request Event Booking
          </Button>
        ) : (
          <Link href={`/login?redirect=/packages/${pkg._id}`} className="block">
            <Button type="button" className="w-full" size="lg">
              Sign in to Book This Package
            </Button>
          </Link>
        )}
      </form>
    </Card>
  );
}
