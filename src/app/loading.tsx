import { ChefHat } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#faf8f5] px-4 py-20">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 shadow-xs">
        <ChefHat className="h-7 w-7 animate-pulse" />
      </div>
      <div className="mt-5 h-1.5 w-36 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-amber-700" />
      </div>
      <p className="mt-3 text-sm font-medium text-stone-500">
        Preparing CaterPro...
      </p>
    </div>
  );
}
