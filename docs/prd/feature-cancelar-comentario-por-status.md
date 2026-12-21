# PRD — Cancelar comentário só em Pendente e Em Análise

> Tipo: PRD de feature · Data: 2026-12-21
> **Status:** Aguardando implementação
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

O autor já pode cancelar o próprio comentário no detalhe da ocorrência. Hoje essa ação vale em qualquer status, inclusive Resolvida e Cancelada. Esta feature restringe o cancelamento: o autor só retira o próprio comentário enquanto a ocorrência está Pendente ou Em Análise.

O restante do cancelamento permanece. Pede confirmação, o comentário some para todos e a ocorrência continua. Comentário novo em Resolvida continua permitido. Em Cancelada, comentário novo continua bloqueado.

Esta feature substitui, neste ponto, a Regra 16 e o trecho correspondente da Spec 07 do PRD inicial `docs/prd/gestao-ocorrencias-condominio.md`.

## 2. Problema que resolve

Depois que a ocorrência é resolvida ou cancelada, o comentário ainda pode ser retirado. Isso apaga parte da conversa de um caso já encerrado ou já fechado para tratamento. Quem lê o detalhe depois pode não ver o que foi dito no andamento.

A restrição mantém a conversa estável quando o caso não está mais Pendente nem Em Análise, e ainda deixa o autor corrigir o que escreveu enquanto o caso está em tratamento.

## 3. Público-alvo

- Morador identificado, autor de um comentário em ocorrência do condomínio.
- Funcionário da administração, autor de um comentário da Administração.

Quem não é o autor daquele comentário não ganha ação nova.

## 4. Objetivo do recorte atual

Fazer o cancelamento do próprio comentário seguir o status atual da ocorrência: permitido só em Pendente e Em Análise, nas duas áreas, com recusa clara quando o status já não permite.

## 5. Funcionalidades

**Essenciais:**

- O autor vê Cancelar comentário somente no próprio comentário e somente se a ocorrência está Pendente ou Em Análise.
- Em Resolvida ou Cancelada, o botão some e o texto do comentário continua visível.
- Resolvida continua aceitando comentário novo. Cancelada continua sem comentário novo.
- Se a ocorrência volta de Resolvida para Pendente ou Em Análise, o cancelamento volta a ser oferecido ao autor.
- Confirmação atrasada, depois que o status deixou de permitir, é recusada com a frase “Não é possível cancelar o comentário neste status.”
- A visão do produto e o PRD inicial passam a descrever essa regra.

**Desejáveis:**

- Nenhum item desejável neste recorte. O que ficou de fora está na seção 6.

## 6. Fora do escopo

- Criar um cancelamento novo. A ação, a confirmação e o desaparecimento do comentário já existem.
- Apagar a linha do comentário. O cancelamento continua sendo retirada da conversa, sem texto substituto.
- Administração cancelar comentário de morador, ou morador cancelar comentário da Administração ou de outro morador.
- Editar o texto de um comentário.
- Mudar quando se pode publicar comentário novo, salvo o que já vale: Cancelada não aceita comentário novo; Pendente, Em Análise e Resolvida aceitam.
- Mudar o cancelamento da ocorrência, a mudança de status ou a reabertura de Cancelada.
- Aviso por e-mail ou push quando um comentário é cancelado.
- Atualizar `docs/architecture.md`, o plano histórico ou o README neste recorte.

## 7. Regras de negócio

- Regra 1: Somente o autor cancela o próprio comentário. Morador cancela só comentário de morador cujo autor é ele. Administração cancela só comentário da Administração.
- Regra 2: O autor cancela o próprio comentário somente quando o status atual da ocorrência é Pendente ou Em Análise.
- Regra 3: Em ocorrência Resolvida, comentário novo continua permitido. Cancelar comentário não é permitido enquanto o status for Resolvida.
- Regra 4: Em ocorrência Cancelada, comentário novo continua bloqueado. Cancelar comentário também não é permitido.
- Regra 5: Cancelar comentário olha o status atual. Se o funcionário leva Resolvida de volta a Pendente ou Em Análise, o autor volta a poder cancelar o próprio comentário.
- Regra 6: Cancelada não volta. Nela, o cancelamento de comentário permanece bloqueado.
- Regra 7: O cancelamento pede confirmação. Desistir não altera nada. Confirmar faz o comentário deixar de aparecer para todos. Não há texto “comentário cancelado”. A ocorrência permanece.
- Regra 8: A regra vale no momento da confirmação, não no momento em que o diálogo abriu. Se o status já for Resolvida ou Cancelada, a confirmação é recusada, o comentário permanece e a pessoa vê “Não é possível cancelar o comentário neste status.”
- Regra 9: Quem não é o autor não recebe a ação. Tentativa fora da tela é recusada e o comentário permanece.
- Regra 10: Quem não está identificado não cancela comentário.
- Regra 11: Esta regra vale nas duas áreas, morador e administração, sobre a mesma ocorrência.

