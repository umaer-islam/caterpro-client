"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/types";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  itemLabel?: string;
  className?: string;
  disabled?: boolean;
  /** Keep the "Showing X–Y of Z" summary visible even when there is only 1 page. */
  showSinglePageSummary?: boolean;
}

type PageToken = number | "ellipsis-start" | "ellipsis-end";

function buildPageTokens(current: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, current - 1);
  const windowEnd = Math.min(totalPages - 1, current + 1);

  if (windowStart > 2) {
    tokens.push("ellipsis-start");
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }
  if (windowEnd < totalPages - 1) {
    tokens.push("ellipsis-end");
  }
  tokens.push(totalPages);
  return tokens;
}

export function Pagination({
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50],
  itemLabel = "items",
  className,
  disabled = false,
  showSinglePageSummary = true,
}: PaginationProps) {
  const { total, page, limit, totalPages } = pagination;

  const tokens = useMemo(
    () => buildPageTokens(page, Math.max(1, totalPages)),
    [page, totalPages]
  );

  if (total <= 0) return null;
  if (totalPages <= 1 && !showSinglePageSummary && !onLimitChange) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white/80 px-4 py-3 text-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#2e2721] dark:bg-[#171411]/90",
        className
      )}
    >
      {/* Summary & optional page size */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <p className="text-xs text-stone-500 tabular-nums dark:text-stone-400">
          Showing{" "}
          <span className="font-semibold text-stone-800 dark:text-stone-100">
            {start}–{end}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-stone-800 dark:text-stone-100">
            {total}
          </span>{" "}
          {itemLabel}
        </p>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
            <span>Rows:</span>
            <select
              value={limit}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Items per page"
              className="h-8 rounded-lg border border-stone-200 bg-white px-2 text-xs font-semibold text-stone-700 transition hover:border-amber-400 focus:border-amber-600 focus:outline-none disabled:opacity-50 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-200 cursor-pointer"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-1.5 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || !hasPrev}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="h-8 px-2.5 text-xs sm:px-3"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </Button>

          {/* Compact mobile indicator */}
          <span className="px-2 text-xs font-semibold text-stone-600 tabular-nums sm:hidden dark:text-stone-300">
            Page {page} / {totalPages}
          </span>

          {/* Numbered buttons on sm+ */}
          <div className="hidden items-center gap-1 sm:flex">
            {tokens.map((token) =>
              typeof token === "number" ? (
                <button
                  key={token}
                  type="button"
                  disabled={disabled}
                  onClick={() => onPageChange(token)}
                  aria-label={`Page ${token}`}
                  aria-current={token === page ? "page" : undefined}
                  className={cn(
                    "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                    token === page
                      ? "bg-amber-700 text-white shadow-xs dark:bg-amber-600"
                      : "border border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:text-amber-800 dark:border-[#342c24] dark:bg-[#1c1917] dark:text-stone-300 dark:hover:border-amber-500/60 dark:hover:text-amber-300"
                  )}
                >
                  {token}
                </button>
              ) : (
                <span
                  key={token}
                  aria-hidden="true"
                  className="flex h-8 w-6 items-center justify-center text-xs text-stone-400 dark:text-stone-500"
                >
                  …
                </span>
              )
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || !hasNext}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="h-8 px-2.5 text-xs sm:px-3"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </nav>
  );
}
