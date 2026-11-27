import assert from 'node:assert/strict'
import test from 'node:test'
import { contarPendencias, criarChamado, mudarSituacao } from '../src/chamados.ts'

test('exige início do atendimento antes da conclusão e atualiza as pendências', () => {
  const aberto = criarChamado('1', 'Sala 12', 'Lâmpada queimada', 'Trocar lâmpada', 'alta')
  assert.equal(aberto.situacao, 'aberto')
  assert.equal(contarPendencias([aberto]), 1)

  const tentativa = mudarSituacao(aberto, 'concluido')
  assert.equal(tentativa.situacao, 'aberto')
  assert.equal(contarPendencias([tentativa]), 1)

  const emAtendimento = mudarSituacao(tentativa, 'em atendimento')
  assert.equal(emAtendimento.situacao, 'em atendimento')
  assert.equal(contarPendencias([emAtendimento]), 1)

  const concluido = mudarSituacao(emAtendimento, 'concluido')
  assert.equal(concluido.situacao, 'concluido')
  assert.equal(contarPendencias([concluido]), 0)
  assert.equal(mudarSituacao(concluido, 'aberto'), concluido)
})

test('rejeita prioridade e situação fora dos valores previstos', () => {
  assert.equal(criarChamado('1', 'Sala 12', 'Lâmpada', 'Trocar', 'urgente'), null)
  const chamado = criarChamado('1', 'Sala 12', 'Lâmpada', 'Trocar', 'media')
  assert.equal(mudarSituacao(chamado, 'cancelado'), chamado)
})