## 8. Fluxos principais

### Fluxo 1 — Autor cancela comentário com a ocorrência em tratamento

1. O morador ou o funcionário abre o detalhe de uma ocorrência Pendente ou Em Análise.
2. No próprio comentário, vê Cancelar comentário.
3. Aciona a ação, lê que o comentário deixará de aparecer para todos e confirma.
4. O comentário some da conversa para todos. A ocorrência permanece.

### Fluxo 2 — Autor abre detalhe Resolvida ou Cancelada

1. A pessoa abre o detalhe.
2. Os comentários já feitos continuam visíveis, inclusive os dela.
3. No próprio comentário, Cancelar comentário não aparece.
4. Se a ocorrência está Resolvida, o campo de comentário novo permanece. Se está Cancelada, o detalhe informa que não é possível comentar.

### Fluxo 3 — Status muda antes da confirmação

1. O autor abre Cancelar comentário com a ocorrência Pendente ou Em Análise.
2. Antes de confirmar, o funcionário leva a ocorrência a Resolvida, ou o autor da ocorrência a cancela.
3. O autor confirma o cancelamento do comentário.
4. O sistema recusa, o comentário permanece, o detalhe atualiza, o botão some e aparece “Não é possível cancelar o comentário neste status.”

### Fluxo 4 — Funcionário reabre ocorrência Resolvida

1. A ocorrência está Resolvida. O autor não vê Cancelar comentário.
2. O funcionário volta o status para Pendente ou Em Análise.
3. O autor volta a ver Cancelar comentário no próprio comentário e pode cancelá-lo pelo Fluxo 1.

## 9. Critérios de aceite

- O autor consegue cancelar o próprio comentário em ocorrência Pendente e em ocorrência Em Análise, nas duas áreas.
- O autor não vê Cancelar comentário quando a ocorrência está Resolvida ou Cancelada.
- Em Resolvida, qualquer identificado continua conseguindo publicar comentário novo.
- Em Cancelada, continua sem campo de comentário novo e com a explicação de que não é possível comentar.
- Quando Resolvida volta a Pendente ou Em Análise, o autor volta a ver Cancelar comentário no próprio comentário.
- O sistema não oferece cancelar comentário de outra pessoa.
- Quando a confirmação ocorre depois de a ocorrência ter ficado Resolvida ou Cancelada, o sistema recusa, mantém o comentário e mostra “Não é possível cancelar o comentário neste status.”
- Desistir na confirmação mantém o comentário.
- `docs/project-overview.md` e o PRD inicial descrevem o cancelamento de comentário só em Pendente e Em Análise, e mantêm comentário novo em Resolvida.

## 10. Stack

A feature reutiliza a stack já existente: Next.js, React, TypeScript, Tailwind, Shadcn, React Hook Form, Zod, TanStack Query, sessão de morador, autenticação do funcionário e persistência no servidor. Não entra biblioteca nova.

## 11. Justificativa da stack

O detalhe, a conversa, a confirmação e a sessão das duas áreas já existem. A feature só muda quando o cancelamento do próprio comentário é oferecido e aceito.

## 12. Fases de construção

### Fase 1 — Restringir o cancelamento

Objetivo: o autor só cancela o próprio comentário enquanto a ocorrência está Pendente ou Em Análise, com recusa clara nos demais status.

Specs:

- Spec 01 — Cancelar comentário só em Pendente e Em Análise

### Fase 2 — Alinhar a regra documentada

Objetivo: a visão atual do produto e o PRD inicial deixam de autorizar cancelamento de comentário em Resolvida e Cancelada.

Specs:

- Spec 02 — Atualizar a regra documentada do cancelamento de comentário

## 13. Specs funcionais detalhadas

