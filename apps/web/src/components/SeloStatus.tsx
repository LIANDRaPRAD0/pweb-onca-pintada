import type { Prioridade, Situacao } from "@chamados/tipos";
import { Badge } from "@/components/ui/badge";

const mapaSituacao: Record<
  Situacao,
  { texto: string; variant: "warning" | "default" | "success" }
> = {
  aberto: { texto: "Aberto", variant: "warning" },
  "em atendimento": { texto: "Em atendimento", variant: "default" },
  concluido: { texto: "Concluído", variant: "success" },
};

const mapaPrioridade: Record<
  Prioridade,
  { texto: string; variant: "secondary" | "warning" | "danger" }
> = {
  baixa: { texto: "Baixa", variant: "secondary" },
  media: { texto: "Média", variant: "warning" },
  alta: { texto: "Alta", variant: "danger" },
};

export function SeloSituacao({ situacao }: { situacao: Situacao }) {
  const info = mapaSituacao[situacao];
  return <Badge variant={info.variant}>{info.texto}</Badge>;
}

export function SeloPrioridade({ prioridade }: { prioridade: Prioridade }) {
  const info = mapaPrioridade[prioridade];
  return <Badge variant={info.variant}>{info.texto}</Badge>;
}
