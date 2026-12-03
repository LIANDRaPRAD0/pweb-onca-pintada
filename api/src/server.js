import express from 'express'
import pg from 'pg'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const app = express()
app.use(express.json({ limit: '10kb' }))

const PRIORIDADES = ['baixa', 'media', 'alta']
const SITUACOES = ['aberto', 'em atendimento', 'concluido']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const BASE = `
  SELECT c.id, a.nome AS ambiente_nome, c.titulo, c.descricao, c.prioridade, c.situacao
  FROM chamados c JOIN ambientes a ON a.id = c.ambiente_id`

// Mesmo formato do tipo Chamado do front-end
const paraChamado = r => ({
  id: r.id,
  ambiente: { nome: r.ambiente_nome },
  titulo: r.titulo,
  descricao: r.descricao,
  prioridade: r.prioridade,
  situacao: r.situacao,
})

const texto = v => (typeof v === 'string' ? v.trim() : '')

app.get('/api/saude', async (_req, res) => {
  await pool.query('SELECT 1')
  res.json({ ok: true })
})

app.get('/api/chamados', async (req, res) => {
  const { situacao } = req.query
  if (situacao !== undefined && !SITUACOES.includes(situacao)) {
    return res.status(400).json({ erro: 'Situação inválida.' })
  }
  const { rows } = await pool.query(
    `${BASE} WHERE ($1::text IS NULL OR c.situacao = $1) ORDER BY c.criado_em DESC`,
    [situacao ?? null],
  )
  res.json(rows.map(paraChamado))
})

app.post('/api/chamados', async (req, res) => {
  const { prioridade } = req.body ?? {}
  const ambiente = texto(req.body?.ambiente)
  const titulo = texto(req.body?.titulo)
  const descricao = texto(req.body?.descricao)

  if (!ambiente || !titulo || !descricao || !PRIORIDADES.includes(prioridade)) {
    return res.status(400).json({ erro: 'Dados inválidos.' })
  }

  const { rows: [novo] } = await pool.query(
    `WITH amb AS (
       INSERT INTO ambientes (nome) VALUES ($1)
       ON CONFLICT (lower(nome)) DO UPDATE SET nome = ambientes.nome
       RETURNING id
     )
     INSERT INTO chamados (ambiente_id, titulo, descricao, prioridade)
     SELECT id, $2, $3, $4 FROM amb
     RETURNING id`,
    [ambiente, titulo, descricao, prioridade],
  )
  const { rows: [chamado] } = await pool.query(`${BASE} WHERE c.id = $1`, [novo.id])
  res.status(201).json(paraChamado(chamado))
})

app.patch('/api/chamados/:id/situacao', async (req, res) => {
  const { id } = req.params
  const { situacao } = req.body ?? {}
  if (!UUID.test(id) || !SITUACOES.includes(situacao)) {
    return res.status(400).json({ erro: 'Dados inválidos.' })
  }
  try {
    const r = await pool.query('UPDATE chamados SET situacao = $2 WHERE id = $1', [id, situacao])
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Chamado não encontrado.' })
  } catch (e) {
    // P0001 = RAISE EXCEPTION do trigger de transição
    if (e.code === 'P0001') return res.status(409).json({ erro: 'Transição de situação inválida.' })
    throw e
  }
  const { rows: [chamado] } = await pool.query(`${BASE} WHERE c.id = $1`, [id])
  res.json(paraChamado(chamado))
})

// Express 5 já encaminha erros de funções async para este handler
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ erro: 'Erro interno.' })
})

const porta = Number(process.env.PORT ?? 3000)
app.listen(porta, () => console.log(`API na porta ${porta}`))