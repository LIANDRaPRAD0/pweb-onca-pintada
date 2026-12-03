import type { NovoTecnico, Tecnico } from "@chamados/tipos";
import { db } from "../banco/conexao.ts";
import {
  erroJson,
  lerId,
  lerJson,
  traduzirErroDoBanco,
  verificarObrigatorios,
} from "./ajudantes.ts";

export const rotasTecnicos = {
  "/api/tecnicos": {
    GET() {
      const lista = db
        .query<Tecnico, []>("SELECT * FROM tecnicos ORDER BY nome")
        .all();
      return Response.json(lista);
    },

    async POST(req: Request) {
      const corpo = await lerJson<NovoTecnico>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const falta = verificarObrigatorios(corpo as unknown as Record<string, unknown>, [
        "nome",
        "especialidade",
        "email",
      ]);
      if (falta) return erroJson(falta);

      try {
        const resultado = db
          .query(
            "INSERT INTO tecnicos (nome, especialidade, email, telefone) VALUES (?, ?, ?, ?)"
          )
          .run(
            corpo.nome.trim(),
            corpo.especialidade.trim(),
            corpo.email.trim().toLowerCase(),
            corpo.telefone?.trim() || null
          );

        const criado = db
          .query<Tecnico, [number]>("SELECT * FROM tecnicos WHERE id = ?")
          .get(Number(resultado.lastInsertRowid));

        return Response.json(criado, { status: 201 });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },

  "/api/tecnicos/:id": {
    GET(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const tecnico = db
        .query<Tecnico, [number]>("SELECT * FROM tecnicos WHERE id = ?")
        .get(id);
      if (!tecnico) return erroJson("Técnico não encontrado.", 404);

      return Response.json(tecnico);
    },

    async PUT(req: Request & { params: { id: string } }) {
      const id = lerId(req.params.id);
      if (!id) return erroJson("ID inválido.");

      const corpo = await lerJson<NovoTecnico>(req);
      if (!corpo) return erroJson("JSON inválido.");

      const falta = verificarObrigatorios(corpo as unknown as Record<string, unknown>, [
        "nome",
        "especialidade",
        "email",
      ]);
      if (falta) return erroJson(falta);

      try {
        const resultado = db
          .query(
            "UPDATE tecnicos SET nome = ?, especialidade = ?, email = ?, telefone = ? WHERE id = ?"
          )
          .run(
            corpo.nome.trim(),
            corpo.especialidade.trim(),
            corpo.email.trim().toLowerCase(),
            corpo.telefone?.trim() || null,
            id
          );

        if (resultado.changes === 0) return erroJson("Técnico não encontrado.", 404);

        const atualizado = db
          .query<Tecnico, [number]>("SELECT * FROM tecnicos WHERE id = ?")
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
        const resultado = db.query("DELETE FROM tecnicos WHERE id = ?").run(id);
        if (resultado.changes === 0) return erroJson("Técnico não encontrado.", 404);

        return Response.json({ mensagem: "Técnico removido com sucesso." });
      } catch (erro) {
        const { status, mensagem } = traduzirErroDoBanco(erro);
        return erroJson(mensagem, status);
      }
    },
  },
};
