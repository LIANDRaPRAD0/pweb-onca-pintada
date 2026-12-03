import type { Database } from "bun:sqlite";

export function criarTabelas(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ambientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      bloco TEXT NOT NULL,
      descricao TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tecnicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      especialidade TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      telefone TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chamados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      prioridade TEXT NOT NULL CHECK (prioridade IN ('baixa', 'media', 'alta')),
      situacao TEXT NOT NULL DEFAULT 'aberto' CHECK (situacao IN ('aberto', 'em atendimento', 'concluido')),
      ambiente_id INTEGER NOT NULL REFERENCES ambientes(id) ON DELETE RESTRICT,
      tecnico_id INTEGER REFERENCES tecnicos(id) ON DELETE SET NULL,
      criado_em TEXT NOT NULL DEFAULT (datetime('now')),
      atualizado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
