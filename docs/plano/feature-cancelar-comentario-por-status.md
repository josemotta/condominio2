# Plano de implementação — Cancelar comentário só em Pendente e Em Análise

> Fonte: `docs/prd/feature-cancelar-comentario-por-status.md`
> Data: 2026-12-21
> Estado do repositório: o cancelamento do próprio comentário já existe nas duas áreas. Hoje `canRemoveComment` só confere autoria. `remove_comment` em `supabase/07_writes.sql` grava `removed_at` sem olhar o status da ocorrência. O detalhe compartilhado está em `src/components/ocorrencias/occurrence-detail.tsx`.

Este plano descreve como restringir o cancelamento já existente. A regra de negócio continua sendo a do PRD da feature. Onde o PRD não escolhe o mecanismo, a escolha está marcada como **decisão de implementação**.

Não apagar, mover nem reescrever `docs/prd/feature-cancelar-comentario-por-status.md`. Esse arquivo é a fonte desta entrega. Ao terminar as duas specs, só o status do cabeçalho passa para `Implementada`.

## 1. Como executar

Implementar na ordem da seção 14 do PRD da feature. A Spec 01 termina quando os critérios de aceite dela passam no navegador, nas duas áreas. A Spec 02 só começa depois disso.

Não recriar o cancelamento, o diálogo, a sessão nem a publicação de comentário. Não mudar `canComment`: Resolvida continua aceitando comentário novo; Cancelada continua bloqueando.

Antes de demonstrar a Spec 01 no banco já aplicado, executar o SQL novo da seção 4. Sem isso, a tela pode esconder o botão e uma confirmação atrasada ainda gravaria `removed_at`.

## 2. Decisões de implementação

Estas escolhas fecham o que o PRD deixou em aberto. Não mudam regra de negócio.

| Ponto                         | Decisão                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Onde mora a regra de tela     | Estender `canRemoveComment` em `src/lib/authz/predicates.ts` para receber também o status da ocorrência, no mesmo objeto do comentário ou como argumento extra. Continua verdadeiro só para o autor e só se o status for `pendente` ou `em_analise`. As chamadas atuais em `predicates.test.ts` e em `getOccurrence` precisam passar esse status.                                                                                                                                                                                                          |
| Onde mora a regra de gravação | A função `remove_comment` só atualiza se o comentário ainda está visível, a autoria confere **e** o status atual da ocorrência é `pendente` ou `em_analise`. A checagem no `UPDATE` fecha a corrida: o status vale no momento da confirmação.                                                                                                                                                                                                                                                                                                              |
| SQL já aplicado               | Não reescrever `supabase/07_writes.sql` como único caminho. Acrescentar `supabase/09_remove_comment_status.sql` com `create or replace function public.remove_comment(...)`, o mesmo `search_path`, `revoke` e `grant execute` à `service_role`. Ambiente novo aplica `01` a `07` e depois `09`. `08` continua só para o caso antigo de grant. Reaplicar `07` depois de `09` devolve a função antiga; nesse caso, rodar `09` de novo.                                                                                                                      |
| Retorno da função             | Continua `boolean`. `true` se uma linha mudou. `false` se nada mudou. A função não devolve o motivo, como as outras writes.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Recusa com motivo             | Se o RPC devolver `false`, o serviço relê o comentário e o status da ocorrência e escolhe a mensagem. Comentário já com `removed_at`: sucesso com `removed: false`, conversa segue sem ele, como hoje. Autoria alheia ou comentário inexistente: `success: false` e `"Não foi possível cancelar o comentário."`, sem retirar nada. Status `resolvido` ou `cancelada` só depois de confirmar que quem pediu é o autor: `"Não é possível cancelar o comentário neste status."` Falha de banco ou falha ao reler: `"Não foi possível cancelar o comentário."` |
| Contrato da action            | As actions `removeResidentComment` e `removeAdminComment` continuam finas: autenticam e chamam `removeComment`. O tipo de retorno pode continuar `ActionResult<{ removed: boolean }>`. A recusa de status usa `success: false` e a frase do PRD.                                                                                                                                                                                                                                                                                                           |
| Detalhe                       | `getOccurrence` já tem o status da ocorrência ao montar cada comentário. Passar esse status para `canRemoveComment`. O botão some quando `canRemove` é falso. Não criar botão desabilitado.                                                                                                                                                                                                                                                                                                                                                                |
| Diálogo                       | Manter o texto atual da confirmação. Em recusa, fechar o diálogo, invalidar o detalhe e mostrar a mensagem junto do comentário ou logo abaixo da conversa. Hoje `RemoveCommentButton` ignora `success: false`; isso precisa mudar para a frase do PRD aparecer.                                                                                                                                                                                                                                                                                            |
| Comentário novo               | Sem mudança em `publishComment`, `canComment` nem no formulário.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Áreas                         | Uma mudança no predicado, no serviço e no detalhe compartilhado cobre morador e administração. Não duplicar regra nas pages.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Testes                        | Ampliar `src/lib/authz/predicates.test.ts`. O script `npm test` já inclui esse arquivo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Documentos desta feature      | Spec 02 atualiza só `docs/project-overview.md` e `docs/prd/gestao-ocorrencias-condominio.md`. Não editar `docs/architecture.md`, o plano histórico, o README nem o PRD da feature, salvo o status final.                                                                                                                                                                                                                                                                                                                                                   |