> Cada spec deve ser autossuficiente: um agente de codificação vai ler SÓ esta spec (mais as dependências) para montar o plano técnico e implementar. Preencha todos os campos; se um não se aplica, escreva "Não se aplica" e o porquê.

### Spec 01 — Cancelar comentário só em Pendente e Em Análise

- **Fase:** Fase 1 — Restringir o cancelamento
- **Objetivo (o quê):** O autor cancela o próprio comentário somente quando a ocorrência está Pendente ou Em Análise. Em Resolvida ou Cancelada, a ação não é oferecida e uma confirmação atrasada é recusada.
- **Intenção (por quê):** A conversa de um caso resolvido ou cancelado precisa permanecer legível. O autor ainda pode retirar o que escreveu enquanto o caso está em tratamento.
- **Contexto:** O detalhe da ocorrência, nas áreas de morador e de administração, já mostra a conversa. O autor já vê Cancelar comentário no próprio comentário, confirma e o texto some para todos. Hoje isso vale em qualquer status. Comentário novo já é permitido em Pendente, Em Análise e Resolvida, e bloqueado em Cancelada. O funcionário já move o status entre Pendente, Em Análise e Resolvida, nos dois sentidos. Cancelada é definitiva. Esta spec não recria o cancelamento; restringe quando ele vale. Substitui, neste ponto, a Spec 07 do PRD inicial, que permitia cancelar comentário também em Resolvida e Cancelada.
- **Atores:** Morador identificado, autor de comentário de morador. Funcionário autenticado, autor de comentário da Administração. Os demais identificados só leem a conversa.
- **Descrição do comportamento:** No detalhe, cada comentário visível mostra autor, data e hora e texto. Se a pessoa é o autor daquele comentário e a ocorrência está Pendente ou Em Análise, aparece Cancelar comentário. Ao acionar, o sistema avisa que o comentário deixará de aparecer para todos e pede confirmação. Confirmar retira o comentário da conversa de todos. Desistir mantém o comentário. Se a ocorrência está Resolvida ou Cancelada, o texto do comentário continua visível e Cancelar comentário não aparece, mesmo para o autor. Em Resolvida, o campo de comentário novo permanece. Em Cancelada, o campo não aparece e o detalhe informa que não é possível comentar. Se o funcionário devolve Resolvida para Pendente ou Em Análise, o autor volta a ver Cancelar comentário. Se a ocorrência passa a Resolvida ou Cancelada depois que o diálogo de cancelar comentário abriu, a confirmação é recusada: o comentário permanece, o detalhe atualiza, o botão some e a pessoa vê “Não é possível cancelar o comentário neste status.” Quem não é o autor nunca vê a ação naquele comentário.
- **Entradas e saídas:** Entra a confirmação do autor, a identidade de quem age e o comentário. Entra também o status atual da ocorrência. Sai a conversa sem aquele comentário, ou a conversa intacta com a recusa quando o status não permite.
- **Dados/entidades envolvidos (conceitual):** Comentário: texto, data e hora, autor e ocorrência. Ocorrência: status atual, que decide se o cancelamento do comentário é permitido. A autoria decide quem pode cancelar.
- **Estados e transições:**
  - Ocorrência Pendente ou Em Análise: o autor pode cancelar o próprio comentário visível.
  - Ocorrência Resolvida: comentário novo permitido; cancelar comentário não permitido.
  - Ocorrência Cancelada: comentário novo não permitido; cancelar comentário não permitido.
  - Resolvida volta a Pendente ou Em Análise: cancelar comentário volta a ser permitido ao autor.
  - Comentário cancelado: deixa de ser exibido. Não volta.
- **Regras de negócio:** Somente o autor cancela o próprio comentário. O cancelamento só vale com status atual Pendente ou Em Análise. Resolvida aceita comentário novo e não aceita cancelar comentário. Cancelada não aceita comentário novo nem cancelar comentário. A regra olha o status atual, inclusive depois de reabrir Resolvida. Confirmação é obrigatória. A regra vale nas duas áreas. E-mail e telefone continuam fora do comentário.
- **Validações:** Só cancela quem está identificado e é o autor daquele comentário. Só cancela se o comentário ainda está visível. Só cancela se o status atual da ocorrência é Pendente ou Em Análise. Qualquer outra combinação é recusada e o comentário permanece. Tentativa de quem não é o autor é recusada.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa identificada abre o detalhe da ocorrência.
  2. Lê a conversa. No próprio comentário, vê Cancelar comentário somente se o status é Pendente ou Em Análise.
  3. Aciona a ação, lê o aviso e confirma ou desiste.
  4. Se confirmou e o status ainda permite, o comentário some para todos.
  5. Se o status já não permite, vê a recusa e o comentário continua.
