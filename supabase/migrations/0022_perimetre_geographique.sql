-- Périmètre géographique des prospects et index des commerces repérés.
--
-- 1. Prospects : le pays et la commune (code INSEE) sont séparés de « zone », qui reste le libellé
--    de la recherche d'origine (« Paris », « France »…) et n'est plus utilisé comme ville.
--    Les colonnes sont remplies par la requalification (application), sans toucher aux notes,
--    statuts, historiques ni autres données du CRM.
-- 2. discoveries : commerces réels repérés par les recherches d'un compte (registre SIRENE,
--    OpenStreetMap, Google Places), sans doublon. L'ajout à « Mon CRM » reste une action de l'utilisateur.

alter table public.prospects
  add column if not exists siret text,
  add column if not exists country_code text,
  add column if not exists commune_code text,
  add column if not exists commune_name text,
  add column if not exists commune_status text,
  add column if not exists commune_via text,
  add column if not exists commune_checked_at timestamptz;

alter table public.prospects drop constraint if exists prospects_commune_status_check;
alter table public.prospects add constraint prospects_commune_status_check
  check (commune_status is null or commune_status in ('verifiee', 'a_verifier'));

-- SIRET connu par l'identifiant du registre.
update public.prospects
   set siret = substring(external_id from '^sirene-(\d{14})$')
 where siret is null and external_id ~ '^sirene-\d{14}$';

create index if not exists prospects_owner_siret_idx on public.prospects (owner_id, siret) where siret is not null;
create index if not exists prospects_owner_commune_idx on public.prospects (owner_id, commune_code);
create index if not exists prospects_owner_postal_idx on public.prospects (owner_id, postal_code);

create table if not exists public.discoveries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  external_id text not null,
  siret text,
  source text not null check (source in ('sirene', 'osm', 'google')),
  name text not null,
  trade text,
  activity text,
  postal_code text,
  city text,
  country_code text,
  commune_code text,
  has_phone boolean not null default false,
  -- « site » : site officiel connu ; « a_verifier » : aucun site connu, pas encore recherché.
  web_status text not null default 'a_verifier' check (web_status in ('site', 'a_verifier')),
  search_label text,
  data jsonb not null,
  first_seen_at timestamptz not null default now(),
  checked_at timestamptz not null default now(),
  unique (owner_id, external_id)
);

create index if not exists discoveries_owner_trade_idx on public.discoveries (owner_id, country_code, activity);
create index if not exists discoveries_owner_seen_idx on public.discoveries (owner_id, first_seen_at desc);
create index if not exists discoveries_owner_siret_idx on public.discoveries (owner_id, siret) where siret is not null;

alter table public.discoveries enable row level security;

drop policy if exists discoveries_select on public.discoveries;
drop policy if exists discoveries_insert on public.discoveries;
drop policy if exists discoveries_update on public.discoveries;
drop policy if exists discoveries_delete on public.discoveries;
create policy discoveries_select on public.discoveries for select to authenticated using (owner_id = (select auth.uid()));
create policy discoveries_insert on public.discoveries for insert to authenticated with check (owner_id = (select auth.uid()));
create policy discoveries_update on public.discoveries for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy discoveries_delete on public.discoveries for delete to authenticated using (owner_id = (select auth.uid()));

grant select, insert, update, delete on public.discoveries to authenticated;
