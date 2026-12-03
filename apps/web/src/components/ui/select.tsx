import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "flex h-9 w-full rounded-lg border border-stone-300 bg-white px-3 py-1 text-sm text-stone-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
        className
      )}
      {...props}
    />
  );
}