## 3. O que já existe e não se reconstrói

```text
Detalhe /morador/ocorrencias/[id] e /admin/ocorrencias/[id]
  page.tsx → _data-access → getOccurrence
  _components → OccurrenceDetailScreen
  _actions → removeResidentComment / removeAdminComment
        │
        ▼
src/services/comentarios/comments.ts  → removeComment → rpc remove_comment
src/lib/authz/predicates.ts           → canRemoveComment
src/components/ocorrencias/occurrence-detail.tsx → botão e diálogo
```

As duas sessões continuam independentes. A action continua chamando `requireResident()` ou `requireStaff()` antes de qualquer escrita. A service role continua só no servidor.

`publishComment` já recusa ocorrência Cancelada e aceita Resolvida. Isso permanece.

## 4. Spec 01 — Cancelar comentário só em Pendente e Em Análise

### 4.1 Banco

Criar `supabase/09_remove_comment_status.sql`.

Substituir `public.remove_comment(bigint, public.author_kind, bigint)` para o `UPDATE` em `comments` só valer quando:

- `id` é o pedido
- `removed_at is null`
- `author_kind` e `resident_id` conferem com a sessão (`is not distinct from`)
- a ocorrência do comentário está `pendente` ou `em_analise`

Fazer isso com join ou `exists` na mesma sentença do `UPDATE`, para a corrida não gravar depois de Resolvida ou Cancelada. Manter `security` no padrão atual da função (`search_path = public`). Revogar `public`, `anon` e `authenticated`. Conceder `execute` só à `service_role`.

Não criar tabela, coluna, índice ou policy nova. Não apagar linha de comentário.

Aplicar o arquivo no SQL editor do Supabase antes do aceite no navegador.

### 4.2 Predicado e leitura do detalhe

Em `canRemoveComment`, exigir autor **e** status `pendente` ou `em_analise`.

Atualizar a chamada em `getOccurrence`, que já percorre os comentários visíveis e já conhece `row.status`.

Atualizar as chamadas atuais de `canRemoveComment` em `predicates.test.ts` para passar o status, e cobrir:

- autor + `pendente` → verdadeiro
- autor + `em_analise` → verdadeiro
- autor + `resolvido` → falso
- autor + `cancelada` → falso
- outro morador, mesmo em `pendente` → falso
- funcionário em comentário de morador → falso
- funcionário em comentário da Administração + `pendente` → verdadeiro
- morador em comentário da Administração → falso

Não alterar os testes de `canCancelOccurrence` nem de `canChangeStatus`.

### 4.3 Serviço e actions

Em `removeComment`:

1. Chamar o RPC `remove_comment` com o ator da sessão, como hoje.
2. Se o RPC falhar, registrar o erro e devolver a falha genérica.
3. Se devolver `true`, sucesso com `removed: true`.
4. Se devolver `false`, reler o comentário (`occurrence_id`, `removed_at`, autoria) e o status da ocorrência. Se a releitura falhar, devolver a falha genérica.
5. Comentário já removido: sucesso com `removed: false`.
6. Quem pediu não é o autor, ou o comentário não existe: `success: false` e `"Não foi possível cancelar o comentário."` O comentário permanece.
7. Autor e status `resolvido` ou `cancelada`: `success: false` e a frase `"Não é possível cancelar o comentário neste status."`
8. Qualquer outro `false`: recusa genérica; o comentário permanece.

As actions das duas áreas não ganham regra própria. Continuam só autenticando e repassando o resultado.

Não mudar a assinatura usada pelo detalhe, salvo se o retorno da recusa precisar de campo novo. Preferir `message` em `ActionResult`, que a tela já sabe ler em outras ações.

### 4.4 Tela

`OccurrenceDetailScreen` já esconde o botão quando `comment.canRemove` é falso. Com o predicado novo, Resolvida e Cancelada deixam de mostrar **Cancelar comentário**. O texto do comentário permanece. Resolvida continua mostrando o formulário. Cancelada continua mostrando “Não é possível comentar nesta ocorrência.”

