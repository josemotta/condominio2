# PRD — Gestão de Ocorrências do Condomínio

> Tipo: PRD inicial · Data: 2026-12-17
> **Status:** Implementada
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

Sistema web de um único condomínio para registrar, acompanhar e comentar ocorrências. Moradores entram com o e-mail já cadastrado. O funcionário da administração entra com e-mail e senha e usa uma área própria para cadastrar moradores e conduzir o andamento.

Cada ocorrência tem título, descrição, categoria, local, status e, se quem abriu quiser, uma foto. Qualquer morador cadastrado vê todas as ocorrências do condomínio e pode comentar. O status nasce Pendente. O funcionário move entre Pendente, Em Análise e Resolvido. O autor pode cancelar a própria ocorrência enquanto ela ainda não foi resolvida, e pode retirar o próprio comentário só em Pendente e Em Análise.

A linguagem visual segue `docs/DESIGN.md`. A lista da administração segue a referência de `docs/screen.png` apenas no que este recorte inclui. A referência mostra um produto predial mais amplo; aqui entram somente moradores e ocorrências.

## 2. Problema que resolve

Problemas do condomínio precisam de um lugar único para serem abertos, vistos por todos os moradores cadastrados e acompanhados pela administração. Sem isso, a solicitação se perde, o status não fica claro e a conversa sobre o caso não fica junto do registro.

## 3. Público-alvo

- Morador cadastrado daquele condomínio, que abre ocorrência, consulta as demais e comenta.
- Funcionário da administração, uma conta já existente, que cadastra moradores, acompanha a fila e muda o status.

## 4. Objetivo do recorte atual

Colocar no ar, para um único condomínio, o caminho completo: cadastrar morador, entrar como morador pelo e-mail, entrar como funcionário com senha, abrir ocorrência com foto opcional, listar e filtrar, ver o detalhe, comentar, mudar o status e cancelar o que o próprio autor criou.

## 5. Funcionalidades

**Essenciais:**

- Duas entradas separadas: morador e administração.
- Acesso do funcionário com e-mail e senha, sessão até Sair.
- Cadastro e edição de moradores pelo funcionário, sem exclusão.
- Acesso do morador pelo e-mail cadastrado, sem senha, sessão até Sair.
- Abertura de ocorrência por morador ou funcionário, com uma foto opcional.
- Lista de todas as ocorrências, da mais recente para a mais antiga, com filtro por status e categoria.
- Detalhe da ocorrência, incluindo a foto quando existir.
- Comentário de morador ou funcionário, e cancelamento do próprio comentário só em Pendente e Em Análise.
- Mudança de status pelo funcionário e cancelamento da própria ocorrência pelo autor.

**Desejáveis:**

- Nenhum item desejável neste recorte. O que ficou de fora está na seção 6.

## 6. Fora do escopo

- Senha, link mágico ou confirmação de posse do e-mail do morador.
- Troca de senha, recuperação de senha e cadastro de outros funcionários.
- Auto-cadastro do morador, exclusão de morador e edição do próprio cadastro pelo morador.
- Mais de um condomínio ou escolha de condomínio.
- Edição do texto, da foto, da categoria ou do local depois de criar a ocorrência.
- Edição do texto de um comentário.
- Apagar ocorrência ou comentário de outra pessoa.
- Cancelar ocorrência já Resolvida, ou reabrir uma ocorrência Cancelada.
- Segunda foto, ou anexar foto depois da abertura.
- Busca por texto, identificador ou local.
- Números-resumo, sino, ajuda, suporte, configurações e busca do topo mostrados na referência visual.
- Aviso por e-mail ou push quando o status muda ou quando surge um comentário.
- Reservas, visitantes, financeiro, encomendas, avisos e qualquer outro módulo de gestão predial.

## 7. Regras de negócio

- Regra 1: Há um único condomínio. Todo morador e toda ocorrência pertencem a ele. Não existe seletor de condomínio.
- Regra 2: O morador é identificado pelo e-mail cadastrado. Informar esse e-mail basta para entrar como ele. Este recorte aceita essa limitação e não verifica se a pessoa é dona da caixa de e-mail.
- Regra 3: A conta da administração é única, já existe quando o sistema entra em uso e usa e-mail e senha. Não há tela para criar outra conta.
- Regra 4: A identificação de morador e a de funcionário são independentes. Uma não autoriza a outra, mesmo que o e-mail coincida.
- Regra 5: Somente o funcionário autenticado cadastra e edita moradores. O cadastro não é apagado.
- Regra 6: O e-mail do morador é único. Maiúsculas e minúsculas não criam outro cadastro.
- Regra 7: E-mail e telefone do morador aparecem somente na lista de moradores da administração. Na ocorrência e no comentário, os demais veem o nome completo e o bloco/apartamento do morador, ou a autoria Administração.
- Regra 8: Toda ocorrência nasce Pendente. O autor é quem a abriu: o morador identificado ou a Administração.
- Regra 9: Qualquer morador cadastrado, depois de identificado, vê todas as ocorrências, com texto, local, foto e comentários.
- Regra 10: Categorias fixas: Manutenção, Ruído e Limpeza. Status possíveis: Pendente, Em Análise, Resolvido e Cancelada.
- Regra 11: Somente o funcionário autenticado muda o status entre Pendente, Em Análise e Resolvido, nos dois sentidos. Cancelada não entra nesse controle.
- Regra 12: Somente o autor cancela a própria ocorrência, e somente enquanto ela está Pendente ou Em Análise. Ela passa a Cancelada, continua visível e não volta aos outros status.
- Regra 13: Ocorrência Cancelada conserva texto, foto e comentários já feitos. Não aceita comentário novo.
- Regra 14: Ocorrência Resolvida aceita comentário novo. O autor não pode cancelá-la.
- Regra 15: Qualquer morador identificado ou o funcionário comenta uma ocorrência que não esteja Cancelada.
- Regra 16: Somente o autor cancela o próprio comentário, e somente enquanto a ocorrência está Pendente ou Em Análise. O comentário deixa de aparecer para todos. A ocorrência permanece. Resolvida e Cancelada não permitem cancelar comentário.
- Regra 17: Cancelar ocorrência ou comentário pede confirmação. Desistir não altera nada. A ação confirmada é definitiva.
- Regra 18: A foto é opcional, no máximo uma, enviada na abertura, e fica visível no detalhe para quem pode ver a ocorrência.
- Regra 19: A lista ordena pela data de abertura, da mais recente para a mais antiga. Mudar status ou comentar não altera essa ordem.
- Regra 20: Se o funcionário edita o nome ou o bloco/apartamento do morador, as ocorrências e os comentários desse morador passam a mostrar os dados atuais. O vínculo com a mesma pessoa permanece. Se o e-mail muda, a próxima entrada usa o e-mail novo; uma identificação já aberta continua até Sair.

## 8. Fluxos principais

### Fluxo 1 — Morador abre uma ocorrência

1. O morador abre a entrada de moradores e informa o e-mail.
2. O sistema reconhece o cadastro e mostra a área identificada com o nome e o bloco/apartamento.
3. O morador aciona Nova ocorrência, preenche título, descrição, categoria e local, e pode anexar uma foto.
4. Ao salvar, a ocorrência nasce Pendente, com aquele morador como autor, e o detalhe é exibido.

