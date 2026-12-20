# Arquitetura

Last updated: 2026-12-20

## Stack

| Peça | Uso no projeto |
| --- | --- |
| Next.js 16.5.1, React 19.3.1 | App Router em `src/app`, `cacheComponents` e `partialPrefetching` |
| TypeScript | código em `src/`, alias `@/*` |
| Tailwind CSS 4, Shadcn `base-nova` | UI em `src/components/ui`; tokens em `src/app/globals.css` |
| React Hook Form, Zod 4 | formulários no cliente; o mesmo schema valida de novo no servidor |
| TanStack Query | refetch de lista e detalhe depois de criar, filtrar, comentar e mudar status |
| Supabase Auth | só a senha do funcionário (`@supabase/ssr`) |
| iron-session | cookie `resident_session` do morador, 30 dias |
| Supabase Postgres + Storage | dados e foto; acesso só no servidor com a service role |

O schema está em SQL.

## Pastas

```text
src/
  proxy.ts                 redireciona se o cookie da área estiver ausente
  app/
    page.tsx               duas portas
    (acesso)/              /morador/entrar e /admin/entrar
    (morador)/morador/     área do morador
    (admin)/admin/         área da administração
  components/              UI compartilhada, inclusive ocorrências
  lib/                     sessão, domínio, validação, clientes Supabase
  services/                regra e persistência
supabase/                  01_enums … 08_service_role_grants
```

Cada rota autenticada segue `page.tsx` + `_components` + `_actions` + `_data-access`. A página é Server Component. A leitura de sessão fica atrás de `Suspense`, porque `cacheComponents` está ligado.

## Fluxo de dados

```text
Browser (formulário + TanStack Query)
        │  server action
        ▼
page.tsx → _data-access / _actions
        │  conhecem o ator daquela área
        ▼
src/services
        │  validação e regra
        ▼
Supabase (service role)
```

`_data-access` e `_actions` são finos: autenticam o ator e chamam o serviço. Lista, detalhe, cadastro, comentário, status e foto ficam em `src/services`.

Leitura e escrita de tabela e storage acontecem só no servidor. O browser não consulta o banco.

## Autenticação e autorização

`src/proxy.ts` só olha se o cookie da área existe. A prova da sessão ocorre em toda leitura e em toda action:

- morador: `requireResident()` em `src/lib/session/resident.ts`
- funcionário: `requireStaff()` em `src/lib/session/staff.ts`, sessão Supabase e e-mail igual a `ADMIN_EMAIL`

O cookie do morador guarda o id, não o e-mail. Nome e unidade são lidos de novo a cada tela.

As regras de quem muda status, cancela ocorrência e retira comentário estão em `src/lib/authz/predicates.ts`. Transições de status e cancelamento chamam as funções de `supabase/07_writes.sql`.

RLS está ligado e forçado nas três tabelas, sem policy para `anon` nem `authenticated`. A service role recebe grant em `05_rls.sql`. Se o banco foi aplicado antes desses grants, rode `08_service_role_grants.sql`.

## Dados

| Tabela | Papel |
| --- | --- |
| `residents` | morador; e-mail único já normalizado |
| `occurrences` | ocorrência; autor morador exige `resident_id`; autor administração exige `resident_id` nulo |
| `comments` | comentário; cancelar preenche `removed_at`; a interface só lê `removed_at is null` |

Bucket privado `occurrence-photos`: JPEG, PNG ou WebP, até 5 MB. O detalhe recebe URL assinada de 1 hora.

SQL, nesta ordem:

1. `01_enums.sql`
2. `02_residents.sql`
3. `03_occurrences.sql`
4. `04_comments.sql`
5. `05_rls.sql`
6. `06_storage.sql`
7. `07_writes.sql`
8. `08_service_role_grants.sql` — só se `05` já tiver sido aplicado sem os grants

## Configuração relevante

Variáveis em `env.example`. A service role e `RESIDENT_SESSION_SECRET` não usam prefixo `NEXT_PUBLIC_`. O segredo da sessão do morador precisa de pelo menos 32 caracteres.

`next.config.ts` define `experimental.serverActions.bodySizeLimit` em `6mb`, porque a foto pode ter até 5 MB e o padrão da Server Action é 1 MB.

Sessão do funcionário chama `io()` antes do Auth do Supabase; a do morador chama `io()` antes de ler o cookie. Isso evita `Date.now()` no prerender com Cache Components.

## Testes

```bash
npm test
```

Cobre e-mail, schemas, predicados de autorização e transições de status. Não há suíte de UI.

## Documentos relacionados

- [project-overview.md](project-overview.md) — o que o produto faz
- [prd/gestao-ocorrencias-condominio.md](prd/gestao-ocorrencias-condominio.md) — regras de negócio
- [plano/gestao-ocorrencias.md](plano/gestao-ocorrencias.md) — plano de implementação
- [DESIGN.md](DESIGN.md) — linguagem visual
