-- Présence en ligne d'un commerce : réseaux sociaux, plateforme de réservation, photos trouvées sur son propre site.
alter table public.prospects add column if not exists presence jsonb not null default '{}'::jsonb;
