import { X } from "lucide-react";
import type { ReactNode } from "react";

interface DialogProps {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  descricao?: string;
  children: ReactNode;
}

export function Dialog({ aberto, aoFechar, titulo, descricao, children }: DialogProps) {
  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={aoFechar}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">{titulo}</h2>
            {descricao && (
              <p className="text-sm text-stone-500 dark:text-slate-400 mt-0.5">{descricao}</p>
            )}
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
