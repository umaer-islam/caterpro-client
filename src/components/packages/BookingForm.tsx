"use client";

import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import SlideCommit from "@/components/react-bits/SlideCommit";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { DatePicker } from "../ui/date-picker";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { StyledSelect } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { TimePicker } from "../ui/time-picker";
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
  const [slideErrorLabel, setSlideErrorLabel] = useState("Booking failed");
  const createdBookingIdRef = useRef<string | null>(null);

  const validGuests = Math.max(
    pkg.minGuests,
    Math.min(pkg.maxGuests, Number(guestCount) || pkg.minGuests)
  );
  const estimatedTotal = pkg.pricePerPerson * validGuests;
  const capacityPct =
    pkg.maxGuests > pkg.minGuests
      ? Math.round(
          ((validGuests - pkg.minGuests) / (pkg.maxGuests - pkg.minGuests)) * 100
        )
      : 100;

  const submitBooking = async () => {
    if (!session?.user) {
      router.push(`/login?redirect=/packages/${pkg.slug || pkg._id}`);
      throw new Error("Please sign in first");
    }
    if (!eventDate) {
      setSlideErrorLabel("Select event date");
      showToast("Please select an event date.", "error");
      throw new Error("Event date is required");
    }
    if (venueAddress.trim().length < 5) {
      setSlideErrorLabel("Enter venue address");
      showToast("Please enter a valid venue address (min 5 characters).", "error");
      throw new Error("Venue address is required");
    }
    const guests = Number(guestCount);
    if (!Number.isFinite(guests) || guests < pkg.minGuests || guests > pkg.maxGuests) {
      setSlideErrorLabel(`Guests: ${pkg.minGuests}–${pkg.maxGuests}`);
      showToast(
        `Guest count must be between ${pkg.minGuests} and ${pkg.maxGuests}.`,
        "error"
      );
      throw new Error("Invalid guest count");
    }

    setSubmitting(true);
    try {
      const created = await api.bookings.create({
        packageId: pkg._id,
        eventDate,
        eventTime,
        eventType,
        venueAddress: venueAddress.trim(),
        guestCount: Math.floor(guests),
        specialNotes: specialNotes.trim() || undefined,
      });
      createdBookingIdRef.current = created._id;
      showToast(
        `Booking ${created.bookingCode} submitted! Awaiting manager confirmation.`,
        "success"
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit booking request";
      setSlideErrorLabel("Booking failed");
      showToast(msg, "error");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitBooking().catch(() => {});
  };

  return (
    <Card
      id="booking-section"
      className="min-w-0 scroll-mt-24 overflow-hidden border-stone-200 p-0 shadow-[0_20px_50px_-24px_rgba(28,25,23,0.18)] lg:sticky lg:top-24 dark:border-[#2a241f] dark:bg-[#171411]"
    >
      {/* Top Fixed Price Header */}
      <div className="border-b border-stone-200/80 bg-gradient-to-br from-amber-50/80 via-white to-stone-50 p-4 sm:p-6 dark:border-[#2a241f] dark:from-[#211811] dark:via-[#171411] dark:to-[#171411]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400">
            Fixed Rate
          </span>
          <Badge tone="emerald">0% Advance</Badge>
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-extrabold tracking-tight text-stone-900 tabular-nums sm:text-3xl dark:text-[#f5f0e8]">
            {formatBDT(pkg.pricePerPerson)}
          </span>
          <span className="text-sm font-medium text-stone-500 dark:text-stone-400">
            / person
          </span>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
              <Users className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
              <span className="truncate">
                Capacity: {pkg.minGuests}–{pkg.maxGuests}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-stone-800 tabular-nums dark:text-stone-200">
              {validGuests} selected
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80 dark:bg-[#2a241f]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 transition-all duration-200"
              style={{ width: `${Math.max(8, Math.min(100, capacityPct))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="booking-date">Event Date</Label>
            <DatePicker
              value={eventDate}
              onChange={setEventDate}
              minDate={new Date()}
              placeholder="Pick date"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="booking-time">Event Time</Label>
            <TimePicker value={eventTime} onChange={setEventTime} />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="booking-guests">Guest Count</Label>
            <span className="font-mono text-[11px] font-medium text-stone-500 tabular-nums dark:text-stone-400">
              {pkg.minGuests}–{pkg.maxGuests}
            </span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <input
              type="range"
              min={pkg.minGuests}
              max={Math.max(pkg.maxGuests, pkg.minGuests)}
              step={5}
              value={validGuests}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              aria-label="Guest count slider"
              className="h-2 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-stone-200 accent-amber-700 dark:bg-[#2a241f]"
            />
            <Input
              id="booking-guests"
              type="number"
              required
              min={pkg.minGuests}
              max={pkg.maxGuests}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="w-20 shrink-0 text-center font-bold tabular-nums sm:w-24"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-event-type">Event Type</Label>
          <StyledSelect
            id="booking-event-type"
            value={eventType}
            onValueChange={setEventType}
            placeholder="Select event type"
            options={pkg.eventTypes.map((type) => ({
              value: type,
              label: type.charAt(0).toUpperCase() + type.slice(1),
            }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-venue">Venue Address</Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              id="booking-venue"
              type="text"
              required
              minLength={5}
              placeholder="Convention hall or street address"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-notes">Special Notes (Optional)</Label>
          <Textarea
            id="booking-notes"
            rows={2}
            placeholder="Allergies, serving time notes, or setup access"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
          />
        </div>

        {/* Dynamic Summary Box */}
        <div className="rounded-2xl border border-stone-200/80 bg-[#faf8f5] p-3.5 sm:p-4 dark:border-[#2a241f] dark:bg-[#12100e]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                {formatBDT(pkg.pricePerPerson)} × {validGuests} guests
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-stone-400">
                Server-Verified Total
              </p>
            </div>
            <motion.span
              key={estimatedTotal}
              initial={{ opacity: 0.45, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="text-xl font-extrabold text-stone-900 tabular-nums sm:text-2xl dark:text-[#f5f0e8]"
            >
              {formatBDT(estimatedTotal)}
            </motion.span>
          </div>
          <p className="mt-2.5 flex items-start gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              No payment today. Full SSLCommerz checkout unlocks strictly after
              event completion.
            </span>
          </p>
        </div>

        {session?.user ? (
          <div className="space-y-1.5 pt-1">
            <SlideCommit
              fullWidth
              height={54}
              radius={27}
              label="Slide to request booking"
              doneLabel="Booking requested"
              errorLabel={slideErrorLabel}
              trackColor="#1c1917"
              handleColor="#d97706"
              successColor="#16a34a"
              dangerColor="#e5484d"
              disabled={submitting}
              onConfirm={submitBooking}
              onDone={() => {
                const targetId = createdBookingIdRef.current;
                if (targetId) {
                  window.setTimeout(() => {
                    router.push(`/dashboard/bookings/${targetId}`);
                  }, 650);
                }
              }}
            />
            <p className="text-center text-[11px] text-stone-400 dark:text-stone-500">
              Drag the handle across or press → on keyboard to confirm
            </p>
          </div>
        ) : (
          <Link href={`/login?redirect=/packages/${pkg.slug || pkg._id}`} className="block">
            <Button type="button" className="w-full" size="lg">
              Sign in to Book This Package
            </Button>
          </Link>
        )}

        <Link
          href="/assistant"
          className="flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-amber-800 hover:underline"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Compare options with CaterPro AI →
        </Link>
      </form>
    </Card>
  );
}
