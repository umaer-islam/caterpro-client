"use client";

import { format, isValid, parseISO } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  minDate,
  maxDate,
  clearable = false,
  disabled = false,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const parsed = value ? parseISO(value) : undefined;
  const selected = parsed && isValid(parsed) ? parsed : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-stone-300 bg-white px-3.5 text-left text-sm shadow-xs transition",
            "hover:border-amber-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20",
            "disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
            selected ? "text-stone-900 font-medium" : "text-stone-400",
            className
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <CalendarIcon className="h-4 w-4 shrink-0 text-amber-700" />
            <span className="truncate">
              {selected ? format(selected, "PPP") : placeholder}
            </span>
          </span>
          {clearable && selected && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("");
                }
              }}
              className="rounded-md p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? minDate ?? new Date()}
          disabled={(date) => {
            if (minDate) {
              const start = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
              if (date < start) return true;
            }
            if (maxDate) {
              const end = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate());
              if (date > end) return true;
            }
            return false;
          }}
          onSelect={(date) => {
            if (date) {
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
