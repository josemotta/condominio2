-- Morador. O e-mail gravado já vem sem espaço nas pontas e em minúsculas.
-- Não há exclusão: a chave estrangeira das ocorrências usa on delete restrict.

create function public.set_residents_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.residents (
  id bigint generated always as identity primary key,
  full_name text not null,
  email text not null,
  unit text not null,
  phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint residents_full_name_trimmed check (full_name = btrim(full_name)),
  constraint residents_full_name_length check (char_length(full_name) >= 3),
  constraint residents_email_normalized check (email = lower(btrim(email))),
  constraint residents_email_format check (
    email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  constraint residents_unit_trimmed check (unit = btrim(unit)),
  constraint residents_unit_length check (char_length(unit) >= 1),
  constraint residents_phone_trimmed check (phone = btrim(phone)),
  constraint residents_phone_digits check (
    char_length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 8
  )
);

-- Unicidade ignora maiúsculas e espaços, mesmo que o check de normalização falhe.
create unique index residents_email_unique
  on public.residents (lower(btrim(email)));

-- Lista da administração: ordem alfabética em português, desempate por id.
create index residents_full_name_sort_idx
  on public.residents (full_name collate "pt-BR-x-icu", id);

create trigger residents_set_updated_at
  before update on public.residents
  for each row
  execute function public.set_residents_updated_at();

revoke all on function public.set_residents_updated_at() from public, anon, authenticated;
