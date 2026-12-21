-- Cancelar comentário só vale se a ocorrência ainda está Pendente ou Em Análise.
-- Aplicar depois de 07_writes.sql. Reaplicar 07 devolve a função antiga; nesse caso, rode este arquivo de novo.
-- Retorno false significa que nenhuma linha mudou. A aplicação relê o registro e explica a recusa.

create or replace function public.remove_comment(
  p_id bigint,
  p_author_kind public.author_kind,
  p_resident_id bigint
)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_id bigint;
begin
  update public.comments as c
     set removed_at = now()
    from public.occurrences as o
   where c.id = p_id
     and c.occurrence_id = o.id
     and c.removed_at is null
     and c.author_kind = p_author_kind
     and c.resident_id is not distinct from p_resident_id
     and o.status in ('pendente', 'em_analise')
  returning c.id into v_id;

  return v_id is not null;
end;
$$;

revoke all on function public.remove_comment(bigint, public.author_kind, bigint) from public, anon, authenticated;
grant execute on function public.remove_comment(bigint, public.author_kind, bigint) to service_role;
