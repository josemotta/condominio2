-- Transições que a aplicação chama com a service role.
-- Retorno nulo ou false significa que nenhuma linha mudou.
-- A aplicação relê o registro e explica a recusa. Estas funções não devolvem o motivo.

create function public.set_occurrence_status(
  p_id bigint,
  p_status public.occurrence_status
)
returns public.occurrence_status
language plpgsql
set search_path = public
as $$
declare
  v_status public.occurrence_status;
begin
  if p_status not in ('pendente', 'em_analise', 'resolvido') then
    return null;
  end if;

  update public.occurrences
     set status = p_status
   where id = p_id
     and status in ('pendente', 'em_analise', 'resolvido')
     and status <> p_status
  returning status into v_status;

  return v_status;
end;
$$;

create function public.cancel_occurrence(
  p_id bigint,
  p_author_kind public.author_kind,
  p_resident_id bigint
)
returns public.occurrence_status
language plpgsql
set search_path = public
as $$
declare
  v_status public.occurrence_status;
begin
  update public.occurrences
     set status = 'cancelada'
   where id = p_id
     and status in ('pendente', 'em_analise')
     and author_kind = p_author_kind
     and resident_id is not distinct from p_resident_id
  returning status into v_status;

  return v_status;
end;
$$;

create function public.remove_comment(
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
  update public.comments
     set removed_at = now()
   where id = p_id
     and removed_at is null
     and author_kind = p_author_kind
     and resident_id is not distinct from p_resident_id
  returning id into v_id;

  return v_id is not null;
end;
$$;

revoke all on function public.set_occurrence_status(bigint, public.occurrence_status) from public, anon, authenticated;
revoke all on function public.cancel_occurrence(bigint, public.author_kind, bigint) from public, anon, authenticated;
revoke all on function public.remove_comment(bigint, public.author_kind, bigint) from public, anon, authenticated;

grant execute on function public.set_occurrence_status(bigint, public.occurrence_status) to service_role;
grant execute on function public.cancel_occurrence(bigint, public.author_kind, bigint) to service_role;
grant execute on function public.remove_comment(bigint, public.author_kind, bigint) to service_role;
