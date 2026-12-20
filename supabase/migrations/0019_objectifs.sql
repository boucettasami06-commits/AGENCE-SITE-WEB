-- Websolt : objectif commercial de chaque utilisateur (une ligne par compte).
-- data : { monthly, currency, country, cities[], trades[], avgPrice, daysPerWeek, rates?, mail?, setAt }
create table if not exists public.sales_goals (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.sales_goals enable row level security;
drop policy if exists "sales_goals_owner" on public.sales_goals;
create policy "sales_goals_owner" on public.sales_goals
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
