-- RLS ligado e forçado, sem policy.
-- anon e authenticated não leem nem gravam. A service role passa por cima do RLS.
-- A autorização da aplicação fica nas server actions, antes de usar a service role.

alter table public.residents enable row level security;
alter table public.residents force row level security;

alter table public.occurrences enable row level security;
alter table public.occurrences force row level security;

alter table public.comments enable row level security;
alter table public.comments force row level security;

revoke all on table public.residents from anon, authenticated;
revoke all on table public.occurrences from anon, authenticated;
revoke all on table public.comments from anon, authenticated;

revoke all on sequence public.residents_id_seq from anon, authenticated;
revoke all on sequence public.occurrences_id_seq from anon, authenticated;
revoke all on sequence public.comments_id_seq from anon, authenticated;

-- A aplicação lê e grava só no servidor, com a service role.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.residents to service_role;
grant select, insert, update, delete on table public.occurrences to service_role;
grant select, insert, update, delete on table public.comments to service_role;

grant usage, select on sequence public.residents_id_seq to service_role;
grant usage, select on sequence public.occurrences_id_seq to service_role;
grant usage, select on sequence public.comments_id_seq to service_role;
