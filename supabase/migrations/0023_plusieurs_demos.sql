-- Plusieurs démos par prospect : chaque démo générée est gardée (« Mes démos »).
-- Le site « principal » d'un prospect est sa démo publiée le plus récemment : c'est elle qui est servie
-- sur son nom de domaine et considérée « en ligne ». Les autres démos publiées restent des démos (bandeau, non indexées).
alter table public.sites drop constraint if exists sites_prospect_id_key;
create index if not exists sites_prospect_idx on public.sites (prospect_id, published_at desc nulls last, updated_at desc);

-- Démo publiée principale d'un prospect.
create or replace function public.primary_site_id(p_prospect uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select s.id from public.sites s
  where s.prospect_id = p_prospect and s.published is not null
  order by s.published_at desc nulls last, s.updated_at desc
  limit 1
$$;
revoke all on function public.primary_site_id(uuid) from public, anon, authenticated;

create or replace function public.get_published_site(p_slug text)
returns table (slug text, template text, published jsonb, published_at timestamptz, live boolean, domain text)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.template, s.published, s.published_at,
         s.id = public.primary_site_id(p.id)
           and ((p.status = 'client' and p.activated_at is not null) or coalesce(p.domain_info->>'connectedAt', '') <> ''),
         case when p.domain_status = 'connecte' and s.id = public.primary_site_id(p.id) then p.domain end
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where s.slug = p_slug and s.published is not null
$$;

create or replace function public.site_for_domain(p_domain text)
returns table (slug text, connected boolean)
language sql stable security definer set search_path = ''
as $$
  select s.slug, p.domain_status = 'connecte'
  from public.prospects p join public.sites s on s.id = public.primary_site_id(p.id)
  where p.domain = lower(regexp_replace(p_domain, '^www\.', ''))
    and p.domain_status in ('en_attente', 'dns', 'verification', 'connecte', 'action')
  limit 1
$$;

create or replace function public.live_site_slugs()
returns table (slug text, published_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.published_at
  from public.prospects p join public.sites s on s.id = public.primary_site_id(p.id)
  where p.status = 'client' and p.activated_at is not null and p.domain_status <> 'connecte'
  order by s.published_at desc
  limit 5000
$$;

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
  select st.id, st.domain, st.domain_status, st.domain_info,
         coalesce(pub.slug, last.slug), pub.slug is not null
  from stamped st
  left join lateral (
    select s.slug from public.sites s where s.id = public.primary_site_id(st.id)
  ) pub on true
  left join lateral (
    select s.slug from public.sites s where s.prospect_id = st.id order by s.updated_at desc limit 1
  ) last on true;
end
$$;
