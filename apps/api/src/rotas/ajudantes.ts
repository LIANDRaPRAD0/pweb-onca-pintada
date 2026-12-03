export async function lerJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export function verificarObrigatorios(
  dados: Record<string, unknown>,
  campos: string[]
): string | null {
  for (const campo of campos) {
    const valor = dados[campo];
    if (
      valor === undefined ||
      valor === null ||
      (typeof valor === "string" && valor.trim() === "")
    ) {
      return `O campo "${campo}" é obrigatório.`;
    }
  }
  return null;
}

export function traduzirErroDoBanco(erro: unknown): { status: number; mensagem: string } {
  const texto = erro instanceof Error ? erro.message : String(erro);

  if (texto.includes("UNIQUE constraint failed: ambientes.nome")) {
    return { status: 409, mensagem: "Já existe um ambiente cadastrado com esse nome." };
  }
  if (texto.includes("UNIQUE constraint failed: tecnicos.email")) {
    return { status: 409, mensagem: "Já existe um técnico cadastrado com esse e-mail." };
  }
  if (texto.includes("UNIQUE constraint failed")) {
    return { status: 409, mensagem: "Registro duplicado no banco de dados." };
  }
  if (texto.includes("FOREIGN KEY constraint failed")) {
    return {
      status: 409,
      mensagem: "Não é possível concluir a operação pois existem registros vinculados.",
    };
  }
  if (texto.includes("CHECK constraint failed")) {
    return { status: 400, mensagem: "Um ou mais valores informados são inválidos." };
  }

  return { status: 500, mensagem: "Erro interno ao acessar o banco de dados." };
}

export function lerId(parametro: string | undefined): number | null {
  const numero = Number(parametro);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

export function erroJson(mensagem: string, status = 400): Response {
  return Response.json({ erro: mensagem }, { status });
}
