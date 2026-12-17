-- Zone d'un prospect : la ville (ou le pays) de la recherche d'où il vient ; sert à ranger les prospects par ville.
alter table public.prospects add column if not exists zone text;
create index if not exists prospects_zone_idx on public.prospects (owner_id, zone);

-- Veilles : recherches enregistrées, relancées chaque jour pour repérer les commerces apparus depuis la dernière fois.
create table if not exists public.watches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  label text not null check (char_length(label) between 1 and 120),
  -- Critères de la recherche : { q, pays, metier }.
  params jsonb not null,
  -- Identifiants des commerces déjà vus (pour ne signaler que les nouveaux).
  known jsonb not null default '[]'::jsonb,
  -- Commerces apparus lors des derniers passages.
  fresh jsonb not null default '[]'::jsonb,
  last_run timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists watches_owner_idx on public.watches (owner_id, created_at);
create index if not exists watches_team_idx on public.watches (team_id, created_at);

alter table public.watches enable row level security;
drop policy if exists "watches_owner" on public.watches;
create policy "watches_owner" on public.watches
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (
    (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
    and (team_id is null or team_id = (select public.my_team_id()))
  );