### Fluxo 2 — Morador consulta, comenta e cancela o próprio comentário

1. O morador identificado abre a lista, que mostra as ocorrências de todos.
2. Ele filtra por status e categoria, se quiser, e abre uma ocorrência.
3. Ele escreve um comentário. O texto aparece no fim da conversa, com o nome dele, o bloco/apartamento e a data e hora.
4. Enquanto a ocorrência está Pendente ou Em Análise, ele cancela esse comentário e confirma. O comentário deixa de aparecer para todos.

### Fluxo 3 — Autor cancela a própria ocorrência

1. O autor abre uma ocorrência sua que está Pendente ou Em Análise.
2. Ele aciona Cancelar ocorrência e confirma.
3. O status passa a Cancelada. O registro continua na lista e no detalhe. Os comentários antigos permanecem. O campo de comentário novo não é oferecido.

### Fluxo 4 — Funcionário cadastra morador e conduz o status

1. O funcionário abre a entrada da administração, informa e-mail e senha e cai na lista de ocorrências.
2. Ele abre Cadastro de Moradores, inclui nome completo, e-mail, bloco/apartamento e telefone, e vê o morador na lista.
3. Ele abre uma ocorrência, muda o status entre Pendente, Em Análise e Resolvido, e pode comentar.
4. Ele também pode abrir uma ocorrência em nome da Administração e, enquanto ela não estiver Resolvida nem Cancelada, cancelar essa ocorrência que ele mesmo abriu.

## 9. Critérios de aceite

- O morador cadastrado consegue entrar informando o e-mail, ver todas as ocorrências, filtrar por status e categoria, abrir o detalhe, criar ocorrência com ou sem foto e comentar.
- O funcionário consegue entrar com e-mail e senha, cadastrar e editar morador, abrir ocorrência, comentar e mudar o status entre Pendente, Em Análise e Resolvido.
- O sistema deve manter a ocorrência Cancelada visível, com os comentários já feitos, e recusar comentário novo e qualquer volta de status.
- O sistema deve deixar o autor cancelar o próprio comentário só em Pendente e Em Análise, e o comentário deixa de aparecer para todos.
- O sistema deve recusar cancelamento de ocorrência Resolvida e cancelamento do que outra pessoa criou.
- O sistema deve recusar a entrada do morador quando o e-mail não está cadastrado e a entrada do funcionário quando e-mail ou senha não conferem.
- Quando o morador atualiza a página, o sistema deve mantê-lo identificado até ele escolher Sair. O mesmo vale para o funcionário.
- O sistema deve esconder e-mail e telefone do morador na ocorrência e no comentário.

## 10. Stack

- Next.js, TypeScript e Tailwind, já presentes no projeto.
- Shadcn/ui componentes de interface.
- Supabase para a autenticação do funcionário, a guarda dos dados e o armazenamento da foto.
- TanStack Query busca, cache e revalidação dos dados na interface, para a lista, o detalhe e os formulários refletirem mudanças sem a tela parecer travada ou desatualizada.
- O morador não usa senha: a entrada consulta o e-mail cadastrado.
- Interface no padrão visual do projeto e formulários validados antes de gravar.
- Textos da interface em português.

## 11. Justificativa da stack

O projeto já nasce em Next.js com TypeScript e Tailwind. Supabase cobre, num serviço só, o login do funcionário, os dados do condomínio e a foto, na proporção de um condomínio e uma conta de administração. Shadcn/ui encaixa no padrão de interface do projeto, desde que siga o 'docs/DESIGN.md' e o layout do dashboard descrito neste PRD - não o tema genérico da biblioteca. TanStack Query entra porque a área do morador e o dashboard dependem de listas de detalhes que mudam (status, comentários, filtros) e precisam de cache e revalidação para a interface permanecer coerente depois de criar, editar, comentar ou excluir. A entrada do morador fica na regra do e-mail cadastrado, sem transformar o morador em conta com senha.

## 12. Fases de construção

### Fase 1 — Acesso e moradores

Objetivo: ter a administração autenticada, moradores cadastrados e o morador capaz de entrar pelo e-mail.

Specs:

- Spec 01 — Acesso da administração
- Spec 02 — Cadastro e edição de moradores
- Spec 03 — Acesso do morador por e-mail

### Fase 2 — Registro e consulta de ocorrências

Objetivo: abrir ocorrência, encontrar qualquer ocorrência do condomínio e ler o detalhe.

Specs:

- Spec 04 — Abertura de ocorrência
- Spec 05 — Lista e filtros de ocorrências
- Spec 06 — Detalhe da ocorrência

### Fase 3 — Acompanhamento

Objetivo: conversar na ocorrência e conduzir o status até a resolução ou o cancelamento pelo autor.

Specs:

- Spec 07 — Comentários
- Spec 08 — Status e cancelamento da ocorrência

## 13. Specs funcionais detalhadas

> Cada spec deve ser autossuficiente: um agente de codificação vai ler SÓ esta spec (mais as dependências) para montar o plano técnico e implementar. Preencha todos os campos; se um não se aplica, escreva "Não se aplica" e o porquê.

### Spec 01 — Acesso da administração

- **Fase:** Fase 1 — Acesso e moradores
- **Objetivo (o quê):** A administração entra com e-mail e senha numa área restrita e permanece identificada até escolher Sair.
- **Intenção (por quê):** Cadastro de moradores e condução das ocorrências são funções da administração. A área precisa recusar quem não tem a conta do funcionário.
- **Contexto:** O projeto ainda não tem comportamento de condomínio. A referência visual em `docs/screen.png` mostra um painel com navegação lateral, identificação do condomínio e a ação Sair. Esta spec cria a porta de entrada da administração e a área restrita. Os destinos internos chegam nas specs seguintes. Há um único condomínio e uma única conta de administração, já existente quando o sistema entra em uso. As credenciais dessa conta fazem parte da configuração de uso, fora das telas.
- **Atores:** Funcionário da administração.
- **Descrição do comportamento:** O sistema oferece uma entrada própria da administração, distinta da entrada do morador. Essa entrada pede e-mail e senha. Quando os dois conferem com a conta de administração, o funcionário passa à área restrita e vê que está na administração. A identificação continua depois de atualizar a página. Sair encerra a identificação e devolve a pessoa à entrada da administração. E-mail ou senha que não conferem mantêm a pessoa na entrada, com a mensagem de que o acesso não foi concedido, sem dizer qual dos dois campos falhou e sem dizer se aquele e-mail existe. Quem não está identificado não vê conteúdo da área restrita: ao tentar abri-la, volta à entrada da administração. Estar identificado como morador não abre esta área.
- **Entradas e saídas:** Entram o e-mail e a senha digitados. Sai a área restrita identificada como administração, ou a permanência na entrada com a falha de acesso. Sair produz de novo a entrada sem identificação.
- **Dados/entidades envolvidos (conceitual):** Conta da administração: e-mail e senha. Não há lista de funcionários.
- **Estados e transições:** Não identificado → identificado, quando e-mail e senha conferem. Identificado → não identificado, quando a pessoa escolhe Sair. Tentativa inválida permanece em não identificado.
- **Regras de negócio:** A conta é única e preexistente. Não há convite, cadastro público nem recuperação de senha. A sessão do funcionário é independente da identificação de morador. A área restrita só existe para o funcionário identificado.
- **Validações:** E-mail e senha são obrigatórios. E-mail em formato inválido não é enviado como tentativa de acesso; o sistema pede um e-mail válido. Comparação de e-mail ignora maiúsculas e minúsculas. Senha precisa conferir exatamente.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre a entrada da administração.
  2. Informa e-mail e senha e confirma.
  3. Com credenciais certas, entra na área restrita.
  4. Atualiza a página e continua identificado.
  5. Escolhe Sair e volta à entrada, precisando informar e-mail e senha de novo.
