import { especificacaoOpenApi } from "./openapi.ts";

const htmlScalar = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Documentação da API — Chamados de Manutenção</title>
  </head>
  <body>
    <script id="api-reference" data-url="/api/openapi.json"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.25.0"></script>
  </body>
</html>`;

export const rotasDocumentacao = {
  "/api/openapi.json": {
    GET() {
      return Response.json(especificacaoOpenApi);
    },
  },
  "/api/docs": {
    GET() {
      return new Response(htmlScalar, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    },
  },
};
