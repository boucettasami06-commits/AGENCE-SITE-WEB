-- CRM : rappels (tâches à faire, avec ou sans commerce) et réglages de l'espace de travail
-- (taux de commission, automatisations).

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  prospect_id uuid references public.prospects (id) on delete cascade,
  assigned_to uuid references auth.users (id) on delete set null,
  type text not null default 'Autre',
  title text not null check (char_length(title) between 1 and 200),
  due_at text not null,
  notes text not null default '',
  done boolean not null default false,
  done_at timestamptz,
  -- Marque d'un rappel créé par une automatisation : jamais deux fois le même.
  auto_key text,
  created_at timestamptz not null default now()
);
create index if not exists reminders_owner_idx on public.reminders (owner_id, due_at);
create index if not exists reminders_team_idx on public.reminders (team_id, due_at);
create unique index if not exists reminders_auto_idx on public.reminders (coalesce(team_id, owner_id), auto_key) where auto_key is not null;

alter table public.reminders enable row level security;
drop policy if exists "reminders_owner" on public.reminders;
create policy "reminders_owner" on public.reminders
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (
    (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
    and (team_id is null or team_id = (select public.my_team_id()))
  );

-- Réglages : une ligne par espace (l'équipe, ou l'utilisateur seul).
create table if not exists public.crm_settings (
  scope_id uuid primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.crm_settings enable row level security;
drop policy if exists "crm_settings_scope" on public.crm_settings;
create policy "crm_settings_scope" on public.crm_settings
  for all to authenticated
  using (scope_id = (select auth.uid()) or scope_id = (select public.my_team_id()))
  with check (scope_id = (select auth.uid()) or scope_id = (select public.my_team_id()));
