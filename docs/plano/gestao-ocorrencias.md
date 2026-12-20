# Plano de implementação — Gestão de Ocorrências

> Fonte: `docs/prd/gestao-ocorrencias-condominio.md`
> Data: 2026-12-17
> Estado do repositório: Next.js 16.5.1, React 19, Tailwind 4, `cacheComponents: true`. Sem domínio de condomínio, sem Shadcn, sem Supabase, sem TanStack Query. A página inicial ainda é a do create-next-app.

Este plano descreve como construir o recorte do PRD, spec por spec. A regra de negócio continua sendo a do PRD. Onde o PRD não escolhe o mecanismo, a escolha está marcada como **decisão de implementação**.

## 1. Como executar

Implementar na ordem da seção 14 do PRD, depois da preparação da seção 4 deste plano. Cada spec termina quando os critérios de aceite dela passam no navegador, nas duas áreas quando a spec vale para as duas.

Não antecipar comentário, status ou cancelamento dentro da abertura. A Spec 06 já deixa o lugar da conversa vazio. A Spec 07 e a Spec 08 preenchem as ações.

## 2. Decisões de implementação

Estas escolhas fecham o que o PRD deixou em aberto. Não mudam regra de negócio.

| Ponto | Decisão |
| --- | --- |
| Identificador visível | `bigint identity`. Na interface, `#OC-` + o número, como em `docs/screen.png` (`#OC-1042`). A URL usa o número: `/ocorrencias/1042`. |
| Chave do morador na sessão | O cookie guarda o id do morador, não o e-mail. Trocar o e-mail no cadastro não derruba quem já entrou. Nome e bloco/apartamento são lidos de novo a cada tela, então a edição aparece na hora. |
| Duração da identificação | Cookie persistente de 30 dias, `httpOnly`, `sameSite=lax`, `secure` em produção. Sair apaga o cookie. Atualizar a página mantém a pessoa. |
| Sessão do morador | `iron-session`, cookie `resident_session`. O morador não vira usuário do Supabase Auth. |
| Sessão do funcionário | Supabase Auth, e-mail e senha, cookie do `@supabase/ssr`. Só entra se a sessão existir e o e-mail normalizado for igual a `ADMIN_EMAIL`. |
| Conta da administração | Criada no painel do Supabase Auth, fora das telas. Não há seed de senha no repositório. |
| Leitura e escrita de dados | Só no servidor, com a service role. O browser não consulta tabela nem storage. |
| RLS | Ligado em todas as tabelas e no bucket, sem policy para `anon` nem `authenticated`. A service role continua passando. A autorização mora nas server actions e no data access. |
| Comentário cancelado | A linha permanece, com `removed_at`. A interface só lê `removed_at is null`. Não aparece o texto “comentário cancelado”. |
| Foto | Uma imagem `jpeg`, `png` ou `webp`, até 5 MB. HEIC é recusado com pedido para escolher outra imagem. Bucket privado `occurrence-photos`. O detalhe recebe URL assinada de 1 hora. |
| Lista longa | 20 itens por página, na URL (`pagina`), com “Mostrando X a Y de Z” e página anterior/próxima. O filtro zera a página. |
| Fuso e idioma | `America/Sao_Paulo`, textos em português, `lang="pt-BR"`. Data da lista: `24 out 2023`. Comentário: data e hora. |
| Nome do condomínio | `CONDO_NAME`, padrão `Residencial Aurora`. `APP_NAME`, padrão `CondoManager`. Não há seletor. |
| Cache | `cacheComponents` já está ligado. Sessão fica atrás de `Suspense`. Lista e detalhe não usam `use cache`: mudam o tempo todo e são por pessoa. TanStack Query cuida do refetch depois de criar, filtrar, comentar e mudar status. |
| Formulários | React Hook Form, Zod e Shadcn, no cliente e de novo no servidor com o mesmo schema. |

## 3. Arquitetura

