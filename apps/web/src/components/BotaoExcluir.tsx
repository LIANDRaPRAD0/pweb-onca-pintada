import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

interface BotaoExcluirProps {
  tituloItem: string;
  aoConfirmar: () => Promise<void> | void;
}

export function BotaoExcluir({ tituloItem, aoConfirmar }: BotaoExcluirProps) {
  const [aberto, setAberto] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmar() {
    setExcluindo(true);
    try {
      await aoConfirmar();
      setAberto(false);
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setAberto(true)}
        aria-label={`Excluir ${tituloItem}`}
        className="text-slate-500 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <Dialog
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        titulo="Confirmar exclusão"
        descricao={`Tem certeza que deseja excluir "${tituloItem}"? Esta ação não pode ser desfeita.`}
      >
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setAberto(false)} disabled={excluindo}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={confirmar} disabled={excluindo}>
            {excluindo ? "Excluindo..." : "Excluir"}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
