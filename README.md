# Chamados de Manutenção do Campus (`pweb-onca-pintada`)

Sistema web completo para controle de chamados de manutenção do campus, reestruturado no padrão monorepo da disciplina **Programação para Sistemas Web**.

## Stack

- **Back-end:** Bun (`Bun.serve`), TypeScript, SQLite (`bun:sqlite`) e documentação OpenAPI + Scalar (`/api/docs`)
- **Front-end:** React, Vite, React Router, Tailwind CSS, componentes estilo shadcn/ui e Sonner
- **Monorepo:** `apps/api`, `apps/web` e `packages/tipos`

## Como executar

1. Instale as dependências:
   ```bash
   bun install
   ```

2. Popule o banco de dados SQLite com dados iniciais:
   ```bash
   bun run banco:popular
   ```

3. Inicie a API e o site simultaneamente:
   ```bash
   bun run dev
   ```

## Endereços

- **Site (Front-end):** http://localhost:5173
- **API (Chamados):** http://localhost:3333/api/chamados
- **Documentação interativa (Scalar):** http://localhost:3333/api/docs

## Testes

```bash
bun test
```