```text
Browser
  formulário (RHF + Zod + Shadcn)
  TanStack Query
        │  server action
        ▼
page.tsx (Server Component, dentro de Suspense)
  _data-access / _actions     ← finos, conhecem o ator daquela área
        │
        ▼
src/services                  ← regra e validação; grava chamando /supabase
        │
        ▼
Supabase Postgres + Storage   ← service role, RLS sem policy pública
Supabase Auth                 ← só a senha do funcionário
```

As duas sessões não se autorizam. Cookie de morador não abre `/admin`. Sessão de funcionário não identifica um morador em `/morador`.

O `src/proxy.ts` só redireciona quando o cookie da área está ausente. A prova da sessão acontece no servidor, em toda leitura e em toda action. O proxy não consulta o banco.

Com Cache Components, ler cookie fora de `Suspense` quebra o build. O layout raiz não espera a sessão. Cada área autenticada coloca o miolo assim:

```tsx
<Suspense fallback={...}>
  <ConteudoAutenticado />
</Suspense>
```

`ConteudoAutenticado` chama `requireResident()` ou `requireStaff()` e redireciona para a entrada daquela área.

### Pastas

O padrão do projeto é `page.tsx` + `_components` + `_actions` + `_data-access`. A query e a regra que as duas áreas compartilham ficam em `src/services`, para não duplicar o filtro, a autoria e a transição de status. Componente usado só numa rota fica em `_components`. Componente de ocorrência usado nas duas áreas fica em `src/components/ocorrencias`. Shadcn fica em `src/components/ui`.

```text
src/
  proxy.ts
  app/
    layout.tsx
    page.tsx                         # duas portas: morador e administração
    (acesso)/
      morador/entrar/
      admin/entrar/
    (morador)/
      morador/
        layout.tsx                   # nome, bloco/apartamento, Sair
        page.tsx                     # lista
        ocorrencias/nova/
        ocorrencias/[id]/
    (admin)/
      admin/
        layout.tsx                   # sidebar 240px
        page.tsx                     # lista, primeira tela depois do login
        moradores/
        moradores/novo/
        moradores/[id]/
        ocorrencias/nova/
        ocorrencias/[id]/
  components/
    ui/
    ocorrencias/                     # chip de status, filtros, cartão, detalhe, conversa
  services/
    moradores/
    ocorrencias/
    comentarios/
    storage/
  lib/
    supabase/server.ts               # Auth do funcionário, anon key
    supabase/service.ts              # service role, server-only
    session/resident.ts
    session/staff.ts
    validation/
    format/
```

O banco fica na raiz, fora de `src/`:

```text
supabase/
  01_enums.sql
  02_residents.sql
  03_occurrences.sql
  04_comments.sql
  05_rls.sql
  06_storage.sql
  07_writes.sql
```

Cada rota com formulário ou lista segue:

```text
rota/
  page.tsx
  _components/content.tsx
  _actions/...
  _data-access/...
```

`page.tsx` não usa hook nem handler. `_components/content.tsx` é client quando há formulário, filtro, confirmação ou mutation.

### URL

| Caminho | Quem entra | O que é |
| --- | --- | --- |
| `/` | Qualquer um | Links para as duas entradas |
| `/morador/entrar` | Qualquer um | E-mail |
| `/morador` | Morador | Lista |
| `/morador/ocorrencias/nova` | Morador | Abertura |
| `/morador/ocorrencias/[id]` | Morador | Detalhe |
| `/admin/entrar` | Qualquer um | E-mail e senha |
| `/admin` | Funcionário | Lista, tela inicial |
| `/admin/moradores` | Funcionário | Lista alfabética |
| `/admin/moradores/novo` | Funcionário | Inclusão |
| `/admin/moradores/[id]` | Funcionário | Edição |
| `/admin/ocorrencias/nova` | Funcionário | Abertura como Administração |
| `/admin/ocorrencias/[id]` | Funcionário | Detalhe, com controle de status |

