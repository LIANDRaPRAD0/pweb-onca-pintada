import { afterAll, beforeAll, describe, expect, test } from "bun:test";

process.env.DB_PATH = ":memory:";

const { criarServidor } = await import("../servidor.ts");

let servidor: ReturnType<typeof criarServidor>;
let baseUrl = "";

beforeAll(() => {
  servidor = criarServidor(0);
  baseUrl = `http://localhost:${servidor.port}`;
});

afterAll(() => {
  servidor.stop(true);
});

describe("Integração das rotas da API", () => {
  let ambienteId = 0;
  let tecnicoId = 0;
  let chamadoId = 0;

  test("POST e GET /api/ambientes", async () => {
    const resCriar = await fetch(`${baseUrl}/api/ambientes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Laboratório de Redes",
        bloco: "Bloco D",
        descricao: "Bancadas de switches",
      }),
    });
    expect(resCriar.status).toBe(201);
    const criado = (await resCriar.json()) as { id: number; nome: string };
    expect(criado.nome).toBe("Laboratório de Redes");
    ambienteId = criado.id;

    const resListar = await fetch(`${baseUrl}/api/ambientes`);
    expect(resListar.status).toBe(200);
    const lista = (await resListar.json()) as Array<{ id: number }>;
    expect(lista.some((a) => a.id === ambienteId)).toBe(true);
  });

  test("POST /api/tecnicos e bloqueio de e-mail duplicado", async () => {
    const resCriar = await fetch(`${baseUrl}/api/tecnicos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Ana Silva",
        especialidade: "Elétrica",
        email: "ana@campus.edu.br",
      }),
    });
    expect(resCriar.status).toBe(201);
    const criado = (await resCriar.json()) as { id: number };
    tecnicoId = criado.id;

    const resDuplicado = await fetch(`${baseUrl}/api/tecnicos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Outra Ana",
        especialidade: "TI",
        email: "ana@campus.edu.br",
      }),
    });
    expect(resDuplicado.status).toBe(409);
  });

  test("Ciclo completo de chamados: POST -> avancar -> avancar -> DELETE", async () => {
    const resCriar = await fetch(`${baseUrl}/api/chamados`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: "Tomada sem energia",
        descricao: "Bancada 2 está sem corrente elétrica.",
        prioridade: "alta",
        ambiente_id: ambienteId,
        tecnico_id: tecnicoId,
      }),
    });
    expect(resCriar.status).toBe(201);
    const criado = (await resCriar.json()) as { id: number; situacao: string };
    expect(criado.situacao).toBe("aberto");
    chamadoId = criado.id;

    const resBloqueioAmbiente = await fetch(`${baseUrl}/api/ambientes/${ambienteId}`, {
      method: "DELETE",
    });
    expect(resBloqueioAmbiente.status).toBe(409);

    const resAtender = await fetch(`${baseUrl}/api/chamados/${chamadoId}/avancar`, {
      method: "PATCH",
    });
    expect(resAtender.status).toBe(200);
    expect(((await resAtender.json()) as { situacao: string }).situacao).toBe("em atendimento");

    const resConcluir = await fetch(`${baseUrl}/api/chamados/${chamadoId}/avancar`, {
      method: "PATCH",
    });
    expect(resConcluir.status).toBe(200);
    expect(((await resConcluir.json()) as { situacao: string }).situacao).toBe("concluido");

    const resExtra = await fetch(`${baseUrl}/api/chamados/${chamadoId}/avancar`, {
      method: "PATCH",
    });
    expect(resExtra.status).toBe(400);

    const resExcluirChamado = await fetch(`${baseUrl}/api/chamados/${chamadoId}`, {
      method: "DELETE",
    });
    expect(resExcluirChamado.status).toBe(200);

    const resExcluirAmbiente = await fetch(`${baseUrl}/api/ambientes/${ambienteId}`, {
      method: "DELETE",
    });
    expect(resExcluirAmbiente.status).toBe(200);
  });

  test("GET /api/openapi.json e rota inexistente 404", async () => {
    const resOpenApi = await fetch(`${baseUrl}/api/openapi.json`);
    expect(resOpenApi.status).toBe(200);

    const res404 = await fetch(`${baseUrl}/api/nao-existe`);
    expect(res404.status).toBe(404);
  });
});
