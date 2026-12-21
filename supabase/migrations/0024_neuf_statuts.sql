-- Neuf statuts de suivi : Nouveau, À contacter, Contacté (r1), Intéressé (r2), Rendez-vous, Devis envoyé (r3),
-- Client signé (client), Refusé (pas_interesse), À relancer. Les identifiants existants sont conservés :
-- aucune fiche ne change d'étape, seuls leurs noms affichés changent.
alter table public.prospects drop constraint if exists prospects_status_check;
alter table public.prospects add constraint prospects_status_check
  check (status in ('nouveau', 'a_contacter', 'r1', 'r2', 'rdv', 'r3', 'client', 'pas_interesse', 'a_relancer'));
