-- Comentário. Cancelar preenche removed_at. A interface só lê removed_at is null.
-- Não há texto substituto. A linha permanece.

create table public.comments (
  id bigint generated always as identity primary key,
  occurrence_id bigint not null,
  body text not null,
  author_kind public.author_kind not null,
  resident_id bigint,
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  constraint comments_body_trimmed check (body = btrim(body)),
  constraint comments_body_length check (char_length(body) between 1 and 2000),
  constraint comments_author_resident check (
    (
      author_kind = 'morador'
      and resident_id is not null
    )
    or (
      author_kind = 'administracao'
      and resident_id is null
    )
  ),
  constraint comments_occurrence_id_fkey
    foreign key (occurrence_id) references public.occurrences (id) on delete restrict,
  constraint comments_resident_id_fkey
    foreign key (resident_id) references public.residents (id) on delete restrict
);

create index comments_occurrence_id_idx
  on public.comments (occurrence_id);

create index comments_resident_id_idx
  on public.comments (resident_id);

-- Conversa visível, em ordem cronológica.
create index comments_visible_idx
  on public.comments (occurrence_id, created_at)
  where removed_at is null;