- **Casos de borda e erros:** Campo vazio: o sistema pede o preenchimento e não autentica. E-mail malformado: pede um e-mail válido e não autentica. E-mail desconhecido ou senha errada: mensagem única de acesso negado, campos podem ser corrigidos. Pessoa identificada só como morador: a entrada da administração continua exigindo a senha da conta de administração. Acesso direto à área restrita sem identificação: redireciona à entrada.
- **Impacto no existente:** Substitui o uso da página inicial de exemplo como porta do produto, passando a existir a entrada da administração. Nenhuma regra de morador ou ocorrência existe ainda.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado a conta de administração configurada, quando o funcionário informa o e-mail e a senha corretos, então ele entra na área restrita e permanece identificado ao atualizar a página.
  - Dado um e-mail ou uma senha que não conferem, quando a pessoa confirma, então ela continua na entrada e vê que o acesso não foi concedido, sem indicação de qual campo falhou.
  - Dado o funcionário identificado, quando ele escolhe Sair, então a área restrita deixa de ser acessível até um novo acesso com e-mail e senha.
  - Dado um morador identificado na entrada de moradores, quando ele abre a entrada da administração, então o sistema pede e-mail e senha da administração.
  - Dado alguém sem identificação, quando tenta abrir a área restrita, então o sistema mostra a entrada da administração.
- **Definição de pronto:** Dá para demonstrar entrada com sucesso, recusa sem vazar qual campo falhou, permanência ao atualizar a página, Sair e bloqueio de acesso direto.
- **Dependências:** Nenhuma.
- **Fora do escopo desta spec:** Cadastro de moradores, entrada do morador, ocorrências, troca ou recuperação de senha, segunda conta de funcionário.

### Spec 02 — Cadastro e edição de moradores

- **Fase:** Fase 1 — Acesso e moradores
- **Objetivo (o quê):** O funcionário cadastra e corrige moradores, com nome completo, e-mail, bloco/apartamento e telefone, e consulta a lista desses cadastros.
- **Intenção (por quê):** O morador só entra pelo e-mail que a administração gravou. O cadastro é a base do acesso e da autoria das ocorrências.
- **Contexto:** A Spec 01 entrega a área restrita da administração. Esta spec acrescenta o destino Cadastro de Moradores nessa área. O condomínio é único. O morador não se cadastra sozinho.
- **Atores:** Funcionário autenticado. O morador é o dado manipulado, não o operador desta tela.
- **Descrição do comportamento:** Na área da administração existe o caminho Cadastro de Moradores. A tela lista todos os moradores em ordem alfabética do nome, mostrando nome completo, e-mail, bloco/apartamento e telefone, e oferece incluir e editar. Incluir abre um formulário com os quatro dados, todos obrigatórios. Salvar com dados válidos inclui o morador na lista. Editar abre o mesmo conjunto já preenchido. Salvar a edição substitui os dados. Cancelar a edição devolve à lista sem gravar. Não existe ação de excluir nem de inativar. A lista vazia convida a cadastrar o primeiro morador. Somente o funcionário autenticado abre esta tela.
- **Entradas e saídas:** Entram nome completo, e-mail, bloco/apartamento e telefone, na inclusão ou na edição. Sai o morador visível na lista com esses dados, ou mensagens que apontam o que corrigir, sem gravar o inválido.
- **Dados/entidades envolvidos (conceitual):** Morador: nome completo, e-mail, bloco/apartamento (um único texto livre, por exemplo “Apt 402, Bloco C”) e telefone. O e-mail identifica a pessoa na entrada do morador.
- **Estados e transições:** Não se aplica um ciclo de status do morador. O cadastro passa a existir ao ser salvo e pode ser editado. Não há estado inativo nem exclusão neste recorte.
- **Regras de negócio:** Somente o funcionário autenticado inclui e edita. O e-mail é único no condomínio, sem diferenciar maiúsculas. O cadastro não é removido. E-mail e telefone não são exibidos nas ocorrências; essa exposição fica para as specs de ocorrência, que devem usar nome e bloco/apartamento. Alterar o e-mail faz a próxima entrada do morador usar o e-mail novo. Uma identificação de morador já aberta segue até Sair. Alterar nome ou bloco/apartamento atualiza o que as ocorrências daquela pessoa mostram, quando essas ocorrências existirem.
- **Validações:** Os quatro campos são obrigatórios e não podem ser só espaço. Nome com pelo menos 3 caracteres. E-mail em formato válido. E-mail repetido, na inclusão ou na edição para o e-mail de outro morador, impede salvar e explica que o e-mail já está cadastrado; os dados anteriores permanecem. Telefone com pelo menos 8 dígitos; texto sem dígitos suficientes é recusado. Bloco/apartamento com texto significativo.
- **Fluxo do usuário (passo a passo):**
  1. O funcionário autenticado abre Cadastro de Moradores.
  2. Aciona incluir, preenche os quatro campos e salva.
  3. Vê o morador na lista, em ordem alfabética.
  4. Abre a edição, altera um ou mais campos e salva.
  5. Vê a lista com os dados novos.
- **Casos de borda e erros:** Lista vazia: convite para cadastrar, sem erro. Campo obrigatório vazio: indica o campo e não grava. E-mail inválido: pede um e-mail válido. E-mail já usado: não grava e mantém o cadastro anterior no caso de edição. Telefone curto: não grava. Pessoa sem identificação de funcionário: não abre a tela e vai para a entrada da administração. Morador identificado: não abre esta tela.
- **Impacto no existente:** A área restrita da Spec 01 ganha o destino Cadastro de Moradores. A navegação da administração, neste ponto, oferece esse cadastro e Sair.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado o funcionário autenticado e a lista vazia, quando ele salva nome, e-mail, bloco/apartamento e telefone válidos, então o morador aparece na lista com esses quatro dados.
  - Dado um morador já cadastrado, quando o funcionário muda o e-mail para outro e-mail válido e livre e salva, então a lista mostra o e-mail novo e o e-mail antigo deixa de identificar esse morador.
  - Dado um e-mail já cadastrado, quando o funcionário tenta salvar outro morador com o mesmo e-mail, então o sistema não grava e informa que o e-mail já está cadastrado.
  - Dado um campo obrigatório vazio ou um telefone sem dígitos suficientes, quando o funcionário tenta salvar, então o sistema aponta a correção e não grava.
  - Dado o funcionário na lista de moradores, quando ele procura excluir um morador, então essa ação não é oferecida.
  - Dado um morador identificado ou uma pessoa sem acesso de funcionário, quando tenta abrir o cadastro de moradores, então não vê os dados dos moradores.
- **Definição de pronto:** Dá para incluir, ver em ordem alfabética, editar, recusar e-mail duplicado e dados inválidos, e comprovar que não há exclusão nem acesso de quem não é o funcionário.
- **Dependências:** Spec 01 — a área restrita e o funcionário autenticado.
- **Fora do escopo desta spec:** Entrada do morador pelo e-mail, ocorrências, importação de planilha, busca de moradores, exclusão e inativação.

