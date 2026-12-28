-- Studio de tournage et bibliothèque de scripts commerciaux.
-- Ajout seulement : aucune table existante n'est modifiée ; billing_plans.features reçoit le droit « scripts ».
--
-- Séparation stricte : les établissements de tournage ont leur propre table, sans lien avec prospects, sites, documents
-- ou relances. Aucun envoi, devis, facture ou rappel ne peut donc partir de ces données.
-- Deux versions, un seul texte : le script complet reste réservé aux administrateurs. Les abonnés Pro et Business passent
-- par script_library() et script_text(), qui ne renvoient que les phrases du prospecteur des scripts publiés.

create table if not exists public.studio_places (
  id uuid primary key default gen_random_uuid(),
  seed_key text unique,
  name text not null check (char_length(name) between 1 and 120),
  trade text not null default '',
  city text not null default '',
  region text not null default '',
  address text not null default '',
  postal_code text not null default '',
  manager_first text not null default '',
  manager_last text not null default '',
  manager_age integer check (manager_age is null or manager_age between 18 and 99),
  personality text not null default '',
  description text not null default '',
  since text not null default '',
  staff text not null default '',
  services text not null default '',
  hours text not null default '',
  phone text not null default '',
  email text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  google text not null default '',
  site_situation text not null default 'absent' check (site_situation in ('absent', 'ancien', 'insuffisant')),
  booking_tool text not null default '',
  status text not null default 'actif' check (status in ('actif', 'archive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.studio_scripts (
  id uuid primary key default gen_random_uuid(),
  seed_key text unique,
  -- La fiche porte l'identité du personnage : le script ne la recopie pas, il utilise des variables ({contact}, {ville}…).
  place_id uuid references public.studio_places (id) on delete restrict,
  parent_id uuid references public.studio_scripts (id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  trade text not null default '',
  category text not null default '',
  kind text not null default 'appel' check (kind in ('appel', 'presentation')),
  level text not null default 'moyen' check (level in ('facile', 'moyen', 'difficile')),
  prospect_type text not null default '',
  goal text not null default '',
  outcome text not null default 'rdv' check (outcome in ('refus', 'non_abouti', 'rappel', 'rdv', 'accepte')),
  main_objection text not null default '',
  context text not null default '',
  situation text not null default '',
  difficulties text not null default '',
  direction text not null default '',
  duration_sec integer not null default 120 check (duration_sec between 10 and 3600),
  -- [{ "who": "p" (prospecteur) | "c" (commerce) | "j" (jeu, action), "text": "…", "play": "…" }]
  lines jsonb not null default '[]' check (jsonb_typeof(lines) = 'array'),
  -- [{ "objection": "…", "reply": "…" }]
  objections jsonb not null default '[]' check (jsonb_typeof(objections) = 'array'),
  status text not null default 'brouillon' check (status in ('brouillon', 'preparation', 'publie', 'archive')),
  -- Publication programmée : un script « publié » n'est visible des abonnés qu'à partir de cette date.
  publish_at timestamptz,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists studio_scripts_place_idx on public.studio_scripts (place_id);
create index if not exists studio_scripts_status_idx on public.studio_scripts (status, publish_at);

create table if not exists public.studio_mockups (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.studio_places (id) on delete restrict,
  label text not null default '',
  template text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists studio_mockups_place_idx on public.studio_mockups (place_id);

create table if not exists public.studio_episodes (
  id uuid primary key default gen_random_uuid(),
  seed_key text unique,
  number integer not null check (number between 1 and 9999),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '',
  learning text not null default '',
  place_id uuid references public.studio_places (id) on delete restrict,
  script_id uuid references public.studio_scripts (id) on delete set null,
  mockup_id uuid references public.studio_mockups (id) on delete set null,
  status text not null default 'a_preparer' check (status in ('a_preparer', 'pret', 'tournage', 'montage', 'programme', 'publie')),
  publish_day date,
  -- [{ "label": "…", "url": "https://…" }]
  videos jsonb not null default '[]' check (jsonb_typeof(videos) = 'array'),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.studio_scenes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  kind text not null default 'appel' check (kind in ('appel', 'presentation', 'autre')),
  place_id uuid references public.studio_places (id) on delete restrict,
  script_id uuid references public.studio_scripts (id) on delete set null,
  episode_id uuid references public.studio_episodes (id) on delete set null,
  caller text not null default '',
  actor text not null default '',
  day date,
  duration_min integer check (duration_min is null or duration_min between 1 and 600),
  outcome text check (outcome in ('refus', 'non_abouti', 'rappel', 'rdv', 'accepte')),
  status text not null default 'a_preparer' check (status in ('a_preparer', 'pret', 'appel_realise', 'refus', 'rdv', 'maquette_a_preparer', 'maquette_prete', 'presentation_realisee', 'montage', 'publie')),
  notes text not null default '',
  raw_url text not null default '',
  edit_url text not null default '',
  edit_notes text not null default '',
  -- Appel réel enregistré : aucun lien vidéo ni publication sans accord explicite de la personne.
  real_call boolean not null default false,
  consent_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint studio_scenes_consent check (not real_call or btrim(consent_note) <> '' or (raw_url = '' and edit_url = '' and status <> 'publie'))
);
create index if not exists studio_scenes_place_idx on public.studio_scenes (place_id);
create index if not exists studio_scenes_episode_idx on public.studio_scenes (episode_id);

create table if not exists public.studio_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
-- « bientot » : l'onglet est visible, le contenu fermé. « ouvert » : Pro et Business lisent les scripts publiés.
insert into public.studio_settings (key, value) values ('bibliotheque', '{"etat": "bientot"}') on conflict (key) do nothing;

do $$
declare t text;
begin
  foreach t in array array['studio_places', 'studio_scripts', 'studio_mockups', 'studio_episodes', 'studio_scenes', 'studio_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('drop policy if exists "%s_admin" on public.%I', t, t);
    execute format('create policy "%s_admin" on public.%I for all to authenticated using ((select public.is_billing_admin())) with check ((select public.is_billing_admin()))', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------- Droit « scripts » : Pro et Business
update public.billing_plans set features = features || '{"scripts": true}'::jsonb where id in ('pro', 'business');
update public.billing_plans set features = features || '{"scripts": false}'::jsonb where id in ('decouverte', 'starter');

-- « ouvert », « bientot » (bibliothèque pas encore ouverte) ou « offre » (offre sans accès aux scripts).
create or replace function public.scripts_access() returns text
language sql stable security definer set search_path = '' as $$
  select case
    when (select auth.uid()) is null then 'offre'
    when public.is_billing_admin() then 'ouvert'
    when coalesce((select s.value ->> 'etat' from public.studio_settings s where s.key = 'bibliotheque'), 'bientot') <> 'ouvert' then 'bientot'
    when exists (
      select 1 from public.billing_plans p
       where p.id = private.active_plan(private.billing_owner((select auth.uid())))
         and coalesce((p.features ->> 'scripts')::boolean, false)) then 'ouvert'
    else 'offre'
  end;
$$;
revoke all on function public.scripts_access() from public, anon;
grant execute on function public.scripts_access() to authenticated;

-- Liste des scripts publiés : aucun texte interne (contexte, situation, indications de jeu, répliques du prospect).
create or replace function public.script_library() returns table (
  id uuid, title text, trade text, category text, kind text, level text, prospect_type text, goal text, outcome text, main_objection text, duration_sec integer, steps integer)
language sql stable security definer set search_path = '' as $$
  select s.id, s.title, s.trade, s.category, s.kind, s.level, s.prospect_type, s.goal, s.outcome, s.main_objection, s.duration_sec,
         (select count(*)::integer from jsonb_array_elements(s.lines) l where l ->> 'who' = 'p')
    from public.studio_scripts s
   where public.scripts_access() = 'ouvert' and s.status = 'publie' and (s.publish_at is null or s.publish_at <= now())
   order by s.sort, s.title;
$$;
revoke all on function public.script_library() from public, anon;
grant execute on function public.script_library() to authenticated;

-- Texte du prospecteur seul, avec les noms de la fiche pour remplir les variables. Rien si l'accès n'est pas ouvert.
create or replace function public.script_text(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
      'id', s.id, 'title', s.title, 'trade', s.trade, 'kind', s.kind, 'outcome', s.outcome, 'main_objection', s.main_objection, 'duration_sec', s.duration_sec,
      'lines', coalesce((select jsonb_agg(l ->> 'text' order by n) from jsonb_array_elements(s.lines) with ordinality x(l, n) where l ->> 'who' = 'p'), '[]'::jsonb),
      'vars', jsonb_build_object('etablissement', coalesce(p.name, ''), 'contact', coalesce(p.manager_first, ''), 'nom_gerant', coalesce(p.manager_last, ''), 'ville', coalesce(p.city, '')))
    from public.studio_scripts s left join public.studio_places p on p.id = s.place_id
   where s.id = p_id and public.scripts_access() = 'ouvert' and s.status = 'publie' and (s.publish_at is null or s.publish_at <= now());
$$;
revoke all on function public.script_text(uuid) from public, anon;
grant execute on function public.script_text(uuid) to authenticated;
