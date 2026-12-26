drop function if exists public.count_site_view(text, text);
drop table if exists public.site_views;
drop function if exists public.site_legal_for(text);
drop table if exists public.site_legal;
drop function if exists public.submit_site_request(text, text, text, text, text, jsonb, boolean);
drop function if exists private.live_site(text);
drop table if exists public.site_requests;
