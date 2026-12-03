import type { ReactNode } from "react";

interface CabecalhoPaginaProps {
  titulo: string;
  descricao: string;
  acao?: ReactNode;
}

export function CabecalhoPagina({ titulo, descricao, acao }: CabecalhoPaginaProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {titulo}
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{descricao}</p>
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </div>
  );
}
