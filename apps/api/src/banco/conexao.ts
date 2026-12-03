import { Database } from "bun:sqlite";
import { resolve } from "node:path";
import { criarTabelas } from "./criar-tabelas.ts";

const caminhoBanco =
  process.env.DB_PATH ?? resolve(import.meta.dir, "../../chamados.sqlite");

export const db = new Database(caminhoBanco, { create: true });

db.exec("PRAGMA foreign_keys = ON;");
criarTabelas(db);
