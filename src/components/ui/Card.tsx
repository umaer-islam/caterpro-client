import clsx from "clsx";
import type { ReactNode } from "react";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-stone-200/90 bg-white shadow-xs",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 px-6 py-4">
      <div>
        <h3 className="text-base font-bold text-stone-900">{title}</h3>
        {description && (
          <p className="mt-0.5 text-sm text-stone-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
