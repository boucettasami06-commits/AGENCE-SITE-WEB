-- Suivi commercial : priorité, contact, prochaine étape et historique des appels.
alter table public.prospects
  add column if not exists priority text not null default 'moyenne' check (priority in ('haute', 'moyenne', 'basse')),
  add column if not exists contact_name text,
  add column if not exists next_type text,
  add column if not exists next_time text,
  add column if not exists next_place text,
  add column if not exists calls jsonb not null default '[]'::jsonb;

-- Prospects ajoutés à la main (rencontrés sur le terrain, recommandés).
alter table public.prospects drop constraint if exists prospects_source_check;
alter table public.prospects add constraint prospects_source_check check (source in ('demo', 'google', 'osm', 'sirene', 'manuel'));
