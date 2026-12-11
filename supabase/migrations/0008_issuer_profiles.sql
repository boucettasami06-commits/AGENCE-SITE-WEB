-- Devanto : coordonnées de l'entreprise de l'utilisateur, saisies une fois et reprises sur chaque devis et facture.
create table if not exists public.issuer_profiles (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.issuer_profiles enable row level security;
drop policy if exists "issuer_profiles_owner" on public.issuer_profiles;
create policy "issuer_profiles_owner" on public.issuer_profiles
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
