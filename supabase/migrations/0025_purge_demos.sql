-- Effacement automatique des espaces de démo inactifs (aucune connexion ni modification depuis p_days jours).
-- Ne vise que les comptes de démo : anonymes, ou créés par create_demo_account (drapeau « demo » et adresse
-- @demo.devanto.invalid). Un compte avec un abonnement ou un achat, même ancien, n'est jamais effacé.
-- Appelée sans session par la tâche planifiée, avec la clé des tâches de fond (même empreinte que domain_sweep).
create or replace function public.purge_inactive_demos(p_key text, p_days int default 30, p_limit int default 500)
returns int
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_ids uuid[];
begin
  if not exists (
    select 1 from private.settings k
    where k.key = 'domain_sweep_sha256' and k.value = encode(sha256(convert_to(coalesce(p_key, ''), 'utf8')), 'hex')
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_days is null or p_days < 7 then
    raise exception 'invalid_days' using errcode = '22023';
  end if;
  select coalesce(array_agg(x.id), '{}') into v_ids from (
    select u.id
    from auth.users u
    where (u.is_anonymous or (u.raw_app_meta_data ->> 'demo' = 'true' and u.email like 'demo-%@demo.devanto.invalid'))
      and u.created_at < now() - make_interval(days => p_days)
      and greatest(
            u.created_at, u.last_sign_in_at, u.updated_at,
            (select max(s.updated_at) from auth.sessions s where s.user_id = u.id),
            (select max(p.updated_at) from public.prospects p where p.owner_id = u.id),
            (select max(t.updated_at) from public.sites t where t.owner_id = u.id)
          ) < now() - make_interval(days => p_days)
      and not exists (select 1 from public.subscriptions b where b.owner_id = u.id)
      and not exists (select 1 from public.purchases b where b.owner_id = u.id)
      and not exists (select 1 from public.billing_admins b where b.user_id = u.id)
      -- Une équipe de démo qui compte un autre membre est laissée de côté.
      and not exists (select 1 from public.teams t join public.team_members m on m.team_id = t.id where t.owner_id = u.id and m.user_id <> u.id)
    order by u.created_at
    limit greatest(1, least(coalesce(p_limit, 500), 1000))
  ) x;
  if cardinality(v_ids) = 0 then
    return 0;
  end if;
  delete from public.crm_settings c where c.scope_id = any(v_ids) or c.scope_id in (select t.id from public.teams t where t.owner_id = any(v_ids));
  delete from auth.users u where u.id = any(v_ids);
  return cardinality(v_ids);
end;
$$;

revoke all on function public.purge_inactive_demos(text, int, int) from public, anon, authenticated;
grant execute on function public.purge_inactive_demos(text, int, int) to anon;
