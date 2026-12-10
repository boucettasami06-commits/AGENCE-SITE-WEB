-- Suivi R1 / R2 / R3 / Payé, puis clients avec site en ligne et nom de domaine.
alter table public.prospects drop constraint if exists prospects_status_check;
update public.prospects set status = 'a_contacter' where status = 'demo_prete';
update public.prospects set status = 'r1' where status = 'demo_envoyee';
alter table public.prospects add constraint prospects_status_check
  check (status in ('a_contacter', 'r1', 'r2', 'r3', 'client'));

alter table public.prospects
  add column if not exists domain text check (domain is null or domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  add column if not exists domain_status text not null default 'aucun' check (domain_status in ('aucun', 'en_attente', 'connecte')),
  add column if not exists activated_at timestamptz;
create unique index if not exists prospects_domain_idx on public.prospects (domain) where domain is not null;

-- Lecture publique d'un site publié, avec son état de mise en ligne.
drop function if exists public.get_published_site(text);
create function public.get_published_site(p_slug text)
returns table (slug text, template text, published jsonb, published_at timestamptz, live boolean, domain text)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.template, s.published, s.published_at,
         (p.status = 'client' and p.activated_at is not null),
         case when p.domain_status = 'connecte' then p.domain end
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where s.slug = p_slug and s.published is not null
$$;
revoke all on function public.get_published_site(text) from public;
grant execute on function public.get_published_site(text) to anon, authenticated;

-- Site servi sur un nom de domaine connecté.
create or replace function public.site_slug_for_domain(p_domain text)
returns text
language sql stable security definer set search_path = ''
as $$
  select s.slug
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where p.domain = lower(regexp_replace(p_domain, '^www\.', ''))
    and p.domain_status = 'connecte' and p.status = 'client' and p.activated_at is not null
    and s.published is not null
  limit 1
$$;
revoke all on function public.site_slug_for_domain(text) from public;
grant execute on function public.site_slug_for_domain(text) to anon, authenticated;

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
revoke all on function public.live_site_slugs() from public;
grant execute on function public.live_site_slugs() to anon, authenticated;