Em `RemoveCommentButton`:

- Desistir não chama a action.
- Confirmar chama a action.
- Sucesso: fecha o diálogo e atualiza o detalhe.
- Recusa de status: fecha o diálogo, atualiza o detalhe e mostra `"Não é possível cancelar o comentário neste status."`
- Falha genérica: o comentário permanece e a pessoa vê `"Não foi possível cancelar o comentário."`

Invalidar a query do detalhe e a da lista, como o `refresh` atual já faz. A lista não mostra comentário; a invalidação só mantém o padrão das outras ações.

Não alterar o diálogo de cancelar ocorrência nem o controle de status.

### 4.5 Aceite da Spec 01

Percorrer no navegador, nas duas áreas:

1. Autor cancela o próprio comentário em Pendente e em Em Análise. O comentário some para a outra área também.
2. Em Resolvida, o autor vê o texto, não vê o botão, e ainda publica comentário novo.
3. Em Cancelada, o autor vê o texto, não vê o botão, e não vê o formulário.
4. Funcionário devolve Resolvida para Em Análise. O autor volta a ver o botão e consegue cancelar, inclusive comentário publicado enquanto estava Resolvida.
5. Comentário de outra pessoa não mostra o botão.
6. Funcionário não vê o botão em comentário de morador. Morador não vê o botão em comentário da Administração.
7. Abrir o diálogo em Pendente, mudar o status para Resolvida ou Cancelada em outra sessão, confirmar: o comentário permanece e aparece a frase do PRD.
8. Desistir na confirmação mantém o comentário.

Rodar `npm test` antes de fechar a spec.

Pronto quando a definição de pronto da Spec 01 do PRD da feature estiver demonstrada.

## 5. Spec 02 — Atualizar a regra documentada

Só depois da Spec 01.

Em `docs/project-overview.md`:

- O morador cancela o próprio comentário somente enquanto a ocorrência está Pendente ou Em Análise.
- A administração cancela comentário da Administração com o mesmo limite de status.
- Resolvida continua aceitando comentário.
- Cancelada continua sem comentário novo. Acrescentar que também não há cancelamento de comentário.

Em `docs/prd/gestao-ocorrencias-condominio.md`, só o ponto do comentário:

- Visão geral: o autor retira o próprio comentário só em Pendente e Em Análise.
- Funcionalidades essenciais: o cancelamento do próprio comentário leva o mesmo limite de status.
- Regra 16: o autor cancela o próprio comentário só em Pendente e Em Análise. Resolvida e Cancelada não permitem.
- Fluxo 2: o cancelamento do comentário vale enquanto a ocorrência está Pendente ou Em Análise.
- Critério de aceite da seção 9 que fala em cancelar o próprio comentário: incluir o limite de status.
- Spec 07: descrição, regras, o caso de Cancelada, o critério de aceite e a definição de pronto. O autor **não** cancela mais o comentário em Cancelada. Resolvida continua aceitando comentário novo e deixa de permitir cancelar.
- Spec 08, no impacto e no texto que diz que Cancelada ainda permite cancelar o próprio comentário: alinhar à regra nova.

Não reescrever o PRD inicial inteiro. Não editar o PRD da feature, salvo marcar `Implementada` quando as duas specs fecharem.

Pronto quando os dois documentos descrevem a mesma regra da Spec 01 e ainda dizem que Resolvida aceita comentário novo.

## 6. Testes

Automático, sem browser:

- Predicado `canRemoveComment` na matriz de autor, não autor e quatro status.

Aceite no navegador: os Dado/Quando/Então da Spec 01, nas duas áreas, e a corrida de status. Spec 02 confere só o texto dos dois documentos.

Não há suíte de UI. A ausência do botão em Resolvida e Cancelada se verifica na tela.

## 7. Ordem de trabalho

1. SQL `supabase/09_remove_comment_status.sql` e aplicação no banco em uso.
2. Predicado, leitura do detalhe e testes.
3. Serviço `removeComment` e recusa com a frase do PRD.
4. Diálogo do detalhe compartilhado.
5. Aceite da Spec 01 nas duas áreas.
6. Spec 02 — overview e PRD inicial.
7. Marcar o PRD da feature como `Implementada`.

Seguir essa ordem evita esconder o botão sem fechar a gravação, e evita documentar regra ainda não entregue.

## 8. Fora deste plano

Continua fora, como na seção 6 do PRD da feature: exclusão física do comentário, cancelar comentário alheio, editar texto, mudar a regra de comentário novo, mudar status ou cancelamento da ocorrência, aviso por e-mail, e atualizar arquitetura, plano histórico ou README.

O PRD da feature permanece em `docs/prd/feature-cancelar-comentario-por-status.md`.
