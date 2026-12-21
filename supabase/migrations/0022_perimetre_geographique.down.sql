-- Retour arrière de 0022 : supprime l'index des commerces repérés et les colonnes géographiques.
-- Les notes, statuts et historiques des prospects ne sont pas touchés.
drop table if exists public.discoveries;

drop index if exists public.prospects_owner_siret_idx;
drop index if exists public.prospects_owner_commune_idx;
drop index if exists public.prospects_owner_postal_idx;
alter table public.prospects drop constraint if exists prospects_commune_status_check;
alter table public.prospects
  drop column if exists siret,
  drop column if exists country_code,
  drop column if exists commune_code,
  drop column if exists commune_name,
  drop column if exists commune_status,
  drop column if exists commune_via,
  drop column if exists commune_checked_at;
