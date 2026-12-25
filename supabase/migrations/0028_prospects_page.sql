-- Liste des prospects, page par page : filtres, recherche, tri, compteurs et pagination calculés par la base.
--
-- Lecture seule (aucune donnée n'est modifiée). La fonction s'exécute avec les droits de l'appelant : les règles
-- d'accès de la table « prospects » s'appliquent telles quelles (ses prospects, ou ceux de son équipe).
--
-- Paramètres (objet JSON) : status (une étape, ou « en_cours », « jamais », « actifs »), q (recherche), city, activity,
-- site et demo (« avec » | « sans »), priority, member (identifiant, ou « aucun »), ids (sélection imposée),
-- hide_fictitious, sort (date | nom | ville | metier | statut | site | demo), dir (asc | desc), page, size (1 à 100).
--
-- Compteurs : chaque liste de choix (étapes, villes, métiers) tient compte de tous les autres filtres, pas du sien.
create or replace function public.prospects_page(p jsonb) returns jsonb
language sql stable security invoker set search_path = '' as $$
with a as (
  select
    nullif(p->>'status', '') as status,
    nullif(btrim(coalesce(p->>'q', '')), '') as q,
    nullif(lower(btrim(coalesce(p->>'city', ''))), '') as city,
    nullif(p->>'activity', '') as activity,
    nullif(p->>'site', '') as site,
    nullif(p->>'demo', '') as demo,
    nullif(p->>'priority', '') as priority,
    nullif(p->>'member', '') as member,
    coalesce((p->>'hide_fictitious')::boolean, false) as hide,
    case when jsonb_typeof(p->'ids') = 'array' then array(select jsonb_array_elements_text(p->'ids')) end as ids,
    coalesce(nullif(p->>'sort', ''), 'date') as sort,
    case when p->>'dir' = 'asc' then 'asc' else 'desc' end as dir,
    least(greatest(coalesce((p->>'size')::int, 25), 1), 100) as size,
    greatest(coalesce((p->>'page')::int, 1), 1) as page
),
scope as (
  select pr.*,
    coalesce(nullif(btrim(pr.commune_name), ''), nullif(btrim(pr.city), ''), '') as city_label,
    coalesce(nullif(btrim(pr.activity), ''), 'Autre') as activity_label,
    (pr.website is not null and btrim(pr.website) <> '') as has_site,
    exists (select 1 from public.sites s where s.prospect_id = pr.id) as has_demo
  from public.prospects pr, a
  where not (a.hide and pr.fictitious)
),
f as (
  select s.*,
    (a.status is null or s.status::text = a.status
      or (a.status = 'en_cours' and s.status::text not in ('client', 'pas_interesse'))
      or (a.status = 'jamais' and s.status::text in ('nouveau', 'a_contacter'))
      or (a.status = 'actifs' and s.status::text in ('r1', 'r2', 'rdv', 'r3', 'a_relancer'))) as m_status,
    (a.city is null or lower(s.city_label) = a.city) as m_city,
    (a.activity is null or s.activity_label = a.activity) as m_activity
  from scope s, a
  where (a.ids is null or s.id::text = any (a.ids))
    and (a.member is null or (a.member = 'aucun' and s.assigned_to is null) or s.assigned_to::text = a.member)
    and (a.priority is null or coalesce(s.priority::text, 'moyenne') = a.priority)
    and (a.site is null or (a.site = 'avec') = s.has_site)
    and (a.demo is null or (a.demo = 'avec') = s.has_demo)
    and (a.q is null or concat_ws(' ', s.name, s.city, s.commune_name, s.activity, s.contact_name, s.phone)
      ilike '%' || replace(replace(replace(a.q, '\', '\\'), '%', '\%'), '_', '\_') || '%')
),
hits as (
  select f.*,
    case a.sort when 'nom' then lower(f.name) when 'ville' then nullif(lower(f.city_label), '') when 'metier' then lower(f.activity_label) end as k_text,
    case a.sort
      when 'statut' then array_position(array['nouveau', 'a_contacter', 'r1', 'r2', 'rdv', 'r3', 'client', 'pas_interesse', 'a_relancer'], f.status::text)::numeric
      when 'site' then f.has_site::int::numeric
      when 'demo' then f.has_demo::int::numeric
      when 'date' then extract(epoch from f.created_at)
    end as k_num
  from f, a
  where f.m_status and f.m_city and f.m_activity
),
numbered as (
  select h.*, row_number() over (
    order by
      case when a.dir = 'asc' then h.k_text end asc nulls last,
      case when a.dir = 'desc' then h.k_text end desc nulls last,
      case when a.dir = 'asc' then h.k_num end asc nulls last,
      case when a.dir = 'desc' then h.k_num end desc nulls last,
      h.created_at desc, h.id
  ) as rn
  from hits h, a
)
select jsonb_build_object(
  'total', (select count(*) from hits),
  'crm', (select count(*) from scope),
  'pending_geo', (select count(*) from scope where commune_status is null),
  'statuses', (select coalesce(jsonb_object_agg(x.status, x.n), '{}'::jsonb) from (select f.status::text as status, count(*) as n from f where f.m_city and f.m_activity group by 1) x),
  'cities', (select coalesce(jsonb_agg(jsonb_build_object('label', x.city_label, 'n', x.n) order by x.n desc, x.city_label), '[]'::jsonb)
    from (select f.city_label, count(*) as n from f where f.m_status and f.m_activity and f.city_label <> '' group by 1 order by 2 desc, 1 limit 300) x),
  'activities', (select coalesce(jsonb_agg(jsonb_build_object('label', x.activity_label, 'n', x.n) order by x.n desc, x.activity_label), '[]'::jsonb)
    from (select f.activity_label, count(*) as n from f where f.m_status and f.m_city group by 1 order by 2 desc, 1 limit 300) x),
  'members', (select coalesce(jsonb_object_agg(x.k, x.n), '{}'::jsonb) from (select coalesce(s.assigned_to::text, 'aucun') as k, count(*) as n from scope s group by 1) x),
  'rows', (select coalesce(jsonb_agg(
      to_jsonb(n) - 'm_status' - 'm_city' - 'm_activity' - 'k_text' - 'k_num' - 'rn'
        || jsonb_build_object('demo', (
          select jsonb_build_object('id', s.id, 'slug', s.slug, 'published', (s.published is not null and s.published <> 'null'::jsonb))
          from public.sites s where s.prospect_id = n.id
          order by (s.published is not null and s.published <> 'null'::jsonb) desc, s.published_at desc nulls last, s.updated_at desc
          limit 1))
      order by n.rn), '[]'::jsonb)
    from numbered n, a where n.rn > (a.page - 1) * a.size and n.rn <= a.page * a.size)
);
$$;

revoke all on function public.prospects_page(jsonb) from public, anon;
grant execute on function public.prospects_page(jsonb) to authenticated;
