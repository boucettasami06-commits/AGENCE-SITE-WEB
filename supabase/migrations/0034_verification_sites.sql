-- Vérification des sites internet, deuxième méthode : toutes les fiches repassent une fois, en arrière-plan.
--
-- Le menu reçoit la liste des fiches à vérifier. Jusqu'ici : seulement celles sans site jamais recherchées.
-- Désormais aussi celles (avec ou sans site) qui ne sont pas encore passées par la méthode en cours, dont
-- l'application transmet le numéro (« site_v »). Sans ce paramètre, le comportement d'origine est conservé.
-- La fiche garde le numéro de la méthode qui l'a vérifiée dans presence.siteV.
--
-- Lecture seule, exécutée avec les droits de l'appelant (les règles d'accès de « prospects » s'appliquent).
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
      and case
        -- Fiche jamais passée par la méthode actuelle : à revérifier, qu'elle ait un site ou non.
        when (case when m.presence->>'siteV' ~ '^[0-9]{1,3}$' then (m.presence->>'siteV')::int else 1 end) < a.site_v
          then coalesce(m.website, '') <> '' or coalesce(m.phone, '') <> '' or (coalesce(m.address, '') <> '' and coalesce(m.postal_code, '') <> '')
        else coalesce(m.website, '') = ''
          and (coalesce(m.phone, '') <> '' or (coalesce(m.address, '') <> '' and coalesce(m.postal_code, '') <> ''))
          and (
            coalesce(jsonb_typeof(m.presence->'siteCheck'), 'null') = 'null'
            or (a.google and coalesce(m.presence->'siteCheck'->>'google', '') <> 'true' and coalesce(m.presence->'siteCheck'->>'manual', '') <> 'true')
          )
      end
  )
);
$$;

revoke all on function public.prospects_nav(jsonb) from public, anon;
grant execute on function public.prospects_nav(jsonb) to authenticated;
