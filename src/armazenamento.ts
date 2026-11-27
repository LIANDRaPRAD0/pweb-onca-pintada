import { prioridadeValida, situacaoValida } from './chamados'
import type { Chamado } from './chamados'

const chave = 'chamados-manutencao-v1'

function chamadoValido(valor: unknown): valor is Chamado {
  if (!valor || typeof valor !== 'object') return false

  const chamado = valor as Partial<Chamado>
  return typeof chamado.id === 'string'
    && typeof chamado.ambiente?.nome === 'string'
    && typeof chamado.titulo === 'string'
    && typeof chamado.descricao === 'string'
    && prioridadeValida(chamado.prioridade)
    && situacaoValida(chamado.situacao)
}

export function carregarChamados(): Chamado[] {
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(chave) ?? '[]')
    return Array.isArray(dados) ? dados.filter(chamadoValido) : []
  } catch {
    return []
  }
}

export function salvarChamados(chamados: Chamado[]): void {
  localStorage.setItem(chave, JSON.stringify(chamados))
}
