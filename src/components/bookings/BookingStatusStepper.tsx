import { Check } from "lucide-react";
import type { BookingStatus } from "@/lib/types";

const STAGES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

export function BookingStatusStepper({ status }: { status: BookingStatus }) {
  if (status === "Rejected" || status === "Cancelled") {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
        Booking {status} — Lifecycle halted.
      </div>
    );
  }

  const currentIdx = STAGES.indexOf(status);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {STAGES.map((stage, idx) => {
        const done = idx < currentIdx || status === "Completed";
        const active = idx === currentIdx && status !== "Completed";
        return (
          <div key={stage} className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                done
                  ? "bg-emerald-100 text-emerald-800"
                  : active
                    ? "bg-amber-700 text-white"
                    : "bg-stone-100 text-stone-500"
              }`}
            >
              {done && <Check className="h-3 w-3" />}
              {stage}
            </div>
            {idx < STAGES.length - 1 && (
              <span className="text-xs text-stone-300">→</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
