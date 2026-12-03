import type {
  Ambiente,
  ChamadoDetalhado,
  NovoAmbiente,
  NovoChamado,
  NovoTecnico,
  Tecnico,
} from "@chamados/tipos";
import { toast } from "sonner";

async function requisicao<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch("/api" + caminho, {
    headers: {
      "Content-Type": "application/json",
      ...opcoes?.headers,
    },
    ...opcoes,
  });

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const mensagem =
      dados && typeof dados === "object" && "erro" in dados
        ? String(dados.erro)
        : `Erro ${resposta.status} ao comunicar com a API.`;
    toast.error(mensagem);
    throw new Error(mensagem);
  }

  return dados as T;
}

export const api = {
  chamados: {
    listar: (filtros?: {
      situacao?: string;
      prioridade?: string;
      ambiente_id?: string;
      busca?: string;
    }) => {
      const params = new URLSearchParams();
      if (filtros?.situacao && filtros.situacao !== "todos") {
        params.set("situacao", filtros.situacao);
      }
      if (filtros?.prioridade && filtros.prioridade !== "todas") {
        params.set("prioridade", filtros.prioridade);
      }
      if (filtros?.ambiente_id) {
        params.set("ambiente_id", filtros.ambiente_id);
      }
      if (filtros?.busca?.trim()) {
        params.set("busca", filtros.busca.trim());
      }
      const qs = params.toString();
      return requisicao<ChamadoDetalhado[]>(`/chamados${qs ? `?${qs}` : ""}`);
    },
    salvar: (dados: NovoChamado, id?: number) =>
      requisicao<ChamadoDetalhado>(id ? `/chamados/${id}` : "/chamados", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados),
      }),
    avancar: (id: number) =>
      requisicao<ChamadoDetalhado>(`/chamados/${id}/avancar`, {
        method: "PATCH",
      }),
    excluir: (id: number) =>
      requisicao<{ mensagem: string }>(`/chamados/${id}`, {
        method: "DELETE",
      }),
  },

  ambientes: {
    listar: () => requisicao<Ambiente[]>("/ambientes"),
    salvar: (dados: NovoAmbiente, id?: number) =>
      requisicao<Ambiente>(id ? `/ambientes/${id}` : "/ambientes", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados),
      }),
    excluir: (id: number) =>
      requisicao<{ mensagem: string }>(`/ambientes/${id}`, {
        method: "DELETE",
      }),
  },

  tecnicos: {
    listar: () => requisicao<Tecnico[]>("/tecnicos"),
    salvar: (dados: NovoTecnico, id?: number) =>
      requisicao<Tecnico>(id ? `/tecnicos/${id}` : "/tecnicos", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados),
      }),
    excluir: (id: number) =>
      requisicao<{ mensagem: string }>(`/tecnicos/${id}`, {
        method: "DELETE",
      }),
  },
};