### Spec 03 — Acesso do morador por e-mail

- **Fase:** Fase 1 — Acesso e moradores
- **Objetivo (o quê):** O morador entra pela entrada própria informando o e-mail cadastrado e permanece identificado até Sair.
- **Intenção (por quê):** O morador precisa chegar às ocorrências sem senha, e o sistema precisa saber quem é o autor do que ele criar.
- **Contexto:** A Spec 02 grava os moradores. Esta spec usa esse e-mail como chave de entrada. A limitação aceita é que conhecer o e-mail basta; não há confirmação de posse da caixa postal. A entrada é distinta da entrada da administração criada na Spec 01.
- **Atores:** Morador cadastrado. Pessoa com e-mail não cadastrado, no caminho de erro.
- **Descrição do comportamento:** A entrada do morador pede somente o e-mail. Se ele corresponde a um morador, a pessoa entra na área do morador identificada com o nome completo e o bloco/apartamento atuais. A identificação continua ao atualizar a página. Sair encerra a identificação e volta à entrada do morador. E-mail bem formado que não está cadastrado não entra e informa que o cadastro não foi encontrado e que a pessoa deve procurar a administração. A mensagem não lista outros e-mails. Estar na área do morador não abre a área da administração. Estar na área da administração não identifica a pessoa como morador.
- **Entradas e saídas:** Entra o e-mail digitado. Sai a área do morador identificada, ou a entrada com o aviso de cadastro inexistente ou de e-mail inválido.
- **Dados/entidades envolvidos (conceitual):** Morador já cadastrado: o e-mail é a chave; nome completo e bloco/apartamento são o que a área mostra para a pessoa confirmar que entrou na conta certa. Telefone não é exibido nesta área.
- **Estados e transições:** Não identificado → identificado como aquele morador, quando o e-mail está cadastrado. Identificado → não identificado, ao escolher Sair. E-mail desconhecido permanece não identificado.
- **Regras de negócio:** Um e-mail, um morador. A comparação ignora maiúsculas e espaços nas pontas. Não há senha. A identificação vale até Sair e sobrevive à atualização da página. Se o funcionário alterar o e-mail durante uma identificação aberta, essa identificação segue até Sair; a entrada seguinte usa o e-mail novo. Se o funcionário alterar nome ou bloco/apartamento, a área passa a mostrar os dados atuais.
- **Validações:** E-mail obrigatório e em formato válido. Vazio ou malformado: pede um e-mail válido e não consulta como tentativa de entrada. E-mail válido e ausente do cadastro: recusa com o aviso de procurar a administração.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre a entrada de moradores.
  2. Informa o e-mail e confirma.
  3. Se o e-mail está cadastrado, vê a área identificada com seu nome e bloco/apartamento.
  4. Atualiza a página e continua o mesmo morador.
  5. Escolhe Sair e precisa informar o e-mail de novo.
- **Casos de borda e erros:** E-mail vazio ou sem formato de e-mail: não entra. E-mail não cadastrado: aviso para procurar a administração, sem entrar. E-mail com maiúsculas diferentes do cadastro: entra no morador correspondente. Morador tenta abrir a área da administração: cai na entrada de e-mail e senha da Spec 01. Funcionário autenticado abre a entrada do morador: precisa de um e-mail de morador cadastrado; a conta da administração não vira morador automaticamente.
- **Impacto no existente:** Cria a segunda porta do produto, ao lado da entrada da Spec 01. Não altera os dados do cadastro da Spec 02; apenas os consulta.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador cadastrado, quando ele informa o e-mail na entrada de moradores, então entra na área do morador e vê o próprio nome completo e o bloco/apartamento, sem o telefone.
  - Dado esse morador identificado, quando atualiza a página, então continua o mesmo morador; quando escolhe Sair, então volta à entrada e precisa informar o e-mail outra vez.
  - Dado um e-mail válido que não está cadastrado, quando a pessoa confirma, então não entra e vê que deve procurar a administração.
  - Dado um e-mail vazio ou malformado, quando a pessoa confirma, então o sistema pede um e-mail válido e não entra.
  - Dado o morador identificado, quando ele abre a área da administração, então não a vê sem e-mail e senha de funcionário.
- **Definição de pronto:** Dá para entrar com e-mail cadastrado, ser recusado quando o e-mail não existe, permanecer identificado ao atualizar a página, sair, e comprovar que essa identificação não abre a administração.
- **Dependências:** Spec 02 — precisa existir morador cadastrado para o caminho de sucesso. A separação em relação à administração usa a Spec 01.
- **Fora do escopo desta spec:** Criar ocorrência, lista, comentário, senha do morador, confirmação de posse do e-mail e edição do próprio cadastro.

### Spec 04 — Abertura de ocorrência

- **Fase:** Fase 2 — Registro e consulta de ocorrências
- **Objetivo (o quê):** Morador identificado ou funcionário autenticado abre uma ocorrência com título, descrição, categoria, local e, se quiser, uma foto. Ela nasce Pendente.
- **Intenção (por quê):** A ocorrência é o registro do problema. Sem a abertura, não há o que listar, comentar ou acompanhar.
- **Contexto:** As Specs 01 e 03 identificam os dois atores. A Spec 02 fornece o morador que será o autor quando a abertura vier da área do morador. Categorias fixas: Manutenção, Ruído e Limpeza. A referência visual mostra títulos como “Vazamento no teto” associados a uma categoria e a um local.
- **Atores:** Morador identificado e funcionário autenticado.
- **Descrição do comportamento:** Cada área identificada oferece Nova ocorrência. O formulário pede título, descrição, categoria e local, todos obrigatórios, e uma foto opcional. A categoria é uma escolha entre Manutenção, Ruído e Limpeza, não um texto livre. O formulário deixa claro o que é obrigatório. Salvar dados válidos cria a ocorrência com status Pendente, data de abertura naquele momento e um identificador único que não muda depois. O autor é o morador identificado, ou a Administração quando o funcionário abre. Em seguida o sistema mostra o detalhe dessa ocorrência já criada. Sem foto, a ocorrência é criada normalmente. Com foto válida, a imagem fica guardada e pode ser vista no detalhe. Se a foto é recusada ou o envio falha, a ocorrência não é criada, os outros campos permanecem preenchidos e a pessoa pode corrigir e tentar de novo. Quem não está identificado não abre o formulário.
- **Entradas e saídas:** Entram título, descrição, categoria, local e, opcionalmente, uma imagem, além da identidade de quem está na área. Sai a ocorrência Pendente com identificador, data, autor e foto quando houver, exibida no detalhe. Em falha, sai a mensagem do que corrigir, com o formulário preservado.
- **Dados/entidades envolvidos (conceitual):** Ocorrência: identificador único visível, título, descrição, categoria, local, foto opcional, status inicial Pendente, data de abertura, autor. Autor morador carrega o vínculo com aquele morador. Autor funcionário é a Administração.
- **Estados e transições:** A ocorrência passa a existir em Pendente. Esta spec não muda o status depois disso.
- **Regras de negócio:** Somente pessoa identificada na própria área cria. O autor fica registrado e não é escolhido num campo. Morador não abre ocorrência em nome de outro. Funcionário não escolhe um morador como autor: a autoria da abertura feita na administração é a Administração. Uma foto no máximo, só neste momento. Categoria somente as três fixas. Status inicial sempre Pendente.
- **Validações:** Título, descrição, categoria e local obrigatórios depois de remover espaços das pontas. Título com até 120 caracteres. Descrição com até 2000 caracteres. Local com até 200 caracteres. Categoria exatamente Manutenção, Ruído ou Limpeza. Foto ausente é válida. Foto presente precisa ser uma imagem; documento ou outro arquivo é recusado. Uma foto comum de celular é aceita. Imagem grande demais para uso fluente no celular é recusada, com pedido para escolher outra. Falha ao guardar a foto impede a criação da ocorrência.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa identificada aciona Nova ocorrência na sua área.
  2. Preenche título, descrição, categoria e local.
  3. Anexa uma foto ou deixa sem foto.
  4. Salva.
  5. Vê o detalhe da ocorrência com status Pendente, identificador, data e a própria autoria. A foto aparece quando foi enviada.
