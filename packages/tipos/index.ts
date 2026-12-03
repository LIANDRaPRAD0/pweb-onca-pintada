export const prioridades = ["baixa", "media", "alta"] as const;
export type Prioridade = (typeof prioridades)[number];

export const situacoes = ["aberto", "em atendimento", "concluido"] as const;
export type Situacao = (typeof situacoes)[number];

export interface Ambiente {
  id: number;
  nome: string;
  bloco: string;
  descricao: string | null;
  criado_em: string;
}

export interface NovoAmbiente {
  nome: string;
  bloco: string;
  descricao?: string | null;
}

export interface Tecnico {
  id: number;
  nome: string;
  especialidade: string;
  email: string;
  telefone: string | null;
  criado_em: string;
}

export interface NovoTecnico {
  nome: string;
  especialidade: string;
  email: string;
  telefone?: string | null;
}

export interface Chamado {
  id: number;
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  situacao: Situacao;
  ambiente_id: number;
  tecnico_id: number | null;
  criado_em: string;
  atualizado_em: string;
}

export interface ChamadoDetalhado extends Chamado {
  ambiente_nome: string;
  ambiente_bloco: string;
  tecnico_nome: string | null;
}

export interface NovoChamado {
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  ambiente_id: number;
  tecnico_id?: number | null;
  situacao?: Situacao;
}
