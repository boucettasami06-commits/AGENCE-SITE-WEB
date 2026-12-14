-- Conceptions de site par l'IA : une ligne par conception, pour le quota mensuel de chaque compte.
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('conception', 'modification')),
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_owner_idx on public.ai_usage (owner_id, created_at desc);

alter table public.ai_usage enable row level security;

-- Chacun lit et ajoute ses propres lignes ; personne ne peut en modifier ni en supprimer.
drop policy if exists "ai_usage_read" on public.ai_usage;
create policy "ai_usage_read" on public.ai_usage
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "ai_usage_insert" on public.ai_usage;
create policy "ai_usage_insert" on public.ai_usage
  for insert to authenticated with check (owner_id = (select auth.uid()));
