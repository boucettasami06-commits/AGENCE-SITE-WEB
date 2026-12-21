-- Retour arrière de 0023 : une seule démo par prospect.
-- Possible seulement si aucun prospect n'a plusieurs démos (sinon, supprimez d'abord les démos en trop depuis « Mes démos »).
do $$
begin
  if exists (select 1 from public.sites group by prospect_id having count(*) > 1) then
    raise exception 'Des prospects ont plusieurs démos : supprimez les démos en trop avant ce retour arrière.';
  end if;
end
$$;
drop index if exists public.sites_prospect_idx;
alter table public.sites add constraint sites_prospect_id_key unique (prospect_id);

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

drop function if exists public.primary_site_id(uuid);
