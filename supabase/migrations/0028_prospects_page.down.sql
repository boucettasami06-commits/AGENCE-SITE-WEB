-- Retire la fonction de pagination des prospects (aucune donnée n'est concernée).
drop function if exists public.prospects_page(jsonb);
