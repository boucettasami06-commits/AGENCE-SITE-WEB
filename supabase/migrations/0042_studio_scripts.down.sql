-- Retire le studio et la bibliothèque de scripts. Attention : supprime les fiches, scripts, maquettes et épisodes saisis.
drop function if exists public.script_text(uuid);
drop function if exists public.script_library();
drop function if exists public.scripts_access();
drop table if exists public.studio_scenes;
drop table if exists public.studio_episodes;
drop table if exists public.studio_mockups;
drop table if exists public.studio_scripts;
drop table if exists public.studio_places;
drop table if exists public.studio_settings;
update public.billing_plans set features = features - 'scripts';
