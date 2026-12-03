import "./banco/conexao.ts";
import { rotasDocumentacao } from "./documentacao/scalar.ts";
import { rotasAmbientes } from "./rotas/ambientes.ts";
import { rotasChamados } from "./rotas/chamados.ts";
import { rotasTecnicos } from "./rotas/tecnicos.ts";

export function criarServidor(porta = Number(process.env.PORT ?? 3333)) {
  return Bun.serve({
    port: porta,
    routes: {
      ...rotasAmbientes,
      ...rotasTecnicos,
      ...rotasChamados,
      ...rotasDocumentacao,
    },
    fetch() {
      return Response.json({ erro: "Rota não encontrada." }, { status: 404 });
    },
    error(erro) {
      console.error("Erro inesperado na API:", erro);
      return Response.json({ erro: "Erro interno no servidor." }, { status: 500 });
    },
  });
}
