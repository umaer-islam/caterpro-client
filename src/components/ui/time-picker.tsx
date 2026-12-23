"use client";

import { Clock } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const PRESETS = [
  { label: "9:00 AM", value: "09:00" },
  { label: "11:00 AM", value: "11:00" },
  { label: "12:30 PM", value: "12:30" },
  { label: "1:00 PM", value: "13:00" },
  { label: "4:00 PM", value: "16:00" },
  { label: "6:30 PM", value: "18:30" },
  { label: "7:00 PM", value: "19:00" },
  { label: "8:00 PM", value: "20:00" },
];

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ["00", "15", "30", "45"];

function parse24h(val: string): { hour12: number; minute: string; period: "AM" | "PM" } {
  const [hStr = "19", mStr = "00"] = val.split(":");
  const h24 = Number(hStr);
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minute = MINUTES.includes(mStr) ? mStr : "00";
  return { hour12, minute, period };
}

function to24h(hour12: number, minute: string, period: "AM" | "PM"): string {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${minute}`;
}

function formatDisplay(val: string): string {
  if (!val || !val.includes(":")) return "Select time";
  const [hStr = "0", mStr = "00"] = val.split(":");
  const h24 = Number(hStr);
  if (!Number.isFinite(h24)) return val;
  const period = h24 >= 12 ? "PM" : "AM";
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${hour12}:${mStr.padStart(2, "0")} ${period}`;
}

export function TimePicker({
  value,
  onChange,
  disabled = false,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const { hour12, minute, period } = parse24h(value || "19:00");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 text-left text-sm font-medium text-stone-900 shadow-xs transition",
            "hover:border-amber-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20",
            "disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
            className
          )}
        >
          <Clock className="h-4 w-4 shrink-0 text-amber-700" />
          <span className="truncate">{formatDisplay(value)}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-4 space-y-4">
        {/* Quick Catering Event Slots */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
            Popular Event Times
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {PRESETS.map((preset) => {
              const active = value === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    onChange(preset.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "rounded-lg border px-1.5 py-1.5 text-[11px] font-semibold transition cursor-pointer",
                    active
                      ? "border-amber-700 bg-amber-700 text-white shadow-xs"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300 hover:bg-amber-50"
                  )}
                >
                  {preset.label.replace(":00 ", " ")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine-tuned Hour / Minute / AM-PM Controls */}
        <div className="border-t border-stone-100 pt-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
              Custom Time
            </span>
            <div className="flex rounded-lg border border-stone-200 bg-stone-50 p-0.5">
              {(["AM", "PM"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange(to24h(hour12, minute, p))}
                  className={cn(
                    "rounded-md px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer",
                    period === p
                      ? "bg-amber-700 text-white shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {HOURS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onChange(to24h(h, minute, period))}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer",
                  hour12 === h
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100/80 text-stone-700 hover:bg-amber-100"
                )}
              >
                {h}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange(to24h(hour12, m, period))}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer",
                  minute === m
                    ? "bg-amber-700 text-white"
                    : "border border-stone-200 bg-white text-stone-700 hover:border-amber-300"
                )}
              >
                :{m}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
