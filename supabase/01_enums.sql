-- Tipos usados por ocorrência e comentário.
-- Aplicar uma vez, antes das tabelas.

create type public.occurrence_category as enum (
  'manutencao',
  'ruido',
  'limpeza'
);

create type public.occurrence_status as enum (
  'pendente',
  'em_analise',
  'resolvido',
  'cancelada'
);

create type public.author_kind as enum (
  'morador',
  'administracao'
);
