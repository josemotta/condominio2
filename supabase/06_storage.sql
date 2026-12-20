-- Bucket privado da foto única da abertura.
-- Sem policy em storage.objects: o browser não lê nem envia.
-- A service role grava o arquivo e assina a URL do detalhe.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'occurrence-photos',
  'occurrence-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