- **Casos de borda e erros:** Campo obrigatório vazio: indica o campo e não cria. Categoria fora das três: não cria. Arquivo que não é imagem: não cria e preserva o restante. Falha no envio da foto: não cria uma ocorrência sem a foto prometida; a pessoa tenta de novo. Duplo envio: cada confirmação bem-sucedida gera uma ocorrência própria; não fundir duas aberturas. Pessoa sem identificação: não alcança o formulário. Morador na área da administração sem senha de funcionário: não cria como Administração.
- **Impacto no existente:** As áreas das Specs 01 e 03 ganham a ação Nova ocorrência. O cadastro de moradores não muda.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador identificado, quando ele salva título, descrição, categoria e local válidos sem foto, então existe uma ocorrência Pendente cujo autor é esse morador, com identificador e data de abertura, e o detalhe é exibido.
  - Dado o funcionário autenticado, quando ele abre uma ocorrência válida, então o autor exibido é a Administração e o status é Pendente.
  - Dado uma foto que é imagem aceitável, quando a ocorrência é salva, então a foto aparece no detalhe dessa ocorrência.
  - Dado um arquivo que não é imagem, ou uma falha ao guardar a foto, quando a pessoa salva, então nenhuma ocorrência é criada e os textos digitados continuam no formulário.
  - Dado título, descrição, categoria ou local ausente, quando a pessoa salva, então a ocorrência não é criada e o sistema indica o que falta.
  - Dado alguém sem identificação, quando tenta abrir Nova ocorrência, então o sistema pede a identificação da área correspondente.
- **Definição de pronto:** Morador e funcionário conseguem abrir ocorrência válida com e sem foto; dados inválidos e foto inválida não geram registro; o resultado visível já nasce Pendente com o autor certo.
- **Dependências:** Spec 01 — funcionário autenticado. Spec 03 — morador identificado. Spec 02 — o morador autor existe no cadastro.
- **Fora do escopo desta spec:** Lista, filtros, comentários, mudança de status, cancelamento, trocar a foto depois e abrir em nome de outro morador.

### Spec 05 — Lista e filtros de ocorrências

- **Fase:** Fase 2 — Registro e consulta de ocorrências
- **Objetivo (o quê):** Morador identificado e funcionário autenticado veem todas as ocorrências do condomínio, da mais recente para a mais antiga, e restringem a lista por status e categoria.
- **Intenção (por quê):** O acompanhamento começa por achar o caso. O morador precisa ver também o que os outros abriram. A administração precisa da fila inteira.
- **Contexto:** A Spec 04 cria as ocorrências. A lista da administração toma como referência `docs/screen.png` nas colunas identificador, categoria e título, local, data, status e ação de abrir, e nos filtros de status e categoria. Ficam de fora os cartões de totais, a busca por texto, o sino, a ajuda, o suporte, configurações e um item de navegação só de indicadores. A área do morador apresenta os mesmos fatos em coluna única, confortável no celular, no espírito de `docs/DESIGN.md`. A navegação da administração passa a ter Ocorrências, Cadastro de Moradores e Sair. A lista de ocorrências é a primeira tela da administração depois do acesso.
- **Atores:** Morador identificado e funcionário autenticado.
- **Descrição do comportamento:** As duas áreas mostram todas as ocorrências do condomínio. Cada item exibe identificador, título, categoria, local, data de abertura e status. Não exibe a foto, a descrição nem e-mail ou telefone. A ordem é a data de abertura, da mais recente para a mais antiga. Ao abrir a lista, status e categoria estão em “todos”, então nada fica escondido. A pessoa escolhe um status (Todos, Pendente, Em Análise, Resolvido ou Cancelada) e uma categoria (Todas, Manutenção, Ruído ou Limpeza) e aciona Filtrar. Os dois critérios valem juntos. Escolher de novo Todos e Todas e filtrar restaura a lista completa. Quando há muitas ocorrências, a pessoa consegue percorrer todas as que atendem ao filtro. Cada item abre o detalhe. A ação Nova ocorrência continua disponível. Sem ocorrências no condomínio, a lista explica que ainda não há registros e oferece abrir a primeira. Com ocorrências existentes e filtro sem resultado, a lista explica que nada atende aos filtros e oferece voltar a ver todas. Quem não está identificado não vê a lista.
- **Entradas e saídas:** Entram a identidade da área e, quando a pessoa filtra, o status e a categoria escolhidos. Sai a lista correspondente, ou o estado vazio adequado. A ação de abrir um item leva ao detalhe da Spec 06.
- **Dados/entidades envolvidos (conceitual):** Ocorrência, nos dados visíveis da lista: identificador, título, categoria, local, data de abertura e status. O conjunto inclui ocorrências de qualquer autor.
- **Estados e transições:** Não se aplica um estado da lista além do conteúdo exibido. O status mostrado é o status atual da ocorrência, inclusive Cancelada quando a Spec 08 já puder produzi-lo. Esta spec já exibe e filtra Cancelada para a lista não ser refeita depois.
- **Regras de negócio:** Morador identificado vê ocorrências de todos os moradores e as abertas pela Administração. Funcionário vê o mesmo conjunto. O filtro é status e categoria ao mesmo tempo. A ordem não muda quando o status muda. E-mail e telefone não aparecem. A lista da administração é a tela inicial depois do login da Spec 01.
- **Validações:** Status do filtro somente Todos ou um dos quatro status. Categoria do filtro somente Todas ou uma das três categorias. Combinação inválida não é oferecida. Sem identificação, não há consulta da lista.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa entra na sua área.
  2. Vê a lista completa, da mais recente para a mais antiga.
  3. Escolhe status e categoria e aciona Filtrar.
  4. Vê só o que combina com os dois critérios.
  5. Abre um item para ir ao detalhe, ou aciona Nova ocorrência.
