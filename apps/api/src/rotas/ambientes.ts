import type { Ambiente, NovoAmbiente } from "@chamados/tipos";
import { db } from "../banco/conexao.ts";
import {
  erroJson,
  lerId,
  lerJson,
  traduzirErroDoBanco,
  verificarObrigatorios,
} from "./ajudantes.ts";

export const rotasAmbientes = {
  "/api/ambientes": {
    GET() {
      const lista = db
        .query<Ambiente, []>("SELECT * FROM ambientes ORDER BY bloco, nome")
        .all();
      return Response.json(lista);
    },

    async POST(req: Request) {
      const corpo = await lerJson<NovoAmbiente>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const falta = verificarObrigatorios(corpo as unknown as Record<string, unknown>, [
        "nome",
        "bloco",
      ]);
      if (falta) return erroJson(falta);

      try {
        const resultado = db
          .query("INSERT INTO ambientes (nome, bloco, descricao) VALUES (?, ?, ?)")
          .run(corpo.nome.trim(), corpo.bloco.trim(), corpo.descricao?.trim() || null);

        const criado = db
          .query<Ambiente, [number]>("SELECT * FROM ambientes WHERE id = ?")
          .get(Number(resultado.lastInsertRowid));

        return Response.json(criado, { status: 201 });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },

  "/api/ambientes/:id": {
    GET(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const ambiente = db
        .query<Ambiente, [number]>("SELECT * FROM ambientes WHERE id = ?")
        .get(id);
      if (!ambiente) return erroJson("Ambiente não encontrado.", 404);

      return Response.json(ambiente);
    },

    async PUT(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const corpo = await lerJson<NovoAmbiente>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const falta = verificarObrigatorios(corpo as unknown as Record<string, unknown>, [
        "nome",
        "bloco",
      ]);
      if (falta) return erroJson(falta);

      try {
        const resultado = db
          .query("UPDATE ambientes SET nome = ?, bloco = ?, descricao = ? WHERE id = ?")
          .run(corpo.nome.trim(), corpo.bloco.trim(), corpo.descricao?.trim() || null, id);

        if (resultado.changes === 0) return erroJson("Ambiente não encontrado.", 404);

        const atualizado = db
          .query<Ambiente, [number]>("SELECT * FROM ambientes WHERE id = ?")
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
        const resultado = db.query("DELETE FROM ambientes WHERE id = ?").run(id);
        if (resultado.changes === 0) return erroJson("Ambiente não encontrado.", 404);

        return Response.json({ mensagem: "Ambiente removido com sucesso." });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },
};
