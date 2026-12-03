# Chamados de manutenção do campus (`pweb-onca-pintada`)

Aplicação web full-stack para registrar, organizar e acompanhar pedidos de manutenção do campus (como troca de lâmpadas, reparos elétricos ou problemas em laboratórios), estruturada em monorepo com **Bun, TypeScript, SQLite, React e Tailwind CSS**.

## Funcionalidades

- **Chamados em colunas por status:** Visualização em três colunas (**Em aberto**, **Em atendimento** e **Concluído**), com contagem de itens por coluna, busca por texto e filtro por prioridade (`baixa`, `media` ou `alta`).
- **Fluxo controlado de atendimento:** Todo chamado começa **Em aberto** e avança sequencialmente para **Em atendimento** e depois **Concluído**. A API bloqueia transições inválidas (como concluir diretamente um chamado aberto).
- **Gestão de Ambientes e Técnicos:** Cadastro, edição e exclusão de ambientes do campus (nome, bloco e descrição) e técnicos (nome, especialidade, e-mail e telefone), com bloqueio de exclusão de ambientes que possuem chamados vinculados.
- **Persistência em SQLite:** Todos os dados são gravados no servidor no arquivo `apps/api/chamados.sqlite`, com chaves estrangeiras e restrições de integridade.
- **Tema claro e escuro:** Botão no canto superior direito para alternar entre tema claro e tema escuro (`slate-900` / `slate-800`), com preferência salva no `localStorage`.
- **Documentação da API:** Especificação OpenAPI 3.1 em `/api/openapi.json` e interface interativa Scalar em `/api/docs`.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| Bun | Runtime, gerenciador de workspaces, servidor HTTP (`Bun.serve`) e `bun:test` |
| SQLite (`bun:sqlite`) | Banco de dados relacional em arquivo único (`chamados.sqlite`) |
| TypeScript | Tipagem estrita e compartilhada entre back-end e front-end (`@chamados/tipos`) |
| React 19 e React Router | Interface em páginas (`Chamados`, `Ambientes` e `Técnicos`) e navegação |
| Vite | Servidor de desenvolvimento (porta `5173`) com proxy `/api` para a API e build |
| Tailwind CSS v4 e Lucide | Estilização responsiva, tema claro/escuro e ícones |
| Sonner | Notificações visuais de sucesso e erro |
| OpenAPI + Scalar | Documentação interativa da API REST |

## Pré-requisitos

- [Bun](https://www.google.com/search?q=https%3A%2F%2Fbun.sh%2F) 1.1 ou superior instalado.
- Git (opcional, para clonar o repositório).

## Como rodar localmente

Se você baixou o projeto em ZIP, extraia em uma pasta limpa e abra o terminal **dentro da pasta `pweb-onca-pintada`** (onde fica o `package.json` raiz).

1. Instale as dependências do monorepo:

```bash
bun install
```

2. Popule o banco de dados SQLite com os dados iniciais de exemplo (5 ambientes, 3 técnicos e 5 chamados):

```bash
bun run banco:popular
```

3. Inicie a API e o front-end juntos:

```bash
bun run dev
```

- **Site (Front-end):** [http://localhost:5173](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A5173)
- **API REST:** [http://localhost:3333/api/chamados](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A3333%2Fapi%2Fchamados) (porta configurável via `PORT`)
- **Documentação Scalar:** [http://localhost:3333/api/docs](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A3333%2Fapi%2Fdocs)

Para encerrar o servidor, pressione **Ctrl+C** no terminal (no Windows, confirme com `S` se solicitado).

## Como testar e gerar o build

| Comando | Resultado |
| --- | --- |
| `bun install` | Instala as dependências de todos os workspaces (`apps/*` e `packages/*`). |
| `bun run banco:popular` | Cria o arquivo `apps/api/chamados.sqlite` (se não existir) e insere dados iniciais. |
| `bun run dev` | Sobe a API (porta `3333`) e o Vite (porta `5173`) simultaneamente. |
| `bun test` | Executa os testes unitários das regras e os testes de integração HTTP das rotas (com SQLite em memória). |
| `bun run build` | Verifica os tipos com TypeScript e gera o build do front-end em `apps/web/dist/`. |

### Teste manual

1. Acesse [http://localhost:5173](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A5173) na aba **Chamados** e confira as três colunas (**Em aberto**, **Em atendimento** e **Concluído**).
2. Clique em **Novo chamado**, selecione um ambiente, informe título, descrição e prioridade **Alta** e salve. Confirme que o card aparece na coluna **Em aberto**.
3. Clique em **Iniciar atendimento** no card criado e confirme que ele passa para **Em atendimento**.
4. Clique em **Concluir** e confirme que ele passa para **Concluído** e permanece salvo mesmo após recarregar a página.
5. Acesse **Ambientes**, tente excluir um ambiente que tenha chamados vinculados e confirme que a API bloqueia a exclusão com mensagem de erro.
6. Clique no ícone de **Lua/Sol** no canto superior direito para alternar entre tema claro e escuro.

## Estrutura do projeto

| Caminho | Responsabilidade |
| --- | --- |
| `package.json` | Configuração dos workspaces Bun (`apps/*`, `packages/*`) e scripts globais |
| `tsconfig.json` | Configuração base do TypeScript |
| `.gitignore` | Exclusão de `node_modules/`, `dist/` e arquivos `*.sqlite*` do Git |
| `packages/tipos/index.ts` | Tipos compartilhados (`Chamado`, `Ambiente`, `Tecnico`, `Prioridade`, `Situacao`) |
| `apps/api/src/index.ts` | Ponto de entrada da API |
| `apps/api/src/servidor.ts` | Configuração do `Bun.serve` com porta via `PORT` e registro das rotas |
| `apps/api/src/banco/` | Conexão SQLite (`conexao.ts`), criação das tabelas (`criar-tabelas.ts`) e seed (`popular.ts`) |
| `apps/api/src/regras/` | Regras de validação e transição de status dos chamados + testes unitários |
| `apps/api/src/rotas/` | Rotas REST (`chamados.ts`, `ambientes.ts`, `tecnicos.ts`), helpers e testes de integração |
| `apps/api/src/documentacao/` | Especificação OpenAPI (`openapi.ts`) e interface Scalar (`scalar.ts`) |
| `apps/web/vite.config.ts` | Configuração do Vite, Tailwind CSS, alias `@/` e proxy `/api` |
| `apps/web/src/App.tsx` | Roteamento entre `Chamados` (`/`), `Ambientes` e `Técnicos` |
| `apps/web/src/servicos/api.ts` | Comunicação HTTP centralizada com tratamento de erros via Sonner |
| `apps/web/src/paginas/` | Telas `PaginaChamados.tsx`, `PaginaAmbientes.tsx` e `PaginaTecnicos.tsx` |
| `apps/web/src/components/` | `Layout.tsx` (barra superior e botão de tema), componentes de UI e selos de status |
