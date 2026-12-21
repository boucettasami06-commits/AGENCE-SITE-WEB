-- Websolt : abonnements, crédits (deux portefeuilles), achats, conditions acceptées, administration.
-- Réversible : voir 0020_abonnements_credits.down.sql. Ne modifie aucune table existante.
--
-- Principes
-- * Deux portefeuilles indépendants : « prospect » (1 prospect qualifié enregistré = 1 crédit)
--   et « generation » (1 nouveau site généré = 1 crédit).
-- * Chaque attribution est un lot (credit_lots) : mensuel, report, achat, ajustement ou découverte,
--   avec sa date d'expiration. Une référence unique par lot empêche toute double attribution.
-- * Chaque mouvement est écrit dans credit_ledger, qui ne peut être ni modifié ni supprimé.
-- * Consommation : d'abord les crédits inclus (mensuels, reportés…) qui expirent le plus tôt,
--   puis les crédits achetés, par date d'expiration. Une référence par action empêche le double débit.
-- * Les attributions liées au paiement passent par des fonctions protégées par le secret du serveur
--   (même mécanisme que create_account) : un utilisateur ne peut jamais s'attribuer de crédits.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- Offres et packs (administrables)
create table if not exists public.billing_plans (
  id text primary key,
  name text not null,
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'EUR',
  prospect_quota integer not null default 0 check (prospect_quota >= 0),
  generation_quota integer not null default 0 check (generation_quota >= 0),
  -- Report des crédits prospects : durée maximale (mois) et plafond (multiple du quota mensuel).
  rollover_months integer not null default 0 check (rollover_months between 0 and 12),
  rollover_cap_factor numeric not null default 0 check (rollover_cap_factor >= 0),
  -- { crm, ai, signature, gmail, quotes, automations, styles (rendus de modèles ; null : tous), sectors (familles de métiers ; null : toutes) }
  features jsonb not null default '{}'::jsonb,
  whop_plan_id text unique,
  active boolean not null default true,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_packs (
  id text primary key,
  name text not null,
  wallet text not null check (wallet in ('prospect', 'generation')),
  quantity integer not null check (quantity > 0),
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'EUR',
  validity_months integer not null default 12 check (validity_months between 1 and 36),
  whop_plan_id text unique,
  active boolean not null default false,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

-- « Sans abonnement » : aucun crédit (offre inactive, donc ni proposée ni attribuée) ; le compte garde l'accès à ses données.
-- Droits : uniquement des fonctionnalités réellement développées (pas d'assistant IA, pas de Gmail).
insert into public.billing_plans (id, name, price_cents, prospect_quota, generation_quota, rollover_months, rollover_cap_factor, features, sort, active) values
  ('decouverte', 'Sans abonnement', 0, 0, 0, 0, 0,
    '{"crm":"basique","businessPlan":false,"automations":"aucune","quotes":false,"team":false,"fromProspect":false,"styles":["studio","immersif","signature"],"styleChoice":1,"sectors":["restauration","beaute","alimentation","habitat","boutiques","sante"]}', 0, false),
  ('starter', 'Starter', 2900, 100, 20, 3, 2,
    '{"crm":"basique","businessPlan":false,"automations":"aucune","quotes":false,"team":false,"fromProspect":false,"styles":["studio","immersif","signature"],"styleChoice":1,"sectors":["restauration","beaute","alimentation","habitat","boutiques","sante"]}', 1, true),
  ('pro', 'Pro', 5900, 500, 100, 3, 2,
    '{"crm":"complet","businessPlan":true,"automations":"limitees","quotes":false,"team":false,"fromProspect":true,"styles":["studio","immersif","signature"],"styleChoice":0,"sectors":["restauration","beaute","alimentation","habitat","boutiques","sante"]}', 2, true),
  ('business', 'Business', 9900, 1500, 300, 3, 2,
    '{"crm":"avance","businessPlan":true,"automations":"avancees","quotes":true,"team":true,"fromProspect":true,"styles":null,"styleChoice":0,"sectors":null}', 3, true)
on conflict (id) do nothing;

-- Packs de crédits (prix TTC communiqués ; modifiables dans l'administration). L'achat n'est possible qu'une fois
-- chaque pack relié à un produit du prestataire de paiement (whop_plan_id).
insert into public.billing_packs (id, name, wallet, quantity, price_cents, validity_months, active, sort) values
  ('prospects-100', '100 crédits prospects', 'prospect', 100, 490, 12, true, 1),
  ('prospects-300', '300 crédits prospects', 'prospect', 300, 1190, 12, true, 2),
  ('prospects-700', '700 crédits prospects', 'prospect', 700, 2490, 12, true, 3),
  ('prospects-1500', '1 500 crédits prospects', 'prospect', 1500, 4490, 12, true, 4),
  ('generations-5', '5 générations de sites', 'generation', 5, 990, 12, true, 5),
  ('generations-15', '15 générations de sites', 'generation', 15, 2490, 12, true, 6),
  ('generations-30', '30 générations de sites', 'generation', 30, 3990, 12, true, 7)
on conflict (id) do nothing;

-- ---------------------------------------------------------------- Abonnements
create table if not exists public.subscriptions (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  plan_id text not null references public.billing_plans (id),
  status text not null check (status in ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  provider text not null default 'whop',
  provider_ref text unique,
  period_start timestamptz,
  period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  -- Modèle choisi par une offre « un modèle au choix » (Starter) : écrit par billing_choose_model uniquement.
  model_choice text check (model_choice in ('studio', 'immersif', 'signature')),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Crédits
create table if not exists public.credit_lots (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  wallet text not null check (wallet in ('prospect', 'generation')),
  origin text not null check (origin in ('monthly', 'rollover', 'purchase', 'adjustment', 'discovery')),
  quantity integer not null check (quantity > 0),
  remaining integer not null check (remaining >= 0),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  ref text not null,
  check (remaining <= quantity),
  unique (owner_id, ref)
);
create index if not exists credit_lots_owner_idx on public.credit_lots (owner_id, wallet, expires_at);

create table if not exists public.credit_ledger (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  wallet text not null check (wallet in ('prospect', 'generation')),
  lot_id uuid references public.credit_lots (id) on delete set null,
  delta integer not null check (delta <> 0),
  reason text not null,
  ref text not null,
  note text,
  actor uuid,
  created_at timestamptz not null default now()
);
create index if not exists credit_ledger_owner_idx on public.credit_ledger (owner_id, created_at desc);
-- Une action débitée une seule fois, même si elle est envoyée deux fois.
create unique index if not exists credit_ledger_once_idx on public.credit_ledger (owner_id, reason, ref, lot_id) where delta < 0;

-- L'historique est définitif : aucune modification ni suppression, même par un administrateur.
create or replace function private.ledger_is_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Suppression du compte (cascade) : seule exception autorisée.
  if not exists (select 1 from auth.users where id = old.owner_id) then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  raise exception 'credit_ledger est en lecture seule' using errcode = '42501';
end;
$$;
drop trigger if exists credit_ledger_immutable on public.credit_ledger;
create trigger credit_ledger_immutable before update or delete on public.credit_ledger
  for each row execute function private.ledger_is_immutable();

-- ---------------------------------------------------------------- Achats et événements de paiement
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  pack_id text not null references public.billing_packs (id),
  provider text not null default 'whop',
  provider_ref text not null unique,
  amount_cents integer not null,
  currency text not null default 'EUR',
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  lot_id uuid references public.credit_lots (id) on delete set null,
  created_at timestamptz not null default now(),
  refunded_at timestamptz
);

create table if not exists public.webhook_events (
  id text primary key,
  provider text not null,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error text
);

-- ---------------------------------------------------------------- Conditions générales
create table if not exists public.terms_versions (
  version text primary key,
  published_at timestamptz not null default now(),
  content text not null,
  sha256 text not null
);

create table if not exists public.terms_acceptances (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  version text not null references public.terms_versions (version),
  accepted_at timestamptz not null default now(),
  user_agent text,
  -- Empreinte du texte accepté, recopiée au moment de l'acceptation (preuve).
  sha256 text not null,
  unique (owner_id, version)
);

-- ---------------------------------------------------------------- Administration et livraison
create table if not exists public.billing_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create table if not exists public.delivery_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  sector text not null,
  cities text[] not null default '{}',
  filters jsonb not null default '{}'::jsonb,
  status text not null default 'en_attente' check (status in ('en_attente', 'en_cours', 'termine', 'interrompu', 'erreur')),
  found integer not null default 0,
  saved integer not null default 0,
  charged integer not null default 0,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists delivery_jobs_owner_idx on public.delivery_jobs (owner_id, created_at desc);

-- ---------------------------------------------------------------- Droits d'accès (RLS)
-- (dans le schéma public : le schéma private reste fermé aux utilisateurs)
create or replace function public.is_billing_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.billing_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_billing_admin() from public, anon;
grant execute on function public.is_billing_admin() to authenticated;

alter table public.billing_plans enable row level security;
alter table public.billing_packs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.credit_lots enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.purchases enable row level security;
alter table public.webhook_events enable row level security;
alter table public.terms_versions enable row level security;
alter table public.terms_acceptances enable row level security;
alter table public.billing_admins enable row level security;
alter table public.delivery_jobs enable row level security;

-- Offres, packs et conditions : publics en lecture ; modifiables par les administrateurs.
drop policy if exists "plans_read" on public.billing_plans;
create policy "plans_read" on public.billing_plans for select to anon, authenticated using (true);
drop policy if exists "plans_admin" on public.billing_plans;
create policy "plans_admin" on public.billing_plans for update to authenticated using (public.is_billing_admin()) with check (public.is_billing_admin());
drop policy if exists "packs_read" on public.billing_packs;
create policy "packs_read" on public.billing_packs for select to anon, authenticated using (active or public.is_billing_admin());
drop policy if exists "packs_admin" on public.billing_packs;
create policy "packs_admin" on public.billing_packs for all to authenticated using (public.is_billing_admin()) with check (public.is_billing_admin());
drop policy if exists "terms_read" on public.terms_versions;
create policy "terms_read" on public.terms_versions for select to anon, authenticated using (true);
drop policy if exists "terms_admin" on public.terms_versions;
create policy "terms_admin" on public.terms_versions for insert to authenticated with check (public.is_billing_admin());

-- Données de chaque compte : lecture de ses propres lignes (et de toutes pour un administrateur).
-- Aucune écriture directe : tout passe par les fonctions ci-dessous.
drop policy if exists "subscriptions_read" on public.subscriptions;
create policy "subscriptions_read" on public.subscriptions for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "lots_read" on public.credit_lots;
create policy "lots_read" on public.credit_lots for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "ledger_read" on public.credit_ledger;
create policy "ledger_read" on public.credit_ledger for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "purchases_read" on public.purchases;
create policy "purchases_read" on public.purchases for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "acceptances_read" on public.terms_acceptances;
create policy "acceptances_read" on public.terms_acceptances for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "webhooks_admin" on public.webhook_events;
create policy "webhooks_admin" on public.webhook_events for select to authenticated using (public.is_billing_admin());
drop policy if exists "admins_read" on public.billing_admins;
create policy "admins_read" on public.billing_admins for select to authenticated using (user_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "delivery_owner" on public.delivery_jobs;
create policy "delivery_owner" on public.delivery_jobs for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- ---------------------------------------------------------------- Fonctions internes
-- Secret du serveur : même empreinte que pour create_account (variable DEMO_ACCOUNT_SECRET).
create or replace function private.check_server_secret(p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_hash text;
begin
  select value into v_hash from private.settings where key = 'demo_secret_sha256';
  if v_hash is null or p_secret is null or encode(extensions.digest(p_secret, 'sha256'), 'hex') <> v_hash then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.check_server_secret(text) from public, anon, authenticated;

-- Solde disponible d'un portefeuille (lots non expirés).
create or replace function private.credit_balance(p_owner uuid, p_wallet text) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(remaining), 0)::integer from public.credit_lots
   where owner_id = p_owner and wallet = p_wallet and remaining > 0 and (expires_at is null or expires_at > now());
$$;
revoke all on function private.credit_balance(uuid, text) from public, anon, authenticated;

-- Attribue un lot (idempotent par référence) ; renvoie l'identifiant du lot.
create or replace function private.grant_lot(p_owner uuid, p_wallet text, p_origin text, p_qty integer, p_expires timestamptz, p_ref text, p_reason text, p_note text, p_actor uuid, p_granted timestamptz default now())
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if p_qty <= 0 then return null; end if;
  insert into public.credit_lots (owner_id, wallet, origin, quantity, remaining, granted_at, expires_at, ref)
  values (p_owner, p_wallet, p_origin, p_qty, p_qty, p_granted, p_expires, p_ref)
  on conflict (owner_id, ref) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from public.credit_lots where owner_id = p_owner and ref = p_ref;
    return v_id; -- déjà attribué : rien de plus
  end if;
  insert into public.credit_ledger (owner_id, wallet, lot_id, delta, reason, ref, note, actor)
  values (p_owner, p_wallet, v_id, p_qty, p_reason, p_ref, p_note, p_actor);
  return v_id;
end;
$$;
revoke all on function private.grant_lot(uuid, text, text, integer, timestamptz, text, text, text, uuid, timestamptz) from public, anon, authenticated;

-- Retire ce qui reste d'un lot (expiration, plafond de report, remboursement), avec sa trace.
create or replace function private.drain_lot(p_lot uuid, p_amount integer, p_reason text, p_note text, p_actor uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_lot public.credit_lots;
begin
  select * into v_lot from public.credit_lots where id = p_lot for update;
  if v_lot.id is null or v_lot.remaining = 0 or p_amount <= 0 then return; end if;
  update public.credit_lots set remaining = remaining - least(p_amount, v_lot.remaining) where id = p_lot;
  insert into public.credit_ledger (owner_id, wallet, lot_id, delta, reason, ref, note, actor)
  values (v_lot.owner_id, v_lot.wallet, p_lot, -least(p_amount, v_lot.remaining), p_reason, p_reason || ':' || p_lot::text || ':' || extract(epoch from now())::text, p_note, p_actor);
end;
$$;
revoke all on function private.drain_lot(uuid, integer, text, text, uuid) from public, anon, authenticated;

-- Débite n crédits d'un compte, une seule fois par (motif, référence). Ordre : crédits inclus dans l'abonnement,
-- puis crédits reportés, puis crédits achetés ; à rang égal, ceux qui expirent le plus tôt.
create or replace function private.consume(p_owner uuid, p_wallet text, p_n integer, p_reason text, p_ref text, p_actor uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_left integer := p_n;
  v_take integer;
  v_lot record;
begin
  if p_n is null or p_n <= 0 or p_n > 10000 then raise exception 'invalid_amount' using errcode = '22023'; end if;
  if p_ref is null or length(p_ref) > 200 or p_reason is null or length(p_reason) > 40 then raise exception 'invalid_ref' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text || ':' || p_wallet, 0));
  if exists (select 1 from public.credit_ledger where owner_id = p_owner and reason = p_reason and ref = p_ref and delta < 0) then
    return 0; -- déjà débité
  end if;
  if private.credit_balance(p_owner, p_wallet) < p_n then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  for v_lot in
    select id, remaining from public.credit_lots
     where owner_id = p_owner and wallet = p_wallet and remaining > 0 and (expires_at is null or expires_at > now())
     order by case origin when 'purchase' then 2 when 'rollover' then 1 else 0 end, expires_at nulls last, granted_at
     for update
  loop
    v_take := least(v_lot.remaining, v_left);
    update public.credit_lots set remaining = remaining - v_take where id = v_lot.id;
    insert into public.credit_ledger (owner_id, wallet, lot_id, delta, reason, ref, actor)
    values (p_owner, p_wallet, v_lot.id, -v_take, p_reason, p_ref, p_actor);
    v_left := v_left - v_take;
    exit when v_left = 0;
  end loop;
  return p_n;
end;
$$;
revoke all on function private.consume(uuid, text, integer, text, text, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- Fonctions appelées par l'application
-- Débit par l'utilisateur lui-même (prospect enregistré, site généré). Renvoie le solde restant.
create or replace function public.billing_consume(p_wallet text, p_reason text, p_refs text[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_owner uuid := (select auth.uid());
  v_ref text;
  v_new text[] := '{}';
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_wallet not in ('prospect', 'generation') or p_reason not in ('prospect', 'generation') then raise exception 'invalid_wallet' using errcode = '22023'; end if;
  if p_refs is null or cardinality(p_refs) = 0 or cardinality(p_refs) > 2000 then raise exception 'invalid_refs' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_owner::text || ':' || p_wallet, 0));
  -- Seules les références jamais débitées comptent (un doublon ne coûte rien).
  foreach v_ref in array (select array_agg(distinct r) from unnest(p_refs) r) loop
    if not exists (select 1 from public.credit_ledger where owner_id = v_owner and reason = p_reason and ref = v_ref and delta < 0) then
      v_new := v_new || v_ref;
    end if;
  end loop;
  if private.credit_balance(v_owner, p_wallet) < cardinality(v_new) then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  foreach v_ref in array v_new loop
    perform private.consume(v_owner, p_wallet, 1, p_reason, v_ref, v_owner);
  end loop;
  return jsonb_build_object('charged', cardinality(v_new), 'balance', private.credit_balance(v_owner, p_wallet));
end;
$$;
revoke all on function public.billing_consume(text, text, text[]) from public, anon;
grant execute on function public.billing_consume(text, text, text[]) to authenticated;

-- Crédits de découverte, une seule fois par compte, pour un compte sans abonnement.
create or replace function public.billing_ensure_discovery()
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_owner uuid := (select auth.uid());
  v_plan public.billing_plans;
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if exists (select 1 from public.subscriptions where owner_id = v_owner) then return; end if;
  select * into v_plan from public.billing_plans where id = 'decouverte' and active;
  if v_plan.id is null or v_plan.prospect_quota + v_plan.generation_quota <= 0 then return; end if;
  perform private.grant_lot(v_owner, 'prospect', 'discovery', v_plan.prospect_quota, null, 'discovery:prospect', 'decouverte', null, null);
  perform private.grant_lot(v_owner, 'generation', 'discovery', v_plan.generation_quota, null, 'discovery:generation', 'decouverte', null, null);
end;
$$;
revoke all on function public.billing_ensure_discovery() from public, anon;
grant execute on function public.billing_ensure_discovery() to authenticated;

-- Acceptation des conditions générales (version exacte et empreinte du texte).
create or replace function public.billing_accept_terms(p_version text, p_user_agent text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_owner uuid := (select auth.uid());
  v_sha text;
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  select sha256 into v_sha from public.terms_versions where version = p_version;
  if v_sha is null then raise exception 'unknown_version' using errcode = '22023'; end if;
  insert into public.terms_acceptances (owner_id, version, user_agent, sha256)
  values (v_owner, p_version, left(p_user_agent, 300), v_sha)
  on conflict (owner_id, version) do nothing;
end;
$$;
revoke all on function public.billing_accept_terms(text, text) from public, anon;
grant execute on function public.billing_accept_terms(text, text) to authenticated;

-- Offre « un modèle au choix » : enregistre une seule fois le rendu choisi. Refusé hors d'une telle offre
-- et pour un rendu qui n'en fait pas partie.
create or replace function public.billing_choose_model(p_style text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_owner uuid := (select auth.uid());
  v_features jsonb;
begin
  if v_owner is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  select p.features into v_features
    from public.subscriptions s join public.billing_plans p on p.id = s.plan_id
   where s.owner_id = v_owner and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now());
  if v_features is null or coalesce((v_features ->> 'styleChoice')::int, 0) < 1 then raise exception 'no_choice' using errcode = '22023'; end if;
  if jsonb_typeof(v_features -> 'styles') = 'array' and not (v_features -> 'styles') ? p_style then raise exception 'invalid_style' using errcode = '22023'; end if;
  update public.subscriptions set model_choice = p_style, updated_at = now() where owner_id = v_owner and model_choice is null;
end;
$$;
revoke all on function public.billing_choose_model(text) from public, anon;
grant execute on function public.billing_choose_model(text) to authenticated;

-- Abonnement reçu du prestataire de paiement (webhook vérifié côté serveur) : met à jour l'abonnement
-- et, au début de chaque période payée, reporte les crédits prospects (plafonnés) puis attribue les
-- crédits du mois. Idempotent : une même période n'est jamais créditée deux fois.
create or replace function public.billing_apply_subscription(
  p_secret text, p_owner uuid, p_plan text, p_status text, p_provider_ref text,
  p_period_start timestamptz, p_period_end timestamptz, p_cancel boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_plan public.billing_plans;
  v_ref text;
  v_cap integer;
  v_rolled integer;
  v_excess integer;
  v_lot record;
  v_granted boolean := false;
begin
  perform private.check_server_secret(p_secret);
  select * into v_plan from public.billing_plans where id = p_plan;
  if v_plan.id is null then raise exception 'unknown_plan' using errcode = '22023'; end if;
  if p_status not in ('active', 'trialing', 'past_due', 'canceled', 'expired') then raise exception 'invalid_status' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text || ':prospect', 0));
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text || ':generation', 0));

  insert into public.subscriptions (owner_id, plan_id, status, provider_ref, period_start, period_end, cancel_at_period_end, updated_at)
  values (p_owner, p_plan, p_status, p_provider_ref, p_period_start, p_period_end, coalesce(p_cancel, false), now())
  on conflict (owner_id) do update set plan_id = excluded.plan_id, status = excluded.status, provider_ref = excluded.provider_ref,
    period_start = excluded.period_start, period_end = excluded.period_end, cancel_at_period_end = excluded.cancel_at_period_end, updated_at = now();

  if p_status in ('active', 'trialing') and p_period_start is not null and p_period_end is not null and p_period_end > now() then
    v_ref := 'monthly:' || coalesce(p_provider_ref, p_owner::text) || ':' || to_char(p_period_start at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI');
    if not exists (select 1 from public.credit_lots where owner_id = p_owner and ref = v_ref || ':prospect') then
      -- 1. Crédits prospects mensuels non utilisés : reportés (durée et plafond de l'offre) ou expirés.
      for v_lot in
        select id, granted_at, remaining from public.credit_lots
         where owner_id = p_owner and wallet = 'prospect' and origin = 'monthly' and remaining > 0
           and (expires_at is null or expires_at > now() - interval '7 days')
         for update
      loop
        if v_plan.rollover_months > 0 then
          update public.credit_lots set origin = 'rollover', expires_at = v_lot.granted_at + make_interval(months => v_plan.rollover_months) where id = v_lot.id;
        else
          perform private.drain_lot(v_lot.id, v_lot.remaining, 'expiration', 'Fin de période sans report', null);
        end if;
      end loop;
      -- Reports trop anciens : expirés.
      for v_lot in select id, remaining from public.credit_lots
        where owner_id = p_owner and wallet = 'prospect' and origin = 'rollover' and remaining > 0 and expires_at <= now()
      loop
        perform private.drain_lot(v_lot.id, v_lot.remaining, 'expiration', 'Report arrivé à échéance', null);
      end loop;
      -- Plafond : crédits reportés + nouveau mois ≤ plafond × quota mensuel ; on retire les plus anciens d'abord.
      v_cap := floor(v_plan.rollover_cap_factor * v_plan.prospect_quota);
      select coalesce(sum(remaining), 0) into v_rolled from public.credit_lots
       where owner_id = p_owner and wallet = 'prospect' and origin = 'rollover' and remaining > 0 and (expires_at is null or expires_at > now());
      v_excess := v_rolled + v_plan.prospect_quota - greatest(v_cap, v_plan.prospect_quota);
      for v_lot in select id, remaining from public.credit_lots
        where owner_id = p_owner and wallet = 'prospect' and origin = 'rollover' and remaining > 0 and (expires_at is null or expires_at > now())
        order by granted_at
      loop
        exit when v_excess <= 0;
        perform private.drain_lot(v_lot.id, least(v_lot.remaining, v_excess), 'plafond_report', 'Plafond de report atteint', null);
        v_excess := v_excess - least(v_lot.remaining, v_excess);
      end loop;
      -- 2. Crédits de génération mensuels : pas de report.
      for v_lot in select id, remaining from public.credit_lots
        where owner_id = p_owner and wallet = 'generation' and origin = 'monthly' and remaining > 0
      loop
        perform private.drain_lot(v_lot.id, v_lot.remaining, 'expiration', 'Fin de période', null);
      end loop;
      -- 3. Crédits du nouveau mois.
      perform private.grant_lot(p_owner, 'prospect', 'monthly', v_plan.prospect_quota, p_period_end, v_ref || ':prospect', 'abonnement', v_plan.name, null, p_period_start);
      perform private.grant_lot(p_owner, 'generation', 'monthly', v_plan.generation_quota, p_period_end, v_ref || ':generation', 'abonnement', v_plan.name, null, p_period_start);
      v_granted := true;
    end if;
  end if;
  return jsonb_build_object('granted', v_granted, 'prospect', private.credit_balance(p_owner, 'prospect'), 'generation', private.credit_balance(p_owner, 'generation'));
end;
$$;
revoke all on function public.billing_apply_subscription(text, uuid, text, text, text, timestamptz, timestamptz, boolean) from public, authenticated;
grant execute on function public.billing_apply_subscription(text, uuid, text, text, text, timestamptz, timestamptz, boolean) to anon;

-- Achat d'un pack payé (webhook vérifié) : un lot acheté, distinct des crédits inclus, valable N mois.
create or replace function public.billing_record_purchase(p_secret text, p_owner uuid, p_pack text, p_provider_ref text, p_amount_cents integer, p_currency text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_pack public.billing_packs;
  v_lot uuid;
begin
  perform private.check_server_secret(p_secret);
  select * into v_pack from public.billing_packs where id = p_pack;
  if v_pack.id is null then raise exception 'unknown_pack' using errcode = '22023'; end if;
  if exists (select 1 from public.purchases where provider_ref = p_provider_ref) then
    return jsonb_build_object('duplicate', true);
  end if;
  v_lot := private.grant_lot(p_owner, v_pack.wallet, 'purchase', v_pack.quantity, now() + make_interval(months => v_pack.validity_months),
    'purchase:' || p_provider_ref, 'achat', v_pack.name, null);
  insert into public.purchases (owner_id, pack_id, provider_ref, amount_cents, currency, lot_id)
  values (p_owner, p_pack, p_provider_ref, p_amount_cents, coalesce(p_currency, 'EUR'), v_lot);
  return jsonb_build_object('duplicate', false, 'balance', private.credit_balance(p_owner, v_pack.wallet));
end;
$$;
revoke all on function public.billing_record_purchase(text, uuid, text, text, integer, text) from public, authenticated;
grant execute on function public.billing_record_purchase(text, uuid, text, text, integer, text) to anon;

-- Remboursement d'un achat : les crédits restants du pack sont retirés (ceux déjà utilisés ne peuvent l'être).
create or replace function public.billing_refund_purchase(p_secret text, p_provider_ref text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_p public.purchases;
begin
  perform private.check_server_secret(p_secret);
  select * into v_p from public.purchases where provider_ref = p_provider_ref for update;
  if v_p.id is null or v_p.status = 'refunded' then return jsonb_build_object('done', false); end if;
  if v_p.lot_id is not null then
    perform private.drain_lot(v_p.lot_id, 2147483647, 'remboursement', 'Achat remboursé', null);
  end if;
  update public.purchases set status = 'refunded', refunded_at = now() where id = v_p.id;
  return jsonb_build_object('done', true);
end;
$$;
revoke all on function public.billing_refund_purchase(text, text) from public, authenticated;
grant execute on function public.billing_refund_purchase(text, text) to anon;

-- Événement de paiement : enregistré une seule fois (renvoie false s'il a déjà été reçu).
create or replace function public.billing_record_event(p_secret text, p_id text, p_provider text, p_type text, p_payload jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_new boolean;
begin
  perform private.check_server_secret(p_secret);
  insert into public.webhook_events (id, provider, type, payload) values (p_id, p_provider, p_type, coalesce(p_payload, '{}'::jsonb))
  on conflict (id) do nothing;
  get diagnostics v_new = row_count;
  return v_new;
end;
$$;
revoke all on function public.billing_record_event(text, text, text, text, jsonb) from public, authenticated;
grant execute on function public.billing_record_event(text, text, text, text, jsonb) to anon;

create or replace function public.billing_event_done(p_secret text, p_id text, p_error text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  update public.webhook_events set processed_at = now(), error = p_error where id = p_id;
end;
$$;
revoke all on function public.billing_event_done(text, text, text) from public, authenticated;
grant execute on function public.billing_event_done(text, text, text) to anon;

-- Ajustement exceptionnel par un administrateur, toujours tracé (auteur et motif).
create or replace function public.billing_admin_adjust(p_owner uuid, p_wallet text, p_delta integer, p_note text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := (select auth.uid());
begin
  if not public.is_billing_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_wallet not in ('prospect', 'generation') or p_delta = 0 or abs(p_delta) > 100000 then raise exception 'invalid' using errcode = '22023'; end if;
  if coalesce(length(trim(p_note)), 0) < 3 then raise exception 'note_required' using errcode = '22023'; end if;
  if p_delta > 0 then
    perform private.grant_lot(p_owner, p_wallet, 'adjustment', p_delta, now() + interval '12 months',
      'adjustment:' || gen_random_uuid()::text, 'ajustement', left(p_note, 300), v_actor);
  else
    perform private.consume(p_owner, p_wallet, -p_delta, 'ajustement', gen_random_uuid()::text, v_actor);
  end if;
  return jsonb_build_object('balance', private.credit_balance(p_owner, p_wallet));
end;
$$;
revoke all on function public.billing_admin_adjust(uuid, text, integer, text) from public, anon;
grant execute on function public.billing_admin_adjust(uuid, text, integer, text) to authenticated;