- **Casos de borda e erros:** Autor em Resolvida ou Cancelada: não vê o botão. Não autor: não vê o botão em nenhum status. Desistir: comentário intacto. Confirmação depois de o status ter virado Resolvida ou Cancelada: recusa, comentário permanece, detalhe atualiza, botão some, mensagem “Não é possível cancelar o comentário neste status.” Comentário já cancelado: a conversa segue sem ele. Falha ao gravar: o comentário permanece e a pessoa é informada de que não foi possível cancelar. Tentativa fora da tela por quem não é o autor, ou sem identificação: recusada, comentário permanece. Ocorrência reaberta de Resolvida para Pendente ou Em Análise: o autor volta a ver a ação. Comentário publicado enquanto a ocorrência estava Resolvida: depois da reabertura, o autor pode cancelá-lo, porque vale o status atual.
- **Impacto no existente:** O detalhe das duas áreas deixa de mostrar Cancelar comentário em Resolvida e Cancelada. A publicação de comentário novo não muda. O cancelamento da ocorrência e a mudança de status não mudam. A conversa continua mostrando só comentários não cancelados.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado o autor de um comentário em ocorrência Pendente, quando ele confirma Cancelar comentário, então o comentário deixa de aparecer para todos.
  - Dado o autor de um comentário em ocorrência Em Análise, quando ele confirma Cancelar comentário, então o comentário deixa de aparecer para todos.
  - Dado o autor de um comentário em ocorrência Resolvida, quando ele abre o detalhe, então vê o texto do comentário e não vê Cancelar comentário; e o campo de comentário novo permanece.
  - Dado o autor de um comentário em ocorrência Cancelada, quando ele abre o detalhe, então vê o texto do comentário, não vê Cancelar comentário e não vê campo de comentário novo.
  - Dado uma ocorrência Resolvida, quando o funcionário a devolve para Em Análise, então o autor volta a ver Cancelar comentário no próprio comentário.
  - Dado o comentário de outra pessoa, quando alguém abre o detalhe em Pendente, então a ação de cancelar esse comentário não é oferecida.
  - Dado o autor com o diálogo de cancelar comentário aberto em ocorrência Pendente, quando o status passa a Resolvida e ele confirma, então o comentário permanece e aparece “Não é possível cancelar o comentário neste status.”
  - Dado o autor na confirmação, quando ele desiste, então o comentário continua visível.
  - Dado um funcionário no detalhe da administração, quando o comentário é da Administração e a ocorrência está Pendente, então ele vê Cancelar comentário; quando o comentário é de um morador, então ele não vê essa ação.
- **Definição de pronto:** Dá para cancelar o próprio comentário só em Pendente e Em Análise, nas duas áreas; comprovar que Resolvida ainda aceita comentário novo e não oferece o cancelamento; comprovar o mesmo bloqueio de cancelamento em Cancelada; comprovar que reabrir Resolvida devolve a ação; e comprovar a recusa com a frase definida quando o status muda antes da confirmação.
- **Dependências:** Nenhuma spec desta feature. Depende do detalhe, da conversa, do cancelamento de comentário, da identificação das duas áreas e da mudança de status já existentes no produto.
- **Fora do escopo desta spec:** Editar comentário, cancelar comentário alheio, mudar a regra de comentário novo, mudar status, cancelar ocorrência, apagar a linha do comentário e atualizar os documentos do produto.

### Spec 02 — Atualizar a regra documentada do cancelamento de comentário

