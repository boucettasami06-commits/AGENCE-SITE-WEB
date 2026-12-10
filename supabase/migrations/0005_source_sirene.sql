-- Commerces issus du registre officiel des entreprises (SIRENE).
alter table public.prospects drop constraint if exists prospects_source_check;
alter table public.prospects add constraint prospects_source_check check (source in ('demo', 'google', 'osm', 'sirene'));