- **Casos de borda e erros:** Nenhuma ocorrência: convite para abrir a primeira, diferente da mensagem de filtro sem resultado. Filtro sem resultado: mensagem específica e caminho para ver todas de novo. Ocorrência Cancelada: aparece com status Cancelada quando o filtro é Todos ou Cancelada. Pessoa sem identificação: vai para a entrada daquela área e não vê dados. Falha ao carregar a lista: mensagem de que não foi possível carregar e um meio de tentar de novo, sem mostrar lista parcial como se fosse o conjunto inteiro.
- **Impacto no existente:** A área do morador da Spec 03 passa a ter a lista como conteúdo principal, mantendo nome, bloco/apartamento e Sair. A área da administração passa a abrir nessa lista e ganha o item de navegação Ocorrências, ao lado de Cadastro de Moradores e Sair. A ação Nova ocorrência da Spec 04 permanece.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado ocorrências de dois moradores e uma da Administração, quando qualquer morador identificado ou o funcionário abre a lista sem restringir filtros, então vê as três, da mais recente para a mais antiga, com identificador, título, categoria, local, data e status.
  - Dado essa lista, quando a pessoa filtra por status Pendente e categoria Ruído, então vê somente ocorrências que são Pendente e Ruído ao mesmo tempo.
  - Dado ocorrências no condomínio e um filtro que não combina com nenhuma, quando a pessoa filtra, então vê que nada atende aos filtros e consegue voltar à lista completa.
  - Dado nenhuma ocorrência cadastrada, quando a pessoa abre a lista, então vê que ainda não há registros e consegue acionar Nova ocorrência.
  - Dado a lista, quando a pessoa procura busca livre por texto, cartões de totais, sino ou configurações, então esses elementos não estão na tela.
  - Dado alguém sem identificação, quando tenta abrir a lista, então não vê ocorrências.
- **Definição de pronto:** As duas áreas mostram o mesmo conjunto completo, ordenado e filtrável por status e categoria, com os dois vazios distintos, sem busca livre e sem os extras da referência visual que ficaram de fora.
- **Dependências:** Spec 04 — para existirem ocorrências. Spec 01 e Spec 03 — para as duas áreas identificadas. Spec 02 — para haver morador autor.
- **Fora do escopo desta spec:** Conteúdo completo do detalhe além do que a linha mostra, comentários, alterar status a partir da lista, busca por texto e indicadores numéricos.

### Spec 06 — Detalhe da ocorrência

- **Fase:** Fase 2 — Registro e consulta de ocorrências
- **Objetivo (o quê):** A pessoa identificada abre uma ocorrência e vê o registro completo, a foto quando existir e a área da conversa.
- **Intenção (por quê):** A lista só resume. A decisão e o comentário dependem da descrição, do autor, da foto e do status reunidos.
- **Contexto:** A Spec 04 cria o registro e já mostra este detalhe ao salvar. A Spec 05 leva da lista até aqui. Comentários novos e mudança de status chegam nas Specs 07 e 08; esta spec já reserva o lugar da conversa e exibe os comentários que existirem.
- **Atores:** Morador identificado e funcionário autenticado.
- **Descrição do comportamento:** O detalhe mostra identificador, título, descrição, categoria, local, status, data de abertura e autor. Autor morador aparece com nome completo e bloco/apartamento atuais, sem e-mail e sem telefone. Autor Administração aparece como Administração. Se há foto, ela é exibida. Se não há, o detalhe não reserva uma imagem quebrada. Abaixo fica a conversa: cada comentário existente, em ordem cronológica, com texto, autor e data e hora; se não há comentário, a área informa que ainda não há comentários. Há caminho de volta à lista. Qualquer morador identificado e o funcionário autenticado abrem qualquer ocorrência do condomínio. Identificador desconhecido mostra que a ocorrência não existe e oferece voltar à lista, sem dados de outro registro.
- **Entradas e saídas:** Entra o identificador da ocorrência e a identidade de quem abre. Sai o registro completo, a foto quando houver e a conversa. Identificador inexistente sai como ausência, com volta à lista.
- **Dados/entidades envolvidos (conceitual):** Ocorrência completa, inclusive descrição e foto. Autor morador representado pelo nome e bloco/apartamento atuais. Comentário, quando já existir: texto, autor, data e hora, ocorrência a que pertence.
- **Estados e transições:** Não se aplica transição nesta spec. O detalhe reflete o status atual, seja Pendente, Em Análise, Resolvido ou Cancelada.
- **Regras de negócio:** Visibilidade igual à da lista: todo identificado vê qualquer ocorrência. E-mail e telefone do morador não aparecem. Nome e bloco/apartamento exibidos são os atuais do cadastro. A foto só aparece aqui, não na lista. Sem identificação não há detalhe.
- **Validações:** O identificador precisa corresponder a uma ocorrência do condomínio. Identidade de morador ou de funcionário é obrigatória. Foto que não carrega: o restante do detalhe aparece e a pessoa é informada de que a foto está indisponível.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa identificada abre um item da lista, ou acaba de criar uma ocorrência.
  2. Lê título, descrição, categoria, local, status, data, identificador e autor.
  3. Vê a foto, se existir.
  4. Vê os comentários ou a informação de que ainda não há.
  5. Volta à lista.
- **Casos de borda e erros:** Ocorrência sem foto: layout segue sem imagem quebrada. Foto indisponível: aviso pontual, resto visível. Sem comentários: mensagem de conversa vazia. Identificador inexistente: não existe, com volta à lista. Pessoa sem identificação: entrada da área, sem vazar o conteúdo. Morador abre ocorrência de outro morador: vê o detalhe completo, inclusive foto e descrição.
- **Impacto no existente:** Completa o destino “abrir” da Spec 05 e a tela de sucesso da Spec 04. Não muda cadastro nem regras de acesso.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma ocorrência com foto aberta por um morador, quando outro morador identificado abre o detalhe, então vê descrição, local, categoria, status, data, identificador, foto e o nome e bloco/apartamento do autor, sem e-mail e sem telefone.
  - Dado uma ocorrência aberta pelo funcionário, quando alguém identificado abre o detalhe, então o autor mostrado é Administração.
  - Dado uma ocorrência sem foto e sem comentários, quando a pessoa abre o detalhe, então não há imagem quebrada e a conversa informa que ainda não há comentários.
  - Dado um identificador que não existe, quando a pessoa tenta abrir, então vê que a ocorrência não existe e consegue voltar à lista.
  - Dado a foto não carrega, quando a pessoa abre o detalhe, então o texto da ocorrência continua visível e a foto é informada como indisponível.
  - Dado alguém sem identificação, quando tenta abrir um detalhe, então não vê o conteúdo.
- **Definição de pronto:** Qualquer identificado abre qualquer ocorrência real e vê o registro completo sem dados de contato; ausências de foto, de comentário e de identificador têm resposta clara.
- **Dependências:** Spec 04 — a ocorrência existe. Spec 05 — caminho pela lista. Spec 03 ou Spec 01 — identificação.
- **Fora do escopo desta spec:** Escrever ou cancelar comentário, mudar status, cancelar a ocorrência e editar os campos.

### Spec 07 — Comentários

