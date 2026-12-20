-- Ocorrência. Nasce pendente. opened_at não muda com status nem comentário.
-- Autor morador exige resident_id. Autor administração exige resident_id nulo.

create table public.occurrences (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null,
  category public.occurrence_category not null,
  location text not null,
  status public.occurrence_status not null default 'pendente',
  photo_path text,
  author_kind public.author_kind not null,
  resident_id bigint,
  opened_at timestamptz not null default now(),
  constraint occurrences_title_trimmed check (title = btrim(title)),
  constraint occurrences_title_length check (char_length(title) between 1 and 120),
  constraint occurrences_description_trimmed check (description = btrim(description)),
  constraint occurrences_description_length check (char_length(description) between 1 and 2000),
  constraint occurrences_location_trimmed check (location = btrim(location)),
  constraint occurrences_location_length check (char_length(location) between 1 and 200),
  constraint occurrences_photo_path_present check (
    photo_path is null
    or (photo_path = btrim(photo_path) and char_length(photo_path) > 0)
  ),
  constraint occurrences_author_resident check (
    (
      author_kind = 'morador'
      and resident_id is not null
    )
    or (
      author_kind = 'administracao'
      and resident_id is null
    )
  ),
  constraint occurrences_resident_id_fkey
    foreign key (resident_id) references public.residents (id) on delete restrict
);

create index occurrences_resident_id_idx
  on public.occurrences (resident_id);

-- Lista sem filtro: mais recente primeiro. id desempata aberturas no mesmo instante.
create index occurrences_opened_idx
  on public.occurrences (opened_at desc, id desc);

-- Filtro só de status, já na ordem da lista.
create index occurrences_status_opened_idx
  on public.occurrences (status, opened_at desc, id desc);

-- Filtro só de categoria, já na ordem da lista.
create index occurrences_category_opened_idx
  on public.occurrences (category, opened_at desc, id desc);

-- Status e categoria juntos, já na ordem da lista.
create index occurrences_status_category_opened_idx
  on public.occurrences (status, category, opened_at desc, id desc);
