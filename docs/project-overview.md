# Visão do produto

Last updated: 2026-12-21

Sistema web de um único condomínio para registrar, acompanhar e comentar ocorrências. A home (`/`) oferece duas entradas: morador e administração.

O nome do app e o do condomínio vêm de `APP_NAME` e `CONDO_NAME` (padrões `CondoManager` e `Residencial Aurora`).

## Quem usa

- **Morador** entra só com o e-mail já cadastrado. Não há senha nem confirmação da caixa de e-mail.
- **Administração** entra com e-mail e senha. Só o e-mail igual a `ADMIN_EMAIL` permanece na área.

As duas sessões são independentes. Cookie de morador não abre `/admin`. Sessão de funcionário não identifica um morador em `/morador`.

## O que o morador faz

Depois de entrar em `/morador/entrar`, o morador vê nome e bloco/apartamento atuais e:

- lista todas as ocorrências do condomínio, da mais recente para a mais antiga
- filtra por status e categoria
- abre ocorrência com título, descrição, categoria, local e uma foto opcional
- abre o detalhe (`/morador/ocorrencias/{id}`), vê a foto quando existir e comenta
- cancela o próprio comentário somente enquanto a ocorrência está Pendente ou Em Análise
- cancela a própria ocorrência enquanto ela está Pendente ou Em Análise

Qualquer morador identificado vê qualquer ocorrência. E-mail e telefone de outro morador não aparecem.

## O que a administração faz

Depois de entrar em `/admin/entrar`, o funcionário cai na lista de ocorrências e pode:

- cadastrar e editar moradores em `/admin/moradores` (nome, e-mail, bloco/apartamento, telefone)
- abrir ocorrência em nome da Administração
- mudar o status entre Pendente, Em Análise e Resolvido, nos dois sentidos
- comentar e cancelar comentário da Administração somente enquanto a ocorrência está Pendente ou Em Análise
- cancelar ocorrência aberta pela Administração, se ainda estiver Pendente ou Em Análise

Não há exclusão de morador. A lista de moradores é o único lugar em que e-mail e telefone aparecem.

## Ocorrência

Identificador visível: `#OC-{id}`. A URL usa o número.

| Campo     | Valores                                                 |
| --------- | ------------------------------------------------------- |
| Categoria | Manutenção, Ruído, Limpeza                              |
| Status    | Pendente, Em Análise, Resolvido, Cancelada              |
| Foto      | uma imagem JPEG, PNG ou WebP, até 5 MB; HEIC é recusado |

A ocorrência nasce Pendente. Cancelada é definitiva, continua na lista, não aceita comentário novo e não permite cancelar comentário. Resolvida aceita comentário e não pode ser cancelada.

A lista mostra 20 itens por página (`pagina` na URL). O filtro usa `status` e `categoria`. Datas seguem `America/Sao_Paulo`.

Para subir o ambiente, veja o [README](../README.md). Para camadas e stack, veja [architecture.md](architecture.md).
