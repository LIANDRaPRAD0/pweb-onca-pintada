# Chamados de manutenção do campus

Aplicação acadêmica para registrar e acompanhar pedidos de manutenção, como troca de lâmpadas ou conserto de equipamentos. Cada chamado tem ambiente, título, descrição, prioridade e situação.

## Funcionalidades

- Cadastro de chamados com prioridade baixa, média ou alta.
- Listagem e filtro por situação.
- Início e conclusão do atendimento.
- Contagem de pendências, incluindo chamados abertos e em atendimento.
- Salvamento e recuperação dos chamados no navegador com `localStorage`.

Todo chamado começa **Aberto** e segue para **Em atendimento** e depois **Concluído**. A aplicação bloqueia a conclusão direta de um chamado aberto. O contador deixa de incluir o chamado quando ele é concluído e considera todos os chamados, mesmo com um filtro ativo.

Os dados ficam no navegador em que foram cadastrados. A aplicação funciona sem servidor de dados ou banco de dados.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React e React DOM | Interface, formulário, lista e atualização da tela |
| TypeScript | Tipos dos chamados, validações e regras de transição |
| Vite | Servidor de desenvolvimento e geração do build |
| HTML e CSS | Página de entrada e layout responsivo |
| Web Storage API | Persistência local com `localStorage` |
| Node.js e npm | Instalação de dependências e execução dos scripts |
| `node:test` | Testes automatizados das regras dos chamados |

## Pré-requisitos

- Node.js 22.18 ou superior. Use uma versão LTS, como o Node.js 24.
- npm instalado com o Node.js.
- Git para clonar o repositório.

## Como rodar localmente

Para baixar o código pela primeira vez:

```bash
git clone https://github.com/LIANDRaPRAD0/pweb-onca-pintada.git
cd pweb-onca-pintada
```

Se você já clonou, abra o terminal **dentro da pasta `pweb-onca-pintada`**, onde ficam `package.json` e `package-lock.json`. Instale as dependências e inicie a aplicação:

```bash
npm ci && npm run dev
```

Abra o endereço exibido na linha **Local** do terminal, geralmente [http://localhost:5173](http://localhost:5173). Mantenha o terminal aberto enquanto usa a aplicação. Para parar o servidor, pressione **Ctrl+C**.

## Como testar e gerar o build

| Comando | Resultado |
| --- | --- |
| `npm ci` | Instala as dependências nas versões registradas no `package-lock.json`. |
| `npm run dev` | Abre o servidor de desenvolvimento. |
| `npm test` | Verifica o fluxo de atendimento, a contagem de pendências e a rejeição de valores inválidos. |
| `npm run build` | Verifica os tipos com o TypeScript e gera a versão de distribuição em `dist/`. |

### Teste manual

Com a lista inicialmente vazia:

1. Cadastre um chamado para a **Sala 12** com o título **Lâmpada queimada**, uma descrição e prioridade **Alta**. Confirme a situação **Aberto** e **1 pendência**.
2. Clique em **Concluir** antes de iniciar o atendimento. Confira a mensagem de orientação e verifique se o chamado continua **Aberto**.
3. Clique em **Iniciar atendimento**. O chamado passa para **Em atendimento** e continua na contagem.
4. Clique em **Concluir**. O chamado passa para **Concluído** e o contador passa para **0 pendências**.
5. Filtre por **Concluído** e recarregue a página. Se o filtro voltar para **Todas as situações**, selecione **Concluído** novamente e confira que o chamado foi preservado.

## Estrutura do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Página de entrada e elemento em que o React monta a interface |
| `src/main.tsx` | Interface, cadastro, filtro, contador e ações de atendimento |
| `src/chamados.ts` | Tipos, validação, criação e mudança de situação dos chamados |
| `src/armazenamento.ts` | Leitura e gravação dos chamados no navegador |
| `src/estilos.css` | Estilos do formulário, da lista e do layout |
| `test/chamados.test.mjs` | Testes automatizados das regras dos chamados |
| `tsconfig.json` | Configuração da verificação de tipos |
| `package.json` | Dependências e scripts do projeto |
| `package-lock.json` | Versões exatas das dependências |
| `.gitignore` | Exclusão de `node_modules/` e `dist/` do versionamento |