- **Fase:** Fase 2 — Alinhar a regra documentada
- **Objetivo (o quê):** A visão atual do produto e o PRD inicial passam a dizer que o autor só cancela o próprio comentário em Pendente e Em Análise, e que Resolvida continua aceitando comentário novo.
- **Intenção (por quê):** Os documentos do produto são a regra lida depois. Se continuarem autorizando cancelamento em Resolvida e Cancelada, a próxima mudança pode reabrir o comportamento antigo.
- **Contexto:** `docs/project-overview.md` diz que o morador cancela o próprio comentário, sem limitar status, e que a administração cancela comentário da Administração. O PRD inicial, na Regra 16 e na Spec 07, diz que o cancelamento vale também em ocorrência Cancelada ou Resolvida. A Spec 01 desta feature muda o comportamento. Esta spec só alinha o texto desses dois documentos ao comportamento novo. Não reabre o restante do PRD inicial.
- **Atores:** Não se aplica como fluxo de tela. Quem usa o resultado é quem lê a visão do produto e o PRD para implementar ou conferir a regra.
- **Descrição do comportamento:** Depois da Spec 01, a visão do produto informa que morador e administração cancelam o próprio comentário somente enquanto a ocorrência está Pendente ou Em Análise. Continua dizendo que Resolvida aceita comentário e que Cancelada não aceita comentário novo. No PRD inicial, a Regra 16 deixa de autorizar cancelamento em Cancelada ou Resolvida e passa a limitar o cancelamento a Pendente e Em Análise. A Spec 07 do PRD inicial deixa de oferecer Cancelar comentário em ocorrência Cancelada e deixa de dizer que o cancelamento vale em Resolvida. Os critérios de aceite e a definição de pronto dessa spec acompanham a regra nova. O restante do PRD inicial permanece.
- **Entradas e saídas:** Entra a regra confirmada nesta feature. Sai o texto atualizado da visão do produto e do PRD inicial, coerente com o detalhe já alterado.
- **Dados/entidades envolvidos (conceitual):** Não se aplica. Esta spec não manipula ocorrência nem comentário; só atualiza a regra escrita.
- **Estados e transições:** Não se aplica. Não há estado de tela.
- **Regras de negócio:** O texto novo não pode contradizer a Spec 01. Resolvida continua aceitando comentário novo. Cancelar comentário só em Pendente e Em Análise. Cancelada não aceita comentário novo nem cancelar comentário. Só o autor cancela o próprio comentário.
- **Validações:** A visão do produto e o PRD inicial não podem continuar dizendo que o autor cancela comentário em Resolvida ou Cancelada. Não podem passar a proibir comentário novo em Resolvida.
- **Fluxo do usuário (passo a passo):**
  1. A Spec 01 já está no produto.
  2. A visão do produto é atualizada com a regra nova de cancelar comentário.
  3. O PRD inicial é atualizado na regra e na spec de comentários.
  4. A leitura dos dois documentos descreve o mesmo comportamento do detalhe.
- **Casos de borda e erros:** Se só um dos dois documentos for atualizado, a spec não está pronta. Se o texto proibir comentário novo em Resolvida, está incorreto: esta feature não muda a publicação. Se o texto permitir cancelar comentário em Cancelada, está incorreto.
- **Impacto no existente:** `docs/project-overview.md` e `docs/prd/gestao-ocorrencias-condominio.md` mudam só no ponto do cancelamento de comentário. Arquitetura, plano histórico e README ficam de fora deste recorte.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado a Spec 01 concluída, quando alguém lê a visão do produto, então encontra que o próprio comentário só se cancela em Pendente e Em Análise.
  - Dado o PRD inicial atualizado, quando alguém lê a regra de cancelar comentário, então não encontra autorização para cancelar em Resolvida ou Cancelada.
  - Dado os dois documentos atualizados, quando alguém lê a regra de comentário novo, então Resolvida continua aceitando comentário e Cancelada continua recusando.
- **Definição de pronto:** Visão do produto e PRD inicial descrevem a mesma regra da Spec 01, sem contradizer comentário novo em Resolvida.
- **Dependências:** Spec 01 — o comportamento já precisa estar definido e entregue, para o texto não documentar regra ainda inexistente.
- **Fora do escopo desta spec:** Mudar comportamento de tela, reescrever o PRD inicial inteiro, atualizar arquitetura, plano ou README.

## 14. Ordem recomendada de implementação

1. Spec 01 — Cancelar comentário só em Pendente e Em Análise
2. Spec 02 — Atualizar a regra documentada do cancelamento de comentário

A Spec 01 vem primeiro porque a regra escrita só pode ser alinhada depois que o comportamento novo estiver definido. A Spec 02 evita que a visão do produto e o PRD inicial continuem autorizando o cancelamento antigo.
