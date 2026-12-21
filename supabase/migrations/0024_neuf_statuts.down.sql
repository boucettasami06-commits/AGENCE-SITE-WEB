-- Retour aux six statuts : les nouveaux statuts sont ramenés à l'étape la plus proche (aucune fiche supprimée).
update public.prospects set status = 'a_contacter' where status = 'nouveau';
update public.prospects set status = 'r2' where status = 'rdv';
update public.prospects set status = 'r1' where status = 'a_relancer';
alter table public.prospects drop constraint if exists prospects_status_check;
alter table public.prospects add constraint prospects_status_check
  check (status in ('a_contacter', 'r1', 'r2', 'r3', 'pas_interesse', 'client'));
