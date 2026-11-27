export const prioridades = ['baixa', 'media', 'alta'] as const
export const situacoes = ['aberto', 'em atendimento', 'concluido'] as const

export type Prioridade = typeof prioridades[number]
export type Situacao = typeof situacoes[number]

export interface Ambiente {
  nome: string
}

export interface Chamado {
  id: string
  ambiente: Ambiente
  titulo: string
  descricao: string
  prioridade: Prioridade
  situacao: Situacao
}

export function prioridadeValida(valor: unknown): valor is Prioridade {
  return prioridades.some(prioridade => prioridade === valor)
}

export function situacaoValida(valor: unknown): valor is Situacao {
  return situacoes.some(situacao => situacao === valor)
}

export function criarChamado(
  id: string, ambiente: string, titulo: string, descricao: string, prioridade: unknown,
): Chamado | null {
  if (!ambiente.trim() || !titulo.trim() || !descricao.trim() || !prioridadeValida(prioridade)) {
    return null
  }

  return {
    id,
    ambiente: { nome: ambiente.trim() },
    titulo: titulo.trim(),
    descricao: descricao.trim(),
    prioridade,
    situacao: 'aberto',
  }
}

export function mudarSituacao(chamado: Chamado, destino: Situacao): Chamado {
  const podeIniciar = chamado.situacao === 'aberto' && destino === 'em atendimento'
  const podeConcluir = chamado.situacao === 'em atendimento' && destino === 'concluido'

  if (podeIniciar || podeConcluir) {
    return { ...chamado, situacao: destino }
  }

  return chamado
}

export function contarPendencias(chamados: Chamado[]): number {
  return chamados.filter(chamado => chamado.situacao !== 'concluido').length
}
