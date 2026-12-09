-- Devanto : schéma initial (prospects + sites de démonstration)
-- À exécuter dans l'éditeur SQL de Supabase ou via `supabase db push`.

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  external_id text,
  source text not null check (source in ('demo', 'google')),
  fictitious boolean not null default false,
  name text not null,
  activity text,
  trade text not null check (trade in ('restaurant', 'coiffure', 'artisan')),
  address text,
  postal_code text,
  city text,
  phone text,
  website text,
  lat double precision,
  lng double precision,
  status text not null default 'a_contacter'
    check (status in ('a_contacter', 'demo_prete', 'demo_envoyee', 'client')),
  notes text not null default '',
  follow_up_date date,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, external_id)
);

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  prospect_id uuid not null unique references public.prospects (id) on delete cascade,
  template text not null check (template in ('restaurant', 'coiffure', 'artisan')),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  content jsonb not null,
  published jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists prospects_owner_idx on public.prospects (owner_id, updated_at desc);
create index if not exists sites_owner_idx on public.sites (owner_id);

alter table public.prospects enable row level security;
alter table public.sites enable row level security;

-- Chaque utilisateur (y compris les comptes de démo anonymes) ne voit que ses données.
drop policy if exists "prospects_owner" on public.prospects;
create policy "prospects_owner" on public.prospects
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "sites_owner" on public.sites;
create policy "sites_owner" on public.sites
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.prospects p where p.id = prospect_id and p.owner_id = (select auth.uid()))
  );

-- Lecture publique d'une démo publiée : uniquement la version publiée, jamais le brouillon.
create or replace function public.get_published_site(p_slug text)
returns table (slug text, template text, published jsonb, published_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select s.slug, s.template, s.published, s.published_at
  from public.sites s
  where s.slug = p_slug and s.published is not null
  limit 1;
$$;

revoke all on function public.get_published_site(text) from public;
grant execute on function public.get_published_site(text) to anon, authenticated;
