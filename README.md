# CondoManager

Sistema web de um condomínio para cadastrar moradores e gerir ocorrências. Morador entra com o e-mail cadastrado. Administração entra com e-mail e senha.

Last updated: 2026-12-20

## O que o app faz

- Duas entradas: `/morador/entrar` e `/admin/entrar`
- Cadastro e edição de moradores pela administração
- Abertura de ocorrência com foto opcional
- Lista com filtro de status e categoria, detalhe, comentários, mudança de status e cancelamento pelo autor

Detalhes do produto: [docs/project-overview.md](docs/project-overview.md).  
Camadas e stack: [docs/architecture.md](docs/architecture.md).

## Pré-requisitos

- Node.js compatível com Next.js 16
- Projeto Supabase com Auth, Postgres e Storage

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. Copie o exemplo de ambiente e preencha os valores:

```bash
cp env.example .env
```

| Variável | Função |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave anônima, usada no Auth do funcionário |
| `SUPABASE_SERVICE_ROLE_KEY` | service role; só no servidor |
| `ADMIN_EMAIL` | único e-mail que entra na administração |
| `RESIDENT_SESSION_SECRET` | segredo do cookie do morador, com pelo menos 32 caracteres |
| `CONDO_NAME` | nome exibido do condomínio |
| `APP_NAME` | nome exibido do app |

3. No SQL editor do Supabase, aplique os arquivos de `supabase/` nesta ordem:

```text
01_enums.sql
02_residents.sql
03_occurrences.sql
04_comments.sql
05_rls.sql
06_storage.sql
07_writes.sql
```

Se `05_rls.sql` já tiver sido aplicado sem os grants da service role, rode também `08_service_role_grants.sql`.

4. No painel do Supabase Auth, crie a conta do funcionário com o mesmo e-mail de `ADMIN_EMAIL`. A senha não fica no repositório.

5. O primeiro morador nasce em **Cadastro de Moradores**, depois do login da administração.

## Desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Testes e build

```bash
npm test
npm run build
npm start
```

## Rotas principais

| Rota | Quem acessa |
| --- | --- |
| `/` | qualquer pessoa |
| `/morador/entrar` | morador |
| `/morador` | morador identificado |
| `/morador/ocorrencias/nova` | morador identificado |
| `/morador/ocorrencias/{id}` | morador identificado |
| `/admin/entrar` | funcionário |
| `/admin` | funcionário autenticado |
| `/admin/moradores` | funcionário autenticado |
| `/admin/ocorrencias/nova` | funcionário autenticado |
| `/admin/ocorrencias/{id}` | funcionário autenticado |
