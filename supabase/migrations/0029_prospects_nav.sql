-- Compteurs du menu (prospects en cours, clients, relances dues) et fiches dont le site reste à rechercher,
-- calculés par la base : le menu ne relit plus tout le CRM à chaque page.
--
-- Lecture seule, exécutée avec les droits de l'appelant (les règles d'accès de « prospects » s'appliquent).
-- Paramètres : member (en équipe : ses propres prospects), hide_fictitious, google (recherche Google activée), today.
create or replace function public.prospects_nav(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
with a as (
  select
    nullif(p->>'member', '') as member,
    coalesce((p->>'hide_fictitious')::boolean, false) as hide,
    coalesce((p->>'google')::boolean, false) as google,
    coalesce(nullif(p->>'today', '')::date, current_date) as today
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
      and coalesce(m.website, '') = ''
      and (coalesce(m.phone, '') <> '' or (coalesce(m.address, '') <> '' and coalesce(m.postal_code, '') <> ''))
      and (coalesce(jsonb_typeof(m.presence->'siteCheck'), 'null') = 'null' or (a.google and coalesce(m.presence->'siteCheck'->>'google', '') <> 'true'))
  )
);
$$;

revoke all on function public.prospects_nav(jsonb) from public, anon;
grant execute on function public.prospects_nav(jsonb) to authenticated;
