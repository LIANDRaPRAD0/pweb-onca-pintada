import {
  prioridades,
  situacoes,
  type Prioridade,
  type Situacao,
} from "@chamados/tipos";

const transicoesPermitidas: Record<Situacao, Situacao[]> = {
  aberto: ["em atendimento"],
  "em atendimento": ["concluido"],
  concluido: [],
};

export function validarPrioridade(valor: string): valor is Prioridade {
  return (prioridades as readonly string[]).includes(valor);
}

export function validarSituacao(valor: string): valor is Situacao {
  return (situacoes as readonly string[]).includes(valor);
}

export function podeMudarSituacao(atual: Situacao, destino: Situacao): boolean {
  if (atual === destino) return true;
  return transicoesPermitidas[atual].includes(destino);
}

export function proximaSituacao(atual: Situacao): Situacao | null {
  const proximas = transicoesPermitidas[atual];
  return proximas.length > 0 ? proximas[0] : null;
}

export function validarCamposChamado(dados: {
  titulo?: string;
  descricao?: string;
  prioridade?: string;
  ambiente_id?: number;
}): string | null {
  if (!dados.titulo || dados.titulo.trim().length < 3) {
    return "O título do chamado deve ter pelo menos 3 caracteres.";
  }
  if (!dados.descricao || dados.descricao.trim().length < 5) {
    return "A descrição do chamado deve ter pelo menos 5 caracteres.";
  }
  if (!dados.prioridade || !validarPrioridade(dados.prioridade)) {
    return "Prioridade inválida. Use: baixa, media ou alta.";
  }
  if (!dados.ambiente_id || !Number.isInteger(dados.ambiente_id) || dados.ambiente_id <= 0) {
    return "Selecione um ambiente válido.";
  }
  return null;
}

export function contarPendencias(chamados: Array<{ situacao: Situacao }>): number {
  return chamados.filter((c) => c.situacao !== "concluido").length;
}