Filtros e página ficam na query: `?status=pendente&categoria=ruido&pagina=2`. Sem filtro, a lista é o conjunto inteiro daquela página. “Ver todas” apaga a query.

### Dados na interface

| Dado do morador | Cadastro da administração | Ocorrência e comentário | Cabeçalho do morador |
| --- | --- | --- | --- |
| Nome completo | sim | sim | sim |
| Bloco/apartamento | sim | sim | sim |
| E-mail | sim | não | não |
| Telefone | sim | não | não |

Autor funcionário aparece como **Administração**.

## 4. Preparação — antes da Spec 01

Objetivo: a base compila, o visual do `docs/DESIGN.md` está nos tokens, e o banco recusa acesso anônimo.

1. Dependências: `@supabase/supabase-js`, `@supabase/ssr`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `iron-session`, `server-only`. Shadcn pelo skill do projeto, no Tailwind 4. Componentes desta entrega: button, input, label, form, select, textarea, card, table, badge, alert-dialog, sonner.
2. Trocar Geist por Manrope (títulos) e Inter (texto). `lang="pt-BR"`. Fundo `#F7FAFC`, primária `#0F4C81`, cartão branco com borda `#EDF2F7` e sombra leve, raio 8px em controle e 16px em cartão, chip de status em pílula. Botão com altura mínima de 44px.
3. Chips: Pendente em âmbar/vermelho dessaturado, Em Análise em azul dessaturado, Resolvido em verde dessaturado, Cancelada em cinza. Texto escuro em todos.
4. Clientes Supabase: um para Auth do funcionário (anon key, cookies) e um de service role marcado com `import "server-only"`. Nunca importar a service role num client component.
5. Provider do TanStack Query num client component usado pelos layouts autenticados.
6. Variáveis:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ADMIN_EMAIL
RESIDENT_SESSION_SECRET
CONDO_NAME=Residencial Aurora
APP_NAME=CondoManager
```

`RESIDENT_SESSION_SECRET` com pelo menos 32 caracteres. A service role e o segredo do cookie não recebem prefixo `NEXT_PUBLIC_`.

7. Banco em `/supabase`, na raiz. Aplicar uma vez, nesta ordem, no SQL editor do Supabase ou via `psql`. As specs seguintes não reabrem o schema.

```text
supabase/01_enums.sql       categorias, status e autoria
supabase/02_residents.sql   morador, e-mail único, ordem alfabética, updated_at
supabase/03_occurrences.sql ocorrência, checks, índices da lista e dos filtros
supabase/04_comments.sql    comentário e índice dos visíveis (removed_at is null)
supabase/05_rls.sql         RLS forçado, sem policy, revoke de anon e authenticated, grant da service role
supabase/06_storage.sql     bucket privado occurrence-photos, 5 MB, jpeg/png/webp
supabase/07_writes.sql      set_occurrence_status, cancel_occurrence, remove_comment
supabase/08_service_role_grants.sql  grant da service role, se 05 já tinha sido aplicado sem isso
```

O que esses arquivos já garantem, e a aplicação não reimplementa em outra migration:

- E-mail único em `lower(btrim(email))`, gravado já normalizado.
- Autor morador exige `resident_id`. Autor administração exige `resident_id` nulo. Vale para ocorrência e comentário.
- Título até 120, descrição e comentário até 2000, local até 200, nome com pelo menos 3 caracteres, telefone com pelo menos 8 dígitos.
- Lista em `opened_at desc, id desc`. Há índice para a lista inteira, para status, para categoria e para os dois juntos. Status e comentário não alteram `opened_at`.
- Morador em ordem `pt-BR-x-icu`, desempate por id.
- Chave estrangeira com `on delete restrict`. Não há SQL de exclusão de morador nem de ocorrência.
- RLS ligado e forçado nas três tabelas, sem policy. `anon` e `authenticated` perdem grant em tabela e sequence. A service role recebe `select`, `insert`, `update` e `delete` nas três tabelas. Sem esse grant, a lista falha com `permission denied`.
- Bucket `occurrence-photos` privado, sem policy pública.

Pronto quando: o app sobe, a home deixa de ser o template, as duas entradas existem como páginas vazias no visual certo, e um request com a anon key não lê morador, ocorrência nem arquivo.

## 5. Spec 01 — Acesso da administração

A pessoa abre `/admin/entrar`, informa e-mail e senha e cai em `/admin`. A primeira tela útil ainda não lista ocorrência de verdade: até a Spec 05, `/admin` mostra a casca da área restrita (sidebar, nome do condomínio, Sair) e o estado vazio da lista.

Comportamento:

- E-mail e senha obrigatórios. E-mail malformado pede um e-mail válido e não chama o Auth.
- Comparação do e-mail ignora maiúsculas. A senha confere exatamente, via `signInWithPassword`.
- E-mail desconhecido, senha errada, ou e-mail que autentica no Supabase mas não é `ADMIN_EMAIL`: a mesma mensagem, “Acesso não concedido.” Não dizer qual campo falhou nem se o e-mail existe. Encerrar qualquer sessão que tenha sido criada nesse último caso.
- Sucesso grava o cookie do Supabase e redireciona para `/admin`.
- Atualizar mantém a sessão.
- Sair chama `signOut`, apaga o cookie e volta a `/admin/entrar`.
- `/admin` e filhos, sem sessão válida, redirecionam para `/admin/entrar`.
- Sessão de morador não conta. A entrada da administração sempre pede e-mail e senha.

Arquivos: `admin/entrar` com form client, action `signInAdmin` / `signOutAdmin`, `lib/session/staff.ts` com `requireStaff()`, layout de `admin` com a sidebar. Itens da sidebar neste momento: Ocorrências (ainda vazia), Sair. Cadastro de Moradores entra na Spec 02. Nova ocorrência entra na Spec 04.

A sidebar segue o mock só no que o recorte inclui: marca, nome do condomínio, “Administração”, Nova ocorrência quando existir, Ocorrências, Cadastro de Moradores, Sair. Ficam de fora busca do topo, sino, ajuda, suporte, configurações, dashboard e os três cartões de totais.

Pronto quando os cinco critérios de aceite da Spec 01 passam, inclusive o acesso direto a `/admin` sem sessão.

## 6. Spec 02 — Cadastro e edição de moradores

Só `requireStaff()`. Morador identificado cai na entrada da administração se tentar a URL.

Lista em `/admin/moradores`, ordem alfabética por `full_name` com collation `pt-BR-x-icu`, desempate por id. Colunas: nome, e-mail, bloco/apartamento, telefone, ação Editar. Sem excluir, sem inativar, sem busca.

Lista vazia: texto convidando a cadastrar o primeiro, com o caminho de incluir.

Formulário de incluir e de editar, os quatro campos obrigatórios:

- Nome: depois do trim, pelo menos 3 caracteres.
- E-mail: formato válido; gravado em minúsculas, sem espaço nas pontas.
- Bloco/apartamento: texto livre, depois do trim não pode ficar vazio. Exemplo de placeholder: “Apt 402, Bloco C”.
- Telefone: o texto guardado é o digitado, trimado; a validação conta dígitos e exige pelo menos 8.

E-mail repetido, na inclusão ou na edição para outro morador, não grava e diz que o e-mail já está cadastrado. Na edição, o próprio e-mail atual pode ser salvo de novo. Conflito não apaga o cadastro anterior.

Cancelar a edição volta à lista sem gravar.

A edição de nome ou bloco/apartamento não reescreve ocorrência: o detalhe e o comentário leem o morador atual pelo `resident_id`. A edição de e-mail só muda a próxima entrada.

Pronto quando dá para incluir, ver em ordem alfabética, editar, recusar duplicado e inválido, e comprovar que não há exclusão nem acesso sem ser o funcionário.

## 7. Spec 03 — Acesso do morador por e-mail

`/morador/entrar` pede só o e-mail.

- Vazio ou malformado: pede um e-mail válido e não consulta a tabela.
- Normaliza com trim e minúsculas. Se existe, grava `resident_session` com o id e abre `/morador`.
- Se não existe: “Cadastro não encontrado. Procure a administração.” Não listar e-mails.
- A área mostra nome completo e bloco/apartamento atuais. Não mostra telefone nem e-mail.
- Atualizar mantém. Sair apaga só o cookie do morador e volta a `/morador/entrar`. Não mexe na sessão do funcionário.
- A conta `ADMIN_EMAIL` não vira morador. O funcionário, para a área do morador, precisa de um e-mail cadastrado na Spec 02.
- Morador que abre `/admin` cai em `/admin/entrar`.

Até a Spec 05, `/morador` é a casca identificada e o estado vazio da lista.

Pronto quando entrar, recusar e-mail desconhecido, permanecer ao atualizar, sair, e a identificação não abre a administração.

## 8. Spec 04 — Abertura de ocorrência

As duas áreas ganham Nova ocorrência. O formulário é o mesmo componente, recebido pela action da área. A action do morador grava `author_kind = morador` e o `resident_id` da sessão. A action do funcionário grava `author_kind = administracao` e `resident_id` nulo. Não há campo de autor.

Campos: título, descrição, categoria, local, foto opcional. Categoria é select: Manutenção, Ruído, Limpeza.

Validação de servidor, igual à do cliente:

- Título, descrição e local obrigatórios depois do trim. Limites 120, 2000 e 200.
- Categoria exatamente um dos três valores do enum.
- Foto ausente é válida.
- Foto presente: uma só, `image/jpeg`, `image/png` ou `image/webp`, até 5 MB. Outro arquivo não cria a ocorrência e o texto permanece.

Gravação com foto:

1. Validar tudo.
2. Enviar o arquivo para `photos/{uuid}.{ext}` no bucket privado.
3. Inserir a ocorrência com `photo_path`, status `pendente`, `opened_at = now()`.
4. Se o insert falhar, apagar o arquivo e devolver o formulário preenchido.
5. Se o upload falhar, não inserir.

Sem foto, só o insert. Cada confirmação bem-sucedida cria uma ocorrência. O botão desabilita enquanto envia, para evitar duplo clique acidental; dois envios que o servidor aceitar continuam sendo duas ocorrências, como o PRD pede.

Sucesso redireciona para o detalhe daquela área. O detalhe mínimo desta spec mostra identificador, título, descrição, categoria, local, status Pendente, data, autor e a foto quando houver. A Spec 06 completa o contrato do detalhe; não deixar a abertura cair numa tela morta.

Quem não está identificado não alcança o formulário.

Pronto quando morador e funcionário abrem com e sem foto, o autor exibido está certo, e arquivo inválido ou falha de upload não deixam linha no banco.

## 9. Spec 05 — Lista e filtros

`/admin` passa a ser esta lista. `/morador` também. O conjunto é o mesmo: todas as ocorrências do condomínio, de qualquer autor.

Cada item: identificador, título, categoria, local, data de abertura, status. Sem foto, sem descrição, sem e-mail, sem telefone.

Administração, no espírito do mock: tabela com colunas ID, Categoria/Título, Local, Data, Status, Ações. A ação é abrir o detalhe. Filtros numa faixa: Status, Categoria e botão Filtrar. Sem campo de busca.

Morador: os mesmos fatos em cartões de uma coluna, margem lateral de 16px, filtros empilhados, confortável no celular.

Filtro:

- Status: Todos, Pendente, Em Análise, Resolvido, Cancelada.
- Categoria: Todas, Manutenção, Ruído, Limpeza.
- Os dois valem juntos, só depois de Filtrar.
- Valor fora desses conjuntos não é oferecido; se vier na URL, a action ignora e trata como Todos / Todas.
- Cancelada já entra no filtro, mesmo antes da Spec 08 produzir esse status.

Vazios, com textos diferentes:

- Nenhuma ocorrência no condomínio: ainda não há registros, e o botão Nova ocorrência.
- Há ocorrências, mas o filtro não acha nenhuma: nada atende aos filtros, com caminho para ver todas.

Falha de carga: mensagem de que não foi possível carregar e um botão para tentar de novo. Não renderizar uma lista parcial como se fosse o total.

Paginação de 20, contagem “Mostrando 1 a 20 de N”, anterior e próxima. A ordem estável é a da seção 4.

TanStack Query: `queryKey` inclui status, categoria e página. `queryFn` chama a server action de leitura daquela área, que de novo exige a sessão. `initialData` vem do `page.tsx`. Filtrar faz `router.replace` na query e a query observa a URL. Mutation futura invalida a chave da lista.

Navegação da administração fica completa no recorte: Nova ocorrência, Ocorrências, Cadastro de Moradores, Sair.

Pronto quando as duas áreas mostram o mesmo conjunto ordenado, o filtro combinado funciona, os dois vazios são distintos, e busca, totais, sino e configurações não estão na tela.

## 10. Spec 06 — Detalhe da ocorrência

`/morador/ocorrencias/[id]` e `/admin/ocorrencias/[id]`. Qualquer identificado abre qualquer ocorrência.

Mostra: identificador, título, descrição, categoria, local, status, data de abertura, autor, foto se houver, conversa, volta à lista.

Autor morador: nome e bloco/apartamento atuais, por join em `residents`. Autor administração: “Administração”.

Foto: o serviço gera URL assinada. Sem `photo_path`, não há moldura. Se a imagem não carregar, o texto permanece e a foto é informada como indisponível.

Conversa: comentários com `removed_at is null`, ordem `created_at asc`, texto, autor e data e hora. Nenhum comentário: “Ainda não há comentários.” Esta spec não publica nem cancela.

Id que não existe, ou id que não é número: “Esta ocorrência não existe”, com volta à lista. Não mostrar dados de outro registro.

Sem identificação, a URL do detalhe volta à entrada da área e não vaza o conteúdo.

Pronto quando outro morador vê o registro completo sem contato, a autoria Administração está certa, e os três ausentes (foto, comentário, id) têm resposta clara.

## 11. Spec 07 — Comentários

No detalhe, se o status não é Cancelada, há um campo de texto e Publicar. Limite 2000, obrigatório depois do trim. Vazio não publica.

O comentário entra no fim, com o autor da sessão e `created_at`. Morador vê nome e bloco/apartamento atuais. Funcionário vê Administração. E-mail e telefone não aparecem. Vários comentários da mesma pessoa são permitidos.

Cancelar comentário só no comentário cujo autor é a sessão atual. O morador compara `resident_id`. O funcionário só cancela comentário `administracao`. O botão não aparece para o resto.

Confirmação no alert-dialog: o comentário deixará de aparecer para todos. Confirmar chama `remove_comment` em `supabase/07_writes.sql`, com o id, o `author_kind` da sessão e o `resident_id` (nulo para a Administração). Desistir não chama a função. Retorno `false` na segunda confirmação: a conversa segue sem ele, sem erro assustador.

Ocorrência Cancelada: sem campo, com a frase de que não é possível comentar. Comentários já publicados continuam. O autor ainda cancela o seu.

Falha ao publicar: o comentário não entra na lista e o texto digitado fica no campo.

Depois de publicar ou cancelar, invalidar a query do detalhe. A lista não mostra comentário e não muda de ordem.

Pronto quando os três status ativos aceitam comentário, as duas áreas veem o mesmo texto, só o autor cancela com confirmação, o comentário some, e Cancelada bloqueia comentário novo.

## 12. Spec 08 — Status e cancelamento da ocorrência

As ações ficam no detalhe. A lista só reflete o status.

Controle do funcionário, visível apenas se o status atual é Pendente, Em Análise ou Resolvido: três opções, nunca Cancelada. Morador não vê esse controle. Escolher o status atual não grava.

A mudança chama `set_occurrence_status` em `supabase/07_writes.sql`. A função só aceita Pendente, Em Análise e Resolvido, só parte de um desses três, e não grava quando o destino é o status atual. Retorno nulo: reler o status. Se já está Cancelada, recusar e mostrar Cancelada. Se a gravação falhou por outro motivo, manter o status anterior e avisar que não foi possível atualizar.

Cancelar ocorrência:

- Só no detalhe.
- Só o autor. Morador só a própria (`resident_id` da sessão). Funcionário só as de autoria Administração. Funcionário não cancela a do morador. Morador não cancela a de outro nem a da Administração.
- Só se o status atual é Pendente ou Em Análise. Resolvida não mostra o botão.
- O dialog explica: continua visível como Cancelada, não volta a ser tratada, não aceita comentário novo.
- Desistir não chama a função.
- Confirmar chama `cancel_occurrence` em `supabase/07_writes.sql`, com o id, o `author_kind` da sessão e o `resident_id` (nulo para a Administração). A função só grava se o status ainda é Pendente ou Em Análise e a autoria confere.

Retorno nulo porque alguém já marcou Resolvido: recusar e mostrar Resolvido. Retorno nulo porque já está Cancelada: mostrar Cancelada, sem voltar.

Cancelada não mostra controle de status nem Cancelar ocorrência. Texto, local, categoria, foto, identificador e comentários antigos permanecem. O campo de comentário novo some, como a Spec 07 já define.

A mudança não altera `opened_at`.

Pronto quando o funcionário percorre os três status nos dois sentidos, o autor cancela só Pendente e Em Análise com confirmação, Resolvida e autoria alheia recusam, e a corrida contra Resolvido não apaga o status novo.

## 13. Testes

Teste automático no que é regra pura, sem browser:

- Normalização de e-mail.
- Schemas Zod: limites, telefone com menos de 8 dígitos, categoria fora das três, foto com tipo errado.
- Predicados de autorização: quem cancela ocorrência, quem cancela comentário, quem vê o controle de status.
- A action de status chama `set_occurrence_status` e a de cancelar chama `cancel_occurrence`. O teste cobre a matriz Pendente, Em Análise, Resolvido e Cancelada, inclusive “mesmo status não muda” e “Cancelada não é destino do controle”.

O aceite do PRD é de ponta a ponta. Ao fechar cada spec, percorrer os Dado/Quando/Então no navegador, na largura do dashboard e, na área do morador, numa largura de celular. Specs que compartilham lista, detalhe ou sessão pedem uma passada na outra área antes de seguir.

Não há suite de exclusão de morador: a ausência do botão e a ausência da action são a verificação.

## 14. Ordem de trabalho

1. Preparação — tokens, Shadcn, clientes, SQL de `/supabase` na ordem `01` a `07`, home com as duas portas.
2. Spec 01 — Acesso da administração.
3. Spec 02 — Cadastro e edição de moradores.
4. Spec 03 — Acesso do morador por e-mail.
5. Spec 04 — Abertura de ocorrência.
6. Spec 05 — Lista e filtros.
7. Spec 06 — Detalhe da ocorrência.
8. Spec 07 — Comentários.
9. Spec 08 — Status e cancelamento da ocorrência.

A conta `ADMIN_EMAIL` precisa existir no Supabase Auth antes de demonstrar a Spec 01. O primeiro morador de demonstração nasce na tela da Spec 02, não num seed obrigatório.

## 15. Fora deste plano

Continua fora, como na seção 6 do PRD: senha do morador, recuperação de senha, segunda conta de funcionário, auto-cadastro, exclusão de morador, mais de um condomínio, editar ocorrência ou comentário, apagar o que outra pessoa criou, reabrir Cancelada, segunda foto, busca por texto, indicadores, sino, suporte, configurações e aviso por e-mail.
