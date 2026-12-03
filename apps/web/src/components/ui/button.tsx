import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variante = "default" | "outline" | "destructive" | "ghost" | "secondary";
type Tamanho = "default" | "sm" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variante;
  size?: Tamanho;
}

const variantes: Record<Variante, string> = {
  default: "bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs",
  secondary:
    "bg-amber-100 text-amber-950 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:hover:bg-amber-900/60",
  outline:
    "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
  destructive: "bg-rose-600 text-white hover:bg-rose-700",
  ghost: "text-stone-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-700",
};

const tamanhos: Record<Tamanho, string> = {
  default: "h-9 px-4 py-2 text-sm",
  sm: "h-8 px-3 text-xs",
  icon: "h-8 w-8 p-0",
};

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
        variantes[variant],
        tamanhos[size],
        className
      )}
      {...props}
    />
  );
}
