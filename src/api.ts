import type { Chamado, Situacao } from './chamados'

async function chamar<T>(url: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json' },
  })
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => ({}))
    throw new Error(corpo.erro ?? `Erro ${resposta.status}`)
  }
  return resposta.json()
}

export const listarChamados = () => chamar<Chamado[]>('/api/chamados')

export const enviarChamado = (c: Chamado) =>
  chamar<Chamado>('/api/chamados', {
    method: 'POST',
    body: JSON.stringify({
      ambiente: c.ambiente.nome,
      titulo: c.titulo,
      descricao: c.descricao,
      prioridade: c.prioridade,
    }),
  })

export const enviarSituacao = (id: string, situacao: Situacao) =>
  chamar<Chamado>(`/api/chamados/${id}/situacao`, {
    method: 'PATCH',
    body: JSON.stringify({ situacao }),
  })