-- Nom de domaine rattaché au site d'un prospect : demande suivie sur la fiche, statut réel,
-- routage par nom d'hôte et vérification en arrière-plan.

alter table public.prospects drop constraint if exists prospects_domain_status_check;
alter table public.prospects add constraint prospects_domain_status_check
  check (domain_status in ('aucun', 'en_attente', 'achat', 'dns', 'verification', 'connecte', 'action'));
alter table public.prospects add column if not exists domain_info jsonb not null default '{}'::jsonb;

-- Lecture publique d'un site publié. Il est « en ligne » (sans bandeau, ouvert aux moteurs de recherche)
-- pour un client activé, ou dès que son nom de domaine a été confirmé une première fois.
create or replace function public.get_published_site(p_slug text)
returns table (slug text, template text, published jsonb, published_at timestamptz, live boolean, domain text)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.template, s.published, s.published_at,
         ((p.status = 'client' and p.activated_at is not null) or coalesce(p.domain_info->>'connectedAt', '') <> ''),
         case when p.domain_status = 'connecte' then p.domain end
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where s.slug = p_slug and s.published is not null
$$;

-- Site servi sur un nom de domaine. Le site répond dès que le domaine est rattaché (le contrôle du domaine
-- est prouvé par ses DNS, qui seuls amènent les visiteurs jusqu'ici) ; « connected » dit s'il a été confirmé.
create or replace function public.site_for_domain(p_domain text)
returns table (slug text, connected boolean)
language sql stable security definer set search_path = ''
as $$
  select s.slug, p.domain_status = 'connecte'
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where p.domain = lower(regexp_replace(p_domain, '^www\.', ''))
    and p.domain_status in ('en_attente', 'dns', 'verification', 'connecte', 'action')
    and s.published is not null
  limit 1
$$;
revoke all on function public.site_for_domain(text) from public;
grant execute on function public.site_for_domain(text) to anon, authenticated;

-- Ancienne lecture, gardée pour les versions déjà déployées.
create or replace function public.site_slug_for_domain(p_domain text)
returns text
language sql stable security definer set search_path = ''
as $$
  select f.slug from public.site_for_domain(p_domain) f
$$;

-- Sites en ligne sans nom de domaine propre (plan du site de la plateforme).
create or replace function public.live_site_slugs()
returns table (slug text, published_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.published_at
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where p.status = 'client' and p.activated_at is not null and p.domain_status <> 'connecte' and s.published is not null
  order by s.published_at desc
  limit 5000
$$;

-- Clé de service de la vérification en arrière-plan : seule son empreinte SHA-256 est gardée, dans le schéma privé
-- (comme le secret des comptes de démo). Après cette migration, enregistrez l'empreinte de la clé DOMAIN_SWEEP_KEY :
--   insert into private.settings (key, value)
--   values ('domain_sweep_sha256', encode(sha256(convert_to('<VOTRE_CLE>', 'utf8')), 'hex'))
--   on conflict (key) do update set value = excluded.value;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.settings (
  key text primary key,
  value text not null
);

-- Vérification en arrière-plan (sans session d'utilisateur) : les demandes à revoir, les plus anciennes d'abord.
-- Chaque demande rendue est marquée comme vue, pour que deux passages simultanés ne la traitent pas deux fois.
create or replace function public.domain_sweep_list(p_key text, p_domain text default null)
returns table (id uuid, domain text, domain_status text, domain_info jsonb, slug text, published boolean)
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.settings k
    where k.key = 'domain_sweep_sha256' and k.value = encode(sha256(convert_to(coalesce(p_key, ''), 'utf8')), 'hex')
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  with due as (
    select p.id
    from public.prospects p
    where p.domain is not null
      and p.domain_status in ('achat', 'en_attente', 'dns', 'verification', 'action')
      and (p_domain is null or p.domain = lower(regexp_replace(p_domain, '^www\.', '')))
      and coalesce(p.domain_info->>'checkedAt', '') < to_char((now() - interval '2 minutes') at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    order by coalesce(p.domain_info->>'checkedAt', '')
    limit 12
    for update skip locked
  ), stamped as (
    update public.prospects p
    set domain_info = p.domain_info || jsonb_build_object('checkedAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))
    from due
    where p.id = due.id
    returning p.id, p.domain, p.domain_status, p.domain_info
  )
  select st.id, st.domain, st.domain_status, st.domain_info, s.slug, (s.published is not null)
  from stamped st left join public.sites s on s.prospect_id = st.id;
end
$$;
revoke all on function public.domain_sweep_list(text, text) from public;
grant execute on function public.domain_sweep_list(text, text) to anon, authenticated;

-- Résultat d'une vérification en arrière-plan.
create or replace function public.domain_sweep_set(p_key text, p_id uuid, p_status text, p_info jsonb)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.settings k
    where k.key = 'domain_sweep_sha256' and k.value = encode(sha256(convert_to(coalesce(p_key, ''), 'utf8')), 'hex')
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_status not in ('achat', 'dns', 'verification', 'connecte', 'action') or jsonb_typeof(p_info) <> 'object' then
    raise exception 'invalid';
  end if;
  update public.prospects p
  set domain_status = p_status, domain_info = p_info
  where p.id = p_id and p.domain is not null and p.domain_status <> 'aucun';
end
$$;
revoke all on function public.domain_sweep_set(text, uuid, text, jsonb) from public;
grant execute on function public.domain_sweep_set(text, uuid, text, jsonb) to anon, authenticated;
