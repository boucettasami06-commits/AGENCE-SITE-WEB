-- Sites livrables : demandes envoyées depuis le formulaire d'un site en ligne, mentions légales du site,
-- et compteur d'ouvertures des démos. Les écritures publiques passent toutes par le serveur (clé des tâches de fond).

-- 1. Demandes reçues par le formulaire d'un site en ligne.
create table if not exists public.site_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  site_id uuid not null references public.sites (id) on delete cascade,
  prospect_id uuid not null references public.prospects (id) on delete cascade,
  mode text not null default 'contact',
  name text not null default '',
  contact text not null default '',
  lines jsonb not null default '[]'::jsonb,
  -- Vrai si la demande est aussi partie par e-mail au commerçant.
  mailed boolean not null default false,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists site_requests_prospect_idx on public.site_requests (prospect_id, created_at desc);
create index if not exists site_requests_owner_idx on public.site_requests (owner_id, created_at desc);
create index if not exists site_requests_site_idx on public.site_requests (site_id, created_at desc);

alter table public.site_requests enable row level security;
drop policy if exists "site_requests_read" on public.site_requests;
create policy "site_requests_read" on public.site_requests
  for select to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())));
drop policy if exists "site_requests_update" on public.site_requests;
create policy "site_requests_update" on public.site_requests
  for update to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())));
drop policy if exists "site_requests_delete" on public.site_requests;
create policy "site_requests_delete" on public.site_requests
  for delete to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())));
revoke insert on public.site_requests from anon, authenticated;
-- Seule la marque « vue » se modifie depuis l'application.
revoke update on public.site_requests from anon, authenticated;
grant update (seen_at) on public.site_requests to authenticated;

-- Site « en ligne » : démo principale d'un client activé ou d'un nom de domaine raccordé, jamais un commerce fictif.
create or replace function private.live_site(p_slug text)
returns table (site_id uuid, owner_id uuid, team_id uuid, prospect_id uuid, business text)
language sql stable security definer set search_path = ''
as $$
  select s.id, s.owner_id, s.team_id, p.id, coalesce(s.published->>'businessName', p.name)
  from public.sites s join public.prospects p on p.id = s.prospect_id
  where s.slug = p_slug and s.published is not null
    and s.id = public.primary_site_id(p.id)
    and ((p.status = 'client' and p.activated_at is not null) or coalesce(p.domain_info->>'connectedAt', '') <> '')
    and coalesce(s.published->>'fictitious', 'false') <> 'true'
  limit 1
$$;
revoke all on function private.live_site(text) from public, anon, authenticated;

create or replace function public.submit_site_request(p_key text, p_slug text, p_mode text, p_name text, p_contact text, p_lines jsonb, p_mailed boolean)
returns uuid
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v record;
  v_id uuid;
  v_day text := to_char(now() at time zone 'Europe/Paris', 'YYYY-MM-DD');
begin
  perform private.check_sweep_key(p_key);
  select * into v from private.live_site(p_slug);
  if not found then
    return null;
  end if;
  -- Garde-fou : 300 demandes au plus par site et par jour.
  if (select count(*) from public.site_requests r where r.site_id = v.site_id and r.created_at > now() - interval '1 day') >= 300 then
    return null;
  end if;
  insert into public.site_requests (owner_id, team_id, site_id, prospect_id, mode, name, contact, lines, mailed)
  values (v.owner_id, v.team_id, v.site_id, v.prospect_id, left(coalesce(p_mode, 'contact'), 20), left(coalesce(p_name, ''), 80), left(coalesce(p_contact, ''), 120),
          case when jsonb_typeof(p_lines) = 'array' then p_lines else '[]'::jsonb end, coalesce(p_mailed, false))
  returning id into v_id;
  -- Un rappel par site et par jour signale les nouvelles demandes au compte qui gère le site.
  begin
    insert into public.reminders (owner_id, team_id, prospect_id, type, title, due_at, notes, auto_key)
    values (v.owner_id, v.team_id, v.prospect_id, 'Autre', left('Demande reçue sur le site de ' || v.business, 200), v_day || 'T09:00',
            'Ouvrez la fiche du client pour lire les demandes envoyées depuis son site.', 'demandes:' || v.site_id || ':' || v_day);
  exception when unique_violation then
    null;
  end;
  -- Conservation : douze mois.
  if random() < 0.05 then
    delete from public.site_requests where created_at < now() - interval '12 months';
  end if;
  return v_id;
end;
$$;
revoke all on function public.submit_site_request(text, text, text, text, text, jsonb, boolean) from public, authenticated;
grant execute on function public.submit_site_request(text, text, text, text, text, jsonb, boolean) to anon;

-- 2. Mentions légales du site d'un client : ce que le commerce doit afficher et que la fiche ne connaît pas.
create table if not exists public.site_legal (
  prospect_id uuid primary key references public.prospects (id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  company text not null default '' check (char_length(company) <= 160),
  director text not null default '' check (char_length(director) <= 120),
  siret text not null default '' check (char_length(siret) <= 20),
  updated_at timestamptz not null default now()
);
alter table public.site_legal enable row level security;
drop policy if exists "site_legal_owner" on public.site_legal;
create policy "site_legal_owner" on public.site_legal
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())));

-- Lecture publique, pour les pages légales d'un site en ligne uniquement.
create or replace function public.site_legal_for(p_slug text)
returns table (company text, director text, siret text)
language sql stable security definer set search_path = ''
as $$
  select coalesce(l.company, ''), coalesce(l.director, ''), coalesce(nullif(l.siret, ''), p.siret, '')
  from private.live_site(p_slug) v
  join public.prospects p on p.id = v.prospect_id
  left join public.site_legal l on l.prospect_id = v.prospect_id
$$;
revoke all on function public.site_legal_for(text) from public;
grant execute on function public.site_legal_for(text) to anon, authenticated;

-- 3. Ouvertures des démos et des sites : un compteur par site, sans cookie ni identifiant du visiteur.
create table if not exists public.site_views (
  site_id uuid primary key references public.sites (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  views integer not null default 0,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);
create index if not exists site_views_owner_idx on public.site_views (owner_id);
alter table public.site_views enable row level security;
drop policy if exists "site_views_read" on public.site_views;
create policy "site_views_read" on public.site_views
  for select to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())));
revoke insert, update, delete on public.site_views from anon, authenticated;

create or replace function public.count_site_view(p_key text, p_slug text)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  insert into public.site_views (site_id, owner_id, team_id, views)
  select s.id, s.owner_id, s.team_id, 1 from public.sites s where s.slug = p_slug and s.published is not null
  on conflict (site_id) do update set views = public.site_views.views + 1, last_at = now();
end;
$$;
revoke all on function public.count_site_view(text, text) from public, authenticated;
grant execute on function public.count_site_view(text, text) to anon;
