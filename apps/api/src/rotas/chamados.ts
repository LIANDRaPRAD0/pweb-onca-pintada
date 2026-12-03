import type { Chamado, ChamadoDetalhado, NovoChamado, Situacao } from "@chamados/tipos";
import { db } from "../banco/conexao.ts";
import {
  podeMudarSituacao,
  proximaSituacao,
  validarCamposChamado,
  validarSituacao,
} from "../regras/chamados.ts";
import { erroJson, lerId, lerJson, traduzirErroDoBanco } from "./ajudantes.ts";

const SELECT_DETALHADO = `
  SELECT
    c.*,
    a.nome AS ambiente_nome,
    a.bloco AS ambiente_bloco,
    t.nome AS tecnico_nome
  FROM chamados c
  INNER JOIN ambientes a ON a.id = c.ambiente_id
  LEFT JOIN tecnicos t ON t.id = c.tecnico_id
`;

export const rotasChamados = {
  "/api/chamados": {
    GET(req: Request) {
      const url = new URL(req.url);
      const situacao = url.searchParams.get("situacao");
      const prioridade = url.searchParams.get("prioridade");
      const ambienteId = url.searchParams.get("ambiente_id");
      const tecnicoId = url.searchParams.get("tecnico_id");
      const busca = url.searchParams.get("busca");

      const filtros: string[] = [];
      const valores: (string | number)[] = [];

      if (situacao && situacao !== "todos") {
        filtros.push("c.situacao = ?");
        valores.push(situacao);
      }
      if (prioridade && prioridade !== "todas") {
        filtros.push("c.prioridade = ?");
        valores.push(prioridade);
      }
      if (ambienteId) {
        const id = Number(ambienteId);
        if (Number.isInteger(id) && id > 0) {
          filtros.push("c.ambiente_id = ?");
          valores.push(id);
        }
      }
      if (tecnicoId) {
        const id = Number(tecnicoId);
        if (Number.isInteger(id) && id > 0) {
          filtros.push("c.tecnico_id = ?");
          valores.push(id);
        }
      }
      if (busca && busca.trim()) {
        filtros.push("(c.titulo LIKE ? OR c.descricao LIKE ? OR a.nome LIKE ?)");
        const termo = `%${busca.trim()}%`;
        valores.push(termo, termo, termo);
      }

      const where = filtros.length > 0 ? `WHERE ${filtros.join(" AND ")}` : "";
      const sql = `${SELECT_DETALHADO} ${where} ORDER BY c.id DESC`;

      const lista = db.query<ChamadoDetalhado, (string | number)[]>(sql).all(...valores);
      return Response.json(lista);
    },

    async POST(req: Request) {
      const corpo = await lerJson<NovoChamado>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const erroValidacao = validarCamposChamado(corpo);
      if (erroValidacao) return erroJson(erroValidacao);

      try {
        const resultado = db
          .query(
            `INSERT INTO chamados (titulo, descricao, prioridade, situacao, ambiente_id, tecnico_id)
             VALUES (?, ?, ?, 'aberto', ?, ?)`
          )
          .run(
            corpo.titulo.trim(),
            corpo.descricao.trim(),
            corpo.prioridade,
            corpo.ambiente_id,
            corpo.tecnico_id || null
          );

        const criado = db
          .query<ChamadoDetalhado, [number]>(`${SELECT_DETALHADO} WHERE c.id = ?`)
          .get(Number(resultado.lastInsertRowid));

        return Response.json(criado, { status: 201 });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },

  "/api/chamados/:id": {
    GET(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const chamado = db
        .query<ChamadoDetalhado, [number]>(`${SELECT_DETALHADO} WHERE c.id = ?`)
        .get(id);
      if (!chamado) return erroJson("Chamado não encontrado.", 404);

      return Response.json(chamado);
    },

    async PUT(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const atual = db.query<Chamado, [number]>("SELECT * FROM chamados WHERE id = ?").get(id);
      if (!atual) return erroJson("Chamado não encontrado.", 404);

      const corpo = await lerJson<NovoChamado>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const erroValidacao = validarCamposChamado(corpo);
      if (erroValidacao) return erroJson(erroValidacao);

      const novaSituacao: Situacao = corpo.situacao ?? atual.situacao;
      if (!validarSituacao(novaSituacao)) {
        return erroJson("Situação inválida.");
      }
      if (!podeMudarSituacao(atual.situacao, novaSituacao)) {
        return erroJson(
          `Transição de "${atual.situacao}" para "${novaSituacao}" não é permitida.`
        );
      }

      try {
        db.query(
          `UPDATE chamados
           SET titulo = ?, descricao = ?, prioridade = ?, situacao = ?,
               ambiente_id = ?, tecnico_id = ?, atualizado_em = datetime('now')
           WHERE id = ?`
        ).run(
          corpo.titulo.trim(),
          corpo.descricao.trim(),
          corpo.prioridade,
          novaSituacao,
          corpo.ambiente_id,
          corpo.tecnico_id || null,
          id
        );

        const atualizado = db
          .query<ChamadoDetalhado, [number]>(`${SELECT_DETALHADO} WHERE c.id = ?`)
          .get(id);
        return Response.json(atualizado);
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },

    DELETE(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      try {
        const resultado = db.query("DELETE FROM chamados WHERE id = ?").run(id);
        if (resultado.changes === 0) return erroJson("Chamado não encontrado.", 404);

        return Response.json({ mensagem: "Chamado removido com sucesso." });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },

  "/api/chamados/:id/avancar": {
    PATCH(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const atual = db.query<Chamado, [number]>("SELECT * FROM chamados WHERE id = ?").get(id);
      if (!atual) return erroJson("Chamado não encontrado.", 404);

      const proxima = proximaSituacao(atual.situacao);
      if (!proxima) {
        return erroJson("Este chamado já está concluído.");
      }

      db.query(
        "UPDATE chamados SET situacao = ?, atualizado_em = datetime('now') WHERE id = ?"
      ).run(proxima, id);

      const atualizado = db
        .query<ChamadoDetalhado, [number]>(`${SELECT_DETALHADO} WHERE c.id = ?`)
        .get(id);

      return Response.json(atualizado);
    },
  },
};
