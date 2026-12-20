-- Rodar se 05_rls.sql já foi aplicado sem estes grants.
-- A service role precisa de privilégio na tabela; o RLS continua sem policy pública.
-- Sem isto, a lista falha com: permission denied for table occurrences.

grant usage on schema public to service_role;

grant select, insert, update, delete on table public.residents to service_role;
grant select, insert, update, delete on table public.occurrences to service_role;
grant select, insert, update, delete on table public.comments to service_role;

grant usage, select on sequence public.residents_id_seq to service_role;
grant usage, select on sequence public.occurrences_id_seq to service_role;
grant usage, select on sequence public.comments_id_seq to service_role;
