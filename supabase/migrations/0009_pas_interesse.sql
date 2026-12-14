-- Colonne « Pas intéressé » dans le suivi des prospects.
alter table public.prospects drop constraint if exists prospects_status_check;
alter table public.prospects add constraint prospects_status_check
  check (status in ('a_contacter', 'r1', 'r2', 'r3', 'pas_interesse', 'client'));