- **Fase:** Fase 3 — Acompanhamento
- **Objetivo (o quê):** Morador identificado ou funcionário autenticado comenta uma ocorrência que não está Cancelada, e o autor do comentário pode cancelá-lo em Pendente ou Em Análise, fazendo-o desaparecer para todos.
- **Intenção (por quê):** A conversa precisa ficar no caso, visível para o condomínio, e a pessoa precisa poder retirar o que ela mesma escreveu.
- **Contexto:** A Spec 06 mostra a conversa. Esta spec acrescenta escrever e cancelar o próprio comentário. O cancelamento da ocorrência, que bloqueia comentário novo, é a Spec 08; esta spec já obedece a esse bloqueio quando o status for Cancelada.
- **Atores:** Morador identificado e funcionário autenticado, como autores de comentário e como leitores. O autor do comentário é quem pode cancelá-lo.
- **Descrição do comportamento:** No detalhe de uma ocorrência Pendente, Em Análise ou Resolvida, a pessoa identificada escreve um texto e publica. O comentário entra no fim da conversa, com autor e data e hora. Autor morador aparece com nome completo e bloco/apartamento atuais, sem e-mail e sem telefone. Autor funcionário aparece como Administração. Todos os identificados que abrirem o detalhe veem o comentário. No próprio comentário, só o autor vê Cancelar comentário, e somente se a ocorrência está Pendente ou Em Análise. Ao acionar, o sistema avisa que o comentário deixará de aparecer para todos e pede confirmação. Confirmar remove o comentário da conversa de todos, inclusive do autor. Desistir mantém o comentário. Não há edição do texto. Em ocorrência Resolvida, o comentário novo continua permitido e Cancelar comentário não aparece. Em ocorrência Cancelada, o campo de comentário novo não aparece e o detalhe informa que não é possível comentar; os comentários já publicados continuam, e o autor não cancela o próprio comentário.
- **Entradas e saídas:** Entram o texto, a ocorrência e a identidade de quem comenta. Sai o comentário visível para todos os identificados. No cancelamento, entra a confirmação do autor; sai a conversa sem aquele comentário.
- **Dados/entidades envolvidos (conceitual):** Comentário: texto, data e hora, autor (morador vinculado ou Administração) e a ocorrência a que pertence. Ocorrência: o status decide se cabe comentário novo.
- **Estados e transições:** O comentário passa a existir ao ser publicado. Ao ser cancelado pelo autor, deixa de ser exibido. Não há status intermediário nem texto substituto do tipo “comentário cancelado”. Não volta.
- **Regras de negócio:** Qualquer identificado comenta ocorrência que não esteja Cancelada, inclusive a de outra pessoa e a já Resolvida. Somente o autor cancela o próprio comentário, e somente em Pendente ou Em Análise. O cancelamento é definitivo e some para todos. Resolvida aceita comentário novo e não permite cancelar comentário. Cancelada não aceita comentário novo nem cancelar comentário. Pedir confirmação é obrigatório. E-mail e telefone não aparecem no comentário. Vários comentários da mesma pessoa são permitidos.
- **Validações:** Texto obrigatório depois de remover espaços das pontas, com até 2000 caracteres. Vazio não publica. Ocorrência Cancelada recusa comentário novo. Cancelar comentário só vale em Pendente ou Em Análise. Quem não é o autor não recebe a ação de cancelar; uma tentativa fora da tela é recusada e o comentário permanece. Quem não está identificado não publica nem cancela.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa identificada abre o detalhe de uma ocorrência que não está Cancelada.
  2. Escreve o comentário e publica.
  3. Vê o texto no fim da conversa, com autoria e data e hora.
  4. Se é o autor, a ocorrência está Pendente ou Em Análise e quer retirar, aciona Cancelar comentário.
  5. Confirma. O comentário some para todos. Se desiste, o comentário continua.
- **Casos de borda e erros:** Texto vazio ou só espaços: não publica e pede o texto, sem duplicar comentário. Ocorrência Cancelada: sem campo novo e com a explicação. Outra pessoa não vê Cancelar naquele comentário. Confirmação abandonada: comentário intacto. Cancelar o mesmo comentário duas vezes: a segunda não encontra o que remover e a conversa segue sem ele. Falha ao publicar: o comentário não aparece e o texto digitado permanece para tentar de novo. Nome do morador editado depois: comentários dele mostram o nome e o bloco/apartamento atuais.
- **Impacto no existente:** O detalhe da Spec 06 passa a aceitar publicação e cancelamento do próprio comentário. A lista da Spec 05 não mostra comentários.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma ocorrência Pendente, quando um morador identificado publica um texto, então qualquer outro morador identificado e o funcionário veem esse comentário com o nome, o bloco/apartamento e a data e hora, sem e-mail e sem telefone.
  - Dado uma ocorrência Resolvida, quando o funcionário publica um comentário, então ele aparece com autoria Administração.
  - Dado um comentário publicado pelo próprio usuário em ocorrência Pendente ou Em Análise, quando ele confirma o cancelamento, então o comentário deixa de aparecer para todos; quando ele desiste na confirmação, então o comentário continua.
  - Dado o comentário de outra pessoa, quando alguém abre o detalhe, então a ação de cancelar esse comentário não é oferecida.
  - Dado uma ocorrência Cancelada com comentários já feitos, quando uma pessoa abre o detalhe, então os comentários continuam visíveis, não há campo para comentar de novo e o autor não vê Cancelar comentário.
  - Dado uma ocorrência Resolvida, quando o autor abre o detalhe, então vê o próprio comentário, não vê Cancelar comentário e ainda pode publicar comentário novo.
  - Dado um texto vazio, quando a pessoa tenta publicar, então nenhum comentário é criado.
- **Definição de pronto:** Dá para comentar nos três status ativos, ver o comentário nas duas áreas, cancelar só o próprio com confirmação em Pendente e Em Análise e comprovar que ele some, comprovar que Resolvida ainda aceita comentário novo e não oferece o cancelamento, e comprovar o bloqueio de comentário novo e de cancelar comentário na ocorrência Cancelada.
- **Dependências:** Spec 06 — o detalhe onde a conversa vive. Spec 04 — a ocorrência. A regra da ocorrência Cancelada fica coerente com a Spec 08.
- **Fora do escopo desta spec:** Editar texto de comentário, cancelar comentário alheio, mudar status da ocorrência e notificar alguém do comentário novo.

### Spec 08 — Status e cancelamento da ocorrência

