-- Google Places : la file de vérification ne propose une recherche Google que pour un prospect sans numéro dont la fiche
-- Google n'a pas encore été consultée ; le plafond par compte ne s'applique pas aux appels sans compte (photos publiques).

update public.cost_settings set value = value || '{"photos": false}'::jsonb where key = 'google' and not (value ? 'photos');

create or replace function public.google_gate(p_key text, p_owner uuid, p_sku text, p_feature text, p_n integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_cfg jsonb;
  v_since date := date_trunc('month', now() at time zone 'utc')::date;
  v_global integer;
  v_user integer;
  v_gcap integer;
  v_ucap integer;
  v_ok integer;
begin
  perform private.check_sweep_key(p_key);
  select s.value into v_cfg from public.cost_settings s where s.key = 'google';
  if not coalesce((v_cfg ->> 'enabled')::boolean, false) then
    return jsonb_build_object('allowed', 0, 'reason', 'desactive', 'userLeft', 0, 'globalLeft', 0);
  end if;
  if coalesce(p_n, 0) > 0 then
    perform pg_advisory_xact_lock(hashtext('websolt.google_gate'));
  end if;
  v_gcap := greatest(coalesce((v_cfg ->> 'globalMonthlyCap')::integer, 0), 0);
  -- Appel sans compte (photo d'un site publié, vue par un visiteur) : seul le plafond global s'applique.
  v_ucap := case when p_owner is null then v_gcap else greatest(coalesce((v_cfg ->> 'userMonthlyCap')::integer, 0), 0) end;
  select coalesce(sum(u.calls), 0) into v_global from public.cost_usage u where u.provider = 'google_places' and u.day >= v_since;
  select coalesce(sum(u.calls), 0) into v_user from public.cost_usage u where u.provider = 'google_places' and u.day >= v_since and u.owner_id is not distinct from p_owner;
  v_ok := least(greatest(coalesce(p_n, 0), 0), 50, greatest(v_gcap - v_global, 0), greatest(v_ucap - v_user, 0));
  if v_ok > 0 then
    perform private.cost_usage_bump(p_owner, 'google_places', p_sku, p_feature, v_ok, 0, 0, 0, 0, 0);
  end if;
  return jsonb_build_object(
    'allowed', v_ok,
    'reason', case when v_ok > 0 then null when v_gcap - v_global <= 0 then 'plafond_global' when v_ucap - v_user <= 0 then 'plafond_compte' else 'aucun' end,
    'userLeft', greatest(least(v_ucap - v_user, v_gcap - v_global) - v_ok, 0),
    'globalLeft', greatest(v_gcap - v_global - v_ok, 0));
end;
$$;
revoke all on function public.google_gate(text, uuid, text, text, integer) from public, authenticated;
grant execute on function public.google_gate(text, uuid, text, text, integer) to anon;

create or replace function public.prospects_nav(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
with a as (
  select
    nullif(p->>'member', '') as member,
    coalesce((p->>'hide_fictitious')::boolean, false) as hide,
    coalesce((p->>'google')::boolean, false) as google,
    coalesce(nullif(p->>'today', '')::date, current_date) as today,
    -- Version de la méthode de vérification des sites appliquée par l'application (1 : comportement d'origine).
    case when p->>'site_v' ~ '^[0-9]{1,3}$' then (p->>'site_v')::int else 1 end as site_v
),
scope as (select pr.* from public.prospects pr, a where not (a.hide and pr.fictitious)),
mine as (select s.* from scope s, a where a.member is null or s.assigned_to::text = a.member)
select jsonb_build_object(
  'open', (select count(*) from mine where status::text not in ('client', 'pas_interesse')),
  'clients', (select count(*) from scope where status::text = 'client'),
  'due', (select count(*) from mine, a where status::text not in ('client', 'pas_interesse') and follow_up_date is not null and follow_up_date::date <= a.today),
  'site_check', (
    select coalesce(jsonb_agg(m.id order by m.updated_at desc), '[]'::jsonb)
    from mine m, a
    where not m.fictitious
      and (
        case
          -- Fiche jamais passée par la méthode actuelle : à revérifier, qu'elle ait un site ou non.
          when (case when m.presence->>'siteV' ~ '^[0-9]{1,3}$' then (m.presence->>'siteV')::int else 1 end) < a.site_v
            then coalesce(m.website, '') <> '' or coalesce(m.phone, '') <> '' or (coalesce(m.address, '') <> '' and coalesce(m.postal_code, '') <> '')
          else coalesce(m.website, '') = ''
            and (coalesce(m.phone, '') <> '' or (coalesce(m.address, '') <> '' and coalesce(m.postal_code, '') <> ''))
            and coalesce(jsonb_typeof(m.presence->'siteCheck'), 'null') = 'null'
        end
        -- Google activé et recherches encore permises : prospect sans numéro dont la fiche Google n'a pas été consultée.
        or (a.google and coalesce(m.phone, '') = '' and coalesce(jsonb_typeof(m.presence->'phoneCheck'), 'null') = 'null'
            and coalesce(m.name, '') <> '' and coalesce(m.city, '') <> '')
      )
  )
);
$$;

revoke all on function public.prospects_nav(jsonb) from public, anon;
grant execute on function public.prospects_nav(jsonb) to authenticated;
