import { describe, expect, test } from "bun:test";
import {
  contarPendencias,
  podeMudarSituacao,
  proximaSituacao,
  validarCamposChamado,
} from "./chamados.ts";

describe("Regras de negócio de chamados", () => {
  test("valida campos obrigatórios do chamado", () => {
    expect(
      validarCamposChamado({
        titulo: "ab",
        descricao: "Descrição válida",
        prioridade: "alta",
        ambiente_id: 1,
      })
    ).not.toBeNull();

    expect(
      validarCamposChamado({
        titulo: "Projetor sem sinal",
        descricao: "Não exibe imagem no HDMI",
        prioridade: "alta",
        ambiente_id: 1,
      })
    ).toBeNull();
  });

  test("permite apenas transições válidas de situação", () => {
    expect(podeMudarSituacao("aberto", "em atendimento")).toBe(true);
    expect(podeMudarSituacao("em atendimento", "concluido")).toBe(true);
    expect(podeMudarSituacao("aberto", "concluido")).toBe(false);
    expect(podeMudarSituacao("concluido", "aberto")).toBe(false);
  });

  test("retorna a próxima situação esperada", () => {
    expect(proximaSituacao("aberto")).toBe("em atendimento");
    expect(proximaSituacao("em atendimento")).toBe("concluido");
    expect(proximaSituacao("concluido")).toBeNull();
  });

  test("conta pendências corretamente", () => {
    const lista = [
      { situacao: "aberto" as const },
      { situacao: "em atendimento" as const },
      { situacao: "concluido" as const },
    ];
    expect(contarPendencias(lista)).toBe(2);
  });
});
