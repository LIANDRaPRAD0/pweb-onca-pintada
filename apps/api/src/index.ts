import { criarServidor } from "./servidor.ts";

const servidor = criarServidor();

console.log(`API rodando em http://localhost:${servidor.port}`);
console.log(`Documentação Scalar em http://localhost:${servidor.port}/api/docs`);
