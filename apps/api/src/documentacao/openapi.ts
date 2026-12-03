export const especificacaoOpenApi = {
  openapi: "3.1.0",
  info: {
    title: "API — Chamados de Manutenção do Campus",
    version: "1.0.0",
    description:
      "API REST construída com Bun e SQLite seguindo o padrão da disciplina Programação para Sistemas Web.",
  },
  paths: {
    "/api/chamados": {
      get: {
        tags: ["Chamados"],
        summary: "Lista chamados com filtros opcionais",
        parameters: [
          { name: "situacao", in: "query", schema: { type: "string" } },
          { name: "prioridade", in: "query", schema: { type: "string" } },
          { name: "ambiente_id", in: "query", schema: { type: "integer" } },
          { name: "busca", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "Lista de chamados detalhados" } },
      },
      post: {
        tags: ["Chamados"],
        summary: "Abre um novo chamado",
        responses: { "201": { description: "Chamado criado" } },
      },
    },
    "/api/chamados/{id}": {
      get: {
        tags: ["Chamados"],
        summary: "Busca um chamado por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Dados do chamado" } },
      },
      put: {
        tags: ["Chamados"],
        summary: "Atualiza um chamado existente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Chamado atualizado" } },
      },
      delete: {
        tags: ["Chamados"],
        summary: "Remove um chamado",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Chamado removido" } },
      },
    },
    "/api/chamados/{id}/avancar": {
      patch: {
        tags: ["Chamados"],
        summary: "Avança a situação do chamado (aberto → em atendimento → concluído)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Situação atualizada" } },
      },
    },
    "/api/ambientes": {
      get: { tags: ["Ambientes"], summary: "Lista ambientes do campus", responses: { "200": { description: "OK" } } },
      post: { tags: ["Ambientes"], summary: "Cadastra um ambiente", responses: { "201": { description: "Criado" } } },
    },
    "/api/ambientes/{id}": {
      put: {
        tags: ["Ambientes"],
        summary: "Atualiza um ambiente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Atualizado" } },
      },
      delete: {
        tags: ["Ambientes"],
        summary: "Remove um ambiente (bloqueado se houver chamados vinculados)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Removido" } },
      },
    },
    "/api/tecnicos": {
      get: { tags: ["Técnicos"], summary: "Lista técnicos", responses: { "200": { description: "OK" } } },
      post: { tags: ["Técnicos"], summary: "Cadastra um técnico", responses: { "201": { description: "Criado" } } },
    },
    "/api/tecnicos/{id}": {
      put: {
        tags: ["Técnicos"],
        summary: "Atualiza um técnico",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Atualizado" } },
      },
      delete: {
        tags: ["Técnicos"],
        summary: "Remove um técnico",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Removido" } },
      },
    },
  },
};
