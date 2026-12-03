import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  contarPendencias, criarChamado, mudarSituacao, prioridades,
  situacoes, situacaoValida,
} from './chamados'
import type { Chamado, Prioridade, Situacao } from './chamados'
import { listarChamados, enviarChamado, enviarSituacao } from './api'
import './estilos.css'

const nomesPrioridades: Record<Prioridade, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
}

const nomesSituacoes: Record<Situacao, string> = {
  aberto: 'Aberto',
  'em atendimento': 'Em atendimento',
  concluido: 'Concluído',
}

function App() {
  const [chamados, setChamados] = useState<Chamado[]>([])
const [filtro, setFiltro] = useState<Situacao | 'todos'>('todos')
const [mensagem, setMensagem] = useState('')
const [erroDeRede, setErroDeRede] = useState(false)

useEffect(() => {
  listarChamados()
    .then(dados => { setChamados(dados); setErroDeRede(false) })
    .catch(() => setErroDeRede(true))
}, [])

  const pendencias = contarPendencias(chamados)
  const visiveis = chamados.filter(chamado => filtro === 'todos' || chamado.situacao === filtro)

  async function cadastrar(evento: FormEvent<HTMLFormElement>) {
  evento.preventDefault()
  const formulario = evento.currentTarget
  const dados = new FormData(formulario)
  const chamado = criarChamado(
    crypto.randomUUID(),
    String(dados.get('ambiente') ?? ''),
    String(dados.get('titulo') ?? ''),
    String(dados.get('descricao') ?? ''),
    dados.get('prioridade'),
  )
  if (!chamado) {
    setMensagem('Preencha todos os campos e selecione uma prioridade válida.')
    return
  }
  try {
    const salvo = await enviarChamado(chamado)
    setChamados(atuais => [salvo, ...atuais])
    setFiltro('todos')
    setMensagem('Chamado cadastrado.')
    formulario.reset()
  } catch (e) {
    setMensagem(e instanceof Error ? e.message : 'Não foi possível cadastrar.')
  }
}

  async function atualizarChamado(chamado: Chamado, destino: Situacao) {
  if (mudarSituacao(chamado, destino) === chamado) {
    setMensagem('Inicie o atendimento antes de concluir o chamado.')
    return
  }
  try {
    const atualizado = await enviarSituacao(chamado.id, destino)
    setChamados(atuais => atuais.map(i => (i.id === atualizado.id ? atualizado : i)))
    setMensagem(destino === 'concluido' ? 'Chamado concluído.' : 'Atendimento iniciado.')
  } catch (e) {
    setMensagem(e instanceof Error ? e.message : 'Não foi possível atualizar.')
  }
}

  return (
    <main>
      <header>
        <div>
          <p className="campus">Manutenção do campus</p>
          <h1>Chamados de manutenção</h1>
        </div>
        <p className="contador" aria-live="polite">
          <strong>{pendencias}</strong> {pendencias === 1 ? 'pendência' : 'pendências'}
        </p>
      </header>

      <div className="painel">
        <section>
          <h2>Novo chamado</h2>
          <form onSubmit={cadastrar}>
            <label>Ambiente<input name="ambiente" placeholder="Ex.: Sala 12" required /></label>
            <label>Título<input name="titulo" placeholder="Ex.: Lâmpada queimada" required /></label>
            <label>Descrição<textarea name="descricao" rows={4} required /></label>
            <label>
              Prioridade
              <select name="prioridade" defaultValue="baixa">
                {prioridades.map(prioridade => (
                  <option key={prioridade} value={prioridade}>{nomesPrioridades[prioridade]}</option>
                ))}
              </select>
            </label>
            <button type="submit">Cadastrar chamado</button>
          </form>
        </section>

        <section>
          <h2>Chamados cadastrados</h2>
          <label className="filtro">
            Filtrar por situação
            <select value={filtro} onChange={evento => {
              const valor = evento.target.value
              if (valor === 'todos' || situacaoValida(valor)) setFiltro(valor)
            }}>
              <option value="todos">Todas as situações</option>
              {situacoes.map(situacao => (
                <option key={situacao} value={situacao}>{nomesSituacoes[situacao]}</option>
              ))}
            </select>
          </label>

          <p role="status" className="mensagem">{mensagem}</p>

          {visiveis.length === 0 && <p className="vazio">Nenhum chamado para exibir.</p>}

          <ul className="chamados">
            {visiveis.map(chamado => (
              <li key={chamado.id}>
                <p className="ambiente">{chamado.ambiente.nome}</p>
                <h3>{chamado.titulo}</h3>
                <p className="descricao">{chamado.descricao}</p>
                <div className="etiquetas">
                  <span className={chamado.prioridade}>Prioridade {nomesPrioridades[chamado.prioridade]}</span>
                  <span>{nomesSituacoes[chamado.situacao]}</span>
                </div>
                {chamado.situacao !== 'concluido' && (
                  <div className="acoes">
                    {chamado.situacao === 'aberto' && (
                      <button type="button" onClick={() => atualizarChamado(chamado, 'em atendimento')}>
                        Iniciar atendimento
                      </button>
                    )}
                    <button type="button" className="secundario" onClick={() => atualizarChamado(chamado, 'concluido')}>
                      Concluir
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {erroDeRede && <p role="alert">Não foi possível falar com o servidor.</p>}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