- **Fase:** Fase 3 — Acompanhamento
- **Objetivo (o quê):** O funcionário move a ocorrência entre Pendente, Em Análise e Resolvido. O autor cancela a própria ocorrência enquanto ela está Pendente ou Em Análise, levando-a a Cancelada sem volta.
- **Intenção (por quê):** A administração precisa mostrar o andamento. Quem abriu o caso precisa poder encerrá-lo quando ele deixa de fazer sentido, sem apagar o histórico.
- **Contexto:** A Spec 04 cria a ocorrência em Pendente. A Spec 06 é o lugar onde o status é lido e onde estas ações acontecem. A Spec 05 já lista e filtra Cancelada. A Spec 07 já impede comentário novo quando o status é Cancelada e mantém os comentários antigos. O controle de status da referência visual não inclui Cancelada como escolha da administração: Cancelada só nasce da ação Cancelar ocorrência.
- **Atores:** Funcionário autenticado, para mudar entre os três status de andamento e para cancelar ocorrência de autoria da Administração. Morador autor, para cancelar a própria ocorrência. Os demais identificados apenas veem o status.
- **Descrição do comportamento:** No detalhe, o funcionário autenticado vê um controle com Pendente, Em Análise e Resolvido quando a ocorrência está num desses três. Ele escolhe outro desses status e confirma a mudança. A lista e o detalhe passam a mostrar o novo status. O controle não oferece Cancelada. Morador não vê esse controle. Quando a ocorrência está Pendente ou Em Análise, somente o autor vê Cancelar ocorrência. Para autoria Administração, o autor é o funcionário autenticado. Para autoria de morador, o autor é aquele morador identificado. Ao acionar, o sistema explica que a ocorrência continuará visível como Cancelada, que não voltará a ser tratada e que não aceitará comentário novo, e pede confirmação. Confirmar grava Cancelada. Desistir mantém o status. Ocorrência Cancelada não exibe controle de status nem Cancelar ocorrência. Ocorrência Resolvida não exibe Cancelar ocorrência. Comentários já feitos permanecem. O campo de comentário novo some, conforme a Spec 07. Texto, local, categoria, foto e identificador permanecem.
- **Entradas e saídas:** Entram a ocorrência, a identidade de quem age e o status de destino, ou a confirmação de cancelamento. Sai o status novo visível na lista e no detalhe. Confirmação recusada ou transição inválida saem sem mudança, com explicação quando a ação foi recusada.
- **Dados/entidades envolvidos (conceitual):** Ocorrência e seu status. A autoria define quem pode cancelar. Comentários existentes não são apagados pelo cancelamento da ocorrência.
- **Estados e transições:**
  - Pendente: o funcionário pode levar a Em Análise ou Resolvido. O autor pode levar a Cancelada.
  - Em Análise: o funcionário pode levar a Pendente ou Resolvido. O autor pode levar a Cancelada.
  - Resolvido: o funcionário pode levar a Pendente ou Em Análise. O autor não cancela.
  - Cancelada: ninguém altera o status.
  - Escolher o mesmo status não muda a ocorrência.
  - Se, antes da confirmação do cancelamento, o funcionário já tiver gravado Resolvido, o cancelamento é recusado e o detalhe mostra Resolvido. Se a ocorrência já estiver Cancelada, uma mudança do funcionário é recusada e o status continua Cancelada.
- **Regras de negócio:** Somente o funcionário muda entre Pendente, Em Análise e Resolvido, nos dois sentidos, e somente a partir do detalhe. Cancelada não é opção desse controle. Somente o autor cancela, somente a partir de Pendente ou Em Análise, somente no detalhe, sempre com confirmação. Cancelada é definitiva, continua na lista e no filtro e conserva a conversa já feita. Resolvida não se cancela. Funcionário não cancela ocorrência de morador. Morador não cancela ocorrência de outro morador nem a da Administração. Mudança de status não reordena a lista.
- **Validações:** Destino do funcionário somente Pendente, Em Análise ou Resolvido, e somente se o status atual também é um desses três. Cancelamento somente se o ator é o autor e o status atual é Pendente ou Em Análise, e somente depois da confirmação. Qualquer outra transição é recusada sem alterar dados. Sem identificação, nenhuma das ações existe.
- **Fluxo do usuário (passo a passo):**
  1. O funcionário abre o detalhe de uma ocorrência Pendente.
  2. Muda o status para Em Análise e vê o novo status no detalhe e na lista.
  3. Pode levar a Resolvido e, se precisar, voltar a Em Análise ou Pendente.
  4. O autor de uma ocorrência ainda Pendente ou Em Análise aciona Cancelar ocorrência.
  5. Lê a explicação e confirma. O status fica Cancelada para todos. Se desiste, o status anterior permanece.
- **Casos de borda e erros:** Morador abre detalhe: não vê o controle dos três status. Não autor abre detalhe Pendente: não vê Cancelar ocorrência. Autor abre detalhe Resolvido: não vê Cancelar ocorrência. Autor confirma cancelamento: status Cancelada, comentários antigos visíveis, sem comentário novo e sem volta. Autor desiste: nada muda. Funcionário tenta mudar ocorrência Cancelada: a ação não é oferecida e uma tentativa fora da tela é recusada. Corrida em que a ocorrência virou Resolvida antes da confirmação do cancelamento: cancelamento recusado, status permanece Resolvido. Corrida em que virou Cancelada antes da mudança do funcionário: mudança recusada. Falha ao gravar: status anterior permanece e a pessoa é informada de que não foi possível atualizar.
- **Impacto no existente:** O detalhe da Spec 06 ganha o controle de status para o funcionário e Cancelar ocorrência para o autor. A lista da Spec 05 passa a refletir Cancelada na prática, além de já filtrá-la. A Spec 07 passa a encontrar ocorrências Canceladas, nas quais só vale o que ela já define: sem comentário novo e sem cancelamento do próprio comentário.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma ocorrência Pendente, quando o funcionário muda o status para Em Análise e depois para Resolvido, então lista e detalhe mostram cada status novo; quando ele volta de Resolvido para Pendente, então o status volta a Pendente.
  - Dado um morador identificado no detalhe, quando ele procura o controle de Pendente, Em Análise e Resolvido, então esse controle não é oferecido.
  - Dado o autor de uma ocorrência Em Análise, quando ele confirma Cancelar ocorrência, então o status fica Cancelada, o registro continua na lista e no detalhe, os comentários antigos permanecem, não há comentário novo e não há como voltar o status.
  - Dado o autor na confirmação, quando ele desiste, então o status permanece o anterior.
  - Dado uma ocorrência Resolvida, quando o autor procura cancelá-la, então a ação não é oferecida e o status continua Resolvido.
  - Dado uma ocorrência aberta por um morador, quando o funcionário procura Cancelar ocorrência, então a ação não é oferecida; quando o funcionário é o autor de uma ocorrência da Administração ainda Pendente, então ele vê Cancelar ocorrência e, ao confirmar, ela fica Cancelada.
  - Dado uma ocorrência que passou a Resolvida antes da confirmação do cancelamento, quando o autor confirma, então o sistema recusa e a ocorrência continua Resolvida.
- **Definição de pronto:** Dá para demonstrar as idas e voltas entre Pendente, Em Análise e Resolvido só pelo funcionário, o cancelamento definitivo só pelo autor nos dois status permitidos, a recusa na ocorrência Resolvida e na autoria alheia, e a conservação do histórico visível em Cancelada.
- **Dependências:** Spec 06 — ações no detalhe e leitura do status. Spec 05 — a lista precisa refletir e filtrar o status. Spec 07 — comentários antigos permanecem e o comentário novo bloqueia em Cancelada. Spec 04 — a ocorrência nasce Pendente com autor.
- **Fora do escopo desta spec:** Editar texto ou foto, apagar a ocorrência, reabrir Cancelada, cancelar ocorrência de outra pessoa, notificar moradores da mudança e escolher Cancelada no controle comum de status.

## 14. Ordem recomendada de implementação

1. Spec 01 — Acesso da administração
2. Spec 02 — Cadastro e edição de moradores
3. Spec 03 — Acesso do morador por e-mail
4. Spec 04 — Abertura de ocorrência
5. Spec 05 — Lista e filtros de ocorrências
6. Spec 06 — Detalhe da ocorrência
7. Spec 07 — Comentários
8. Spec 08 — Status e cancelamento da ocorrência

Seguir essa ordem evita construir lista, detalhe ou comentário sem saber quem é o autor e sem o registro que eles exibem. O acesso da administração vem primeiro porque o morador só existe depois do cadastro. A abertura vem antes da lista para haver o que consultar. Comentários e status ficam por último porque os dois atuam no detalhe e o cancelamento da ocorrência depende da conversa já especificada.
