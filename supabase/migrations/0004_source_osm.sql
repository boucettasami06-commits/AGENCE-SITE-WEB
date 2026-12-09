-- Commerces réels issus d'OpenStreetMap.
alter table public.prospects drop constraint if exists prospects_source_check;
alter table public.prospects add constraint prospects_source_check check (source in ('demo', 'google', 'osm'));
