"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1", className)}
      classNames={{
        months: "flex flex-col sm:flex-row gap-4",
        month: "flex flex-col gap-3",
        month_caption: "flex justify-center pt-1 relative items-center h-8",
        caption_label: "text-sm font-serif font-bold text-stone-900",
        nav: "flex items-center gap-1 absolute inset-x-1 top-1 justify-between pointer-events-none",
        button_previous:
          "pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 cursor-pointer",
        button_next:
          "pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 cursor-pointer",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday:
          "w-9 rounded-md text-[11px] font-bold uppercase text-stone-400 text-center",
        week: "flex w-full mt-1",
        day: "h-9 w-9 p-0 text-center text-sm relative",
        day_button:
          "inline-flex h-9 w-9 items-center justify-center rounded-xl font-medium text-stone-800 transition hover:bg-amber-50 hover:text-amber-900 cursor-pointer disabled:pointer-events-none disabled:opacity-35",
        selected:
          "[&>button]:bg-amber-700 [&>button]:text-white [&>button]:hover:bg-amber-800 [&>button]:hover:text-white [&>button]:font-bold [&>button]:shadow-xs",
        today:
          "[&>button]:ring-1 [&>button]:ring-amber-400 [&>button]:bg-amber-50/70 [&>button]:font-bold [&>button]:text-amber-900",
        outside: "[&>button]:text-stone-300",
        disabled: "[&>button]:text-stone-300 [&>button]:cursor-not-allowed",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
