-- Adresse e-mail du client, sur la fiche du prospect : elle préremplit les devis et sert à leur envoi.
alter table public.prospects add column if not exists email text;
