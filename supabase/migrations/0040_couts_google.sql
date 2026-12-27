-- Coûts et rentabilité (administration) et maîtrise de Google Places.
--
-- Principes :
-- - rien n'est inventé : une dépense vient d'une API officielle (source « api »), d'une saisie de l'administrateur
--   (source « manuel ») ou des compteurs internes multipliés par un tarif de référence (estimation, toujours signalée) ;
-- - tout est réservé aux administrateurs (is_billing_admin) ; le serveur écrit par des fonctions protégées par la clé
--   des tâches de fond, jamais depuis un navigateur ;
-- - Google Places reste éteint tant qu'un administrateur ne l'a pas activé ici, même si une clé existe.

-- 1. Réglages -------------------------------------------------------------------------------------------------------
create table if not exists public.cost_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.cost_settings enable row level security;
drop policy if exists "cost_settings_admin" on public.cost_settings;
create policy "cost_settings_admin" on public.cost_settings for all to authenticated
  using (public.is_billing_admin()) with check (public.is_billing_admin());

insert into public.cost_settings (key, value) values
  -- Google Places : éteint par défaut ; plafonds mensuels (tous comptes, et par compte) ; durée de la mémoire partagée.
  ('google', '{"enabled": false, "globalMonthlyCap": 1000, "userMonthlyCap": 50, "cacheDays": 30}'),
  -- Taux de conversion dollar → euro : relevé auprès de la Banque centrale européenne, ou saisi à la main.
  ('fx', '{"usdEur": null, "at": null, "source": null}'),
  -- Alertes : seuil du budget (en % du plafond), délai avant échéance d'une facture, budget mensuel global en euros.
  ('alerts', '{"budgetPct": 80, "dueDays": 7, "monthlyBudget": null}'),
  -- Vercel : part des frais communs de l'équipe (abonnement) imputée à Websolt, en %.
  ('vercel', '{"teamShare": 100}')
on conflict (key) do nothing;

-- 2. Tarifs de référence (pour les estimations) ---------------------------------------------------------------------
-- price_micros : prix d'une unité en millionièmes de la devise (35 000 = 0,035 $ l'appel ; pour les tokens, prix du
-- million de tokens). free_monthly : unités offertes chaque mois par le fournisseur. verified : confirmé par l'admin.
create table if not exists public.cost_rates (
  provider text not null,
  sku text not null,
  label text not null,
  unit text not null default 'appel',
  price_micros bigint check (price_micros is null or price_micros >= 0),
  free_monthly integer not null default 0 check (free_monthly >= 0),
  currency text not null default 'USD',
  verified boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (provider, sku)
);
alter table public.cost_rates enable row level security;
drop policy if exists "cost_rates_admin" on public.cost_rates;
create policy "cost_rates_admin" on public.cost_rates for all to authenticated
  using (public.is_billing_admin()) with check (public.is_billing_admin());

-- Valeurs indicatives (non vérifiées) : à confirmer sur la page de tarifs de chaque fournisseur.
insert into public.cost_rates (provider, sku, label, unit, price_micros, free_monthly) values
  ('google_places', 'text_search_enterprise', 'Recherche d''un commerce avec téléphone et site (Text Search Enterprise)', 'appel', 35000, 1000),
  ('google_places', 'place_details_enterprise', 'Fiche d''un lieu connu, téléphone et site (Place Details Enterprise)', 'appel', 20000, 1000),
  ('google_places', 'text_search_atmosphere', 'Recherche avec note, horaires et résumé (Text Search Enterprise + Atmosphere)', 'appel', 40000, 1000),
  ('google_places', 'place_details_atmosphere', 'Fiche complète d''un lieu connu (Place Details Enterprise + Atmosphere)', 'appel', 25000, 1000),
  ('google_places', 'text_search_pro', 'Recherche d''un commerce, photos (Text Search Pro)', 'appel', 32000, 5000),
  ('google_places', 'place_details_pro', 'Photos d''un lieu connu (Place Details Pro)', 'appel', 17000, 5000),
  ('google_places', 'place_photo', 'Image d''une photo Google (Place Photos)', 'appel', 7000, 1000),
  ('anthropic', 'claude-opus-5-5:entree', 'Claude Opus 5.5 : texte envoyé', 'million de tokens', null, 0),
  ('anthropic', 'claude-opus-5-5:sortie', 'Claude Opus 5.5 : texte produit', 'million de tokens', null, 0)
on conflict (provider, sku) do nothing;

-- 3. Compteurs d'usage internes -------------------------------------------------------------------------------------
-- Une ligne par jour, compte, fournisseur, tarif et fonctionnalité. est_micros : coût estimé au tarif du moment.
create table if not exists public.cost_usage (
  day date not null,
  owner_id uuid,
  provider text not null,
  sku text not null,
  feature text not null,
  calls integer not null default 0,
  hits integer not null default 0,
  errors integer not null default 0,
  cached integer not null default 0,
  units_in bigint not null default 0,
  units_out bigint not null default 0,
  est_micros bigint not null default 0
);
create unique index if not exists cost_usage_key on public.cost_usage
  (day, (coalesce(owner_id, '00000000-0000-0000-0000-000000000000'::uuid)), provider, sku, feature);
create index if not exists cost_usage_month_idx on public.cost_usage (provider, day);
alter table public.cost_usage enable row level security;
drop policy if exists "cost_usage_admin" on public.cost_usage;
create policy "cost_usage_admin" on public.cost_usage for select to authenticated using (public.is_billing_admin());

-- 4. Fournisseurs ---------------------------------------------------------------------------------------------------
create table if not exists public.cost_providers (
  id text primary key check (id ~ '^[a-z0-9_]{2,40}$'),
  name text not null,
  -- api : dépenses relevées par l'API officielle ; interne : estimées par les compteurs ; manuel : saisies à la main.
  mode text not null default 'manuel' check (mode in ('api', 'interne', 'manuel')),
  currency text not null default 'EUR' check (currency in ('EUR', 'USD')),
  monthly_cap numeric(12, 2) check (monthly_cap is null or monthly_cap >= 0),
  balance numeric(12, 2),
  balance_at timestamptz,
  low_balance numeric(12, 2) check (low_balance is null or low_balance >= 0),
  note text,
  sort integer not null default 100,
  active boolean not null default true,
  sync_at timestamptz,
  sync_ok_at timestamptz,
  sync_error text
);
alter table public.cost_providers enable row level security;
drop policy if exists "cost_providers_admin" on public.cost_providers;
create policy "cost_providers_admin" on public.cost_providers for all to authenticated
  using (public.is_billing_admin()) with check (public.is_billing_admin());

insert into public.cost_providers (id, name, mode, currency, sort, note) values
  ('anthropic', 'Anthropic (IA)', 'api', 'USD', 10, 'Dépenses relevées par l''API d''administration d''Anthropic quand sa clé est configurée. Le solde prépayé n''est fourni par aucune API : à saisir.'),
  ('vercel', 'Vercel (hébergement)', 'api', 'USD', 20, 'Dépenses relevées par l''API de facturation de Vercel quand un jeton est configuré.'),
  ('google_places', 'Google Places', 'interne', 'USD', 30, 'Estimation d''après les recherches comptées par Websolt. La facture réelle se lit dans Google Cloud : à saisir.'),
  ('supabase', 'Supabase (base de données)', 'manuel', 'USD', 40, 'Aucune API de facturation : abonnement et factures à saisir.'),
  ('whop', 'Whop (paiements)', 'manuel', 'EUR', 50, 'Frais de paiement : à saisir d''après les relevés Whop.'),
  ('domaines', 'Noms de domaine', 'manuel', 'EUR', 60, null),
  ('autres', 'Autres services', 'manuel', 'EUR', 90, null)
on conflict (id) do nothing;

-- 5. Écritures : consommation relevée par API, factures et paiements saisis ----------------------------------------
create table if not exists public.cost_entries (
  id uuid primary key default gen_random_uuid(),
  provider_id text not null references public.cost_providers (id) on delete cascade,
  kind text not null check (kind in ('consommation', 'facture')),
  label text,
  period_start date not null,
  period_end date not null,
  amount numeric(14, 4) not null check (amount >= 0),
  currency text not null check (currency in ('EUR', 'USD')),
  source text not null check (source in ('api', 'manuel')),
  status text not null default 'payee' check (status in ('payee', 'a_payer')),
  due_date date,
  paid_at date,
  reference text,
  external_key text unique,
  created_at timestamptz not null default now(),
  created_by uuid,
  check (period_end >= period_start)
);
create index if not exists cost_entries_period_idx on public.cost_entries (provider_id, period_start);
alter table public.cost_entries enable row level security;
drop policy if exists "cost_entries_admin" on public.cost_entries;
create policy "cost_entries_admin" on public.cost_entries for all to authenticated
  using (public.is_billing_admin()) with check (public.is_billing_admin());

-- 6. Mémoire partagée des recherches Google (une recherche payée n'est pas refaite) --------------------------------
-- La clé est une empreinte des informations publiques du commerce (nom, adresse, commune), jamais un compte.
create table if not exists private.places_lookups (
  key text primary key,
  place_id text,
  status text not null check (status in ('trouve', 'sans_numero', 'introuvable')),
  phone text,
  website text,
  checked_at timestamptz not null default now()
);
create index if not exists places_lookups_checked_idx on private.places_lookups (checked_at);

-- 7. Fonctions réservées au serveur (clé des tâches de fond) -------------------------------------------------------
create or replace function private.cost_usage_bump(
  p_owner uuid, p_provider text, p_sku text, p_feature text,
  p_calls integer, p_hits integer, p_errors integer, p_cached integer, p_in bigint, p_out bigint
) returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_call bigint;
  v_in bigint;
  v_out bigint;
  v_est bigint;
begin
  select r.price_micros into v_call from public.cost_rates r where r.provider = p_provider and r.sku = p_sku;
  select r.price_micros into v_in from public.cost_rates r where r.provider = p_provider and r.sku = p_sku || ':entree';
  select r.price_micros into v_out from public.cost_rates r where r.provider = p_provider and r.sku = p_sku || ':sortie';
  v_est := coalesce(v_call, 0) * greatest(coalesce(p_calls, 0) - coalesce(p_errors, 0), 0)
    + round(coalesce(v_in, 0)::numeric * coalesce(p_in, 0) / 1000000)
    + round(coalesce(v_out, 0)::numeric * coalesce(p_out, 0) / 1000000);
  insert into public.cost_usage as u (day, owner_id, provider, sku, feature, calls, hits, errors, cached, units_in, units_out, est_micros)
  values ((now() at time zone 'utc')::date, p_owner, left(p_provider, 40), left(p_sku, 80), left(p_feature, 40),
    coalesce(p_calls, 0), coalesce(p_hits, 0), coalesce(p_errors, 0), coalesce(p_cached, 0), coalesce(p_in, 0), coalesce(p_out, 0), v_est)
  on conflict (day, (coalesce(owner_id, '00000000-0000-0000-0000-000000000000'::uuid)), provider, sku, feature)
  do update set calls = u.calls + excluded.calls, hits = u.hits + excluded.hits, errors = u.errors + excluded.errors,
    cached = u.cached + excluded.cached, units_in = u.units_in + excluded.units_in, units_out = u.units_out + excluded.units_out,
    est_micros = greatest(u.est_micros + excluded.est_micros, 0);
end;
$$;
revoke all on function private.cost_usage_bump(uuid, text, text, text, integer, integer, integer, integer, bigint, bigint) from public, anon, authenticated;

-- Compte un usage (résultats d'une recherche, tokens d'un appel à l'IA, réponses servies par la mémoire…).
create or replace function public.cost_usage_add(
  p_key text, p_owner uuid, p_provider text, p_sku text, p_feature text,
  p_calls integer default 0, p_hits integer default 0, p_errors integer default 0, p_cached integer default 0,
  p_in bigint default 0, p_out bigint default 0
) returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  if greatest(coalesce(p_calls, 0), coalesce(p_hits, 0), coalesce(p_errors, 0), coalesce(p_cached, 0)) > 10000
     or least(coalesce(p_calls, 0), coalesce(p_hits, 0), coalesce(p_errors, 0), coalesce(p_cached, 0), coalesce(p_in, 0), coalesce(p_out, 0)) < 0 then
    raise exception 'invalid' using errcode = '22023';
  end if;
  perform private.cost_usage_bump(p_owner, p_provider, p_sku, p_feature, p_calls, p_hits, p_errors, p_cached, p_in, p_out);
end;
$$;
revoke all on function public.cost_usage_add(text, uuid, text, text, text, integer, integer, integer, integer, bigint, bigint) from public, authenticated;
grant execute on function public.cost_usage_add(text, uuid, text, text, text, integer, integer, integer, integer, bigint, bigint) to anon;

-- Réglages lus par le serveur (activation de Google, plafonds, durée de la mémoire…).
create or replace function public.cost_server_config(p_key text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  return (select coalesce(jsonb_object_agg(s.key, s.value), '{}'::jsonb) from public.cost_settings s);
end;
$$;
revoke all on function public.cost_server_config(text) from public, authenticated;
grant execute on function public.cost_server_config(text) to anon;

-- Avant tout appel payant à Google : vérifie l'activation et les deux plafonds du mois, puis réserve les appels
-- accordés (ils sont comptés aussitôt, de sorte que deux demandes simultanées ne dépassent jamais un plafond).
create or replace function public.google_gate(p_key text, p_owner uuid, p_sku text, p_feature text, p_n integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_cfg jsonb;
  v_since date := date_trunc('month', now() at time zone 'utc')::date;
  v_global integer;
  v_user integer;
  v_gcap integer;
  v_ucap integer;
  v_ok integer;
begin
  perform private.check_sweep_key(p_key);
  select s.value into v_cfg from public.cost_settings s where s.key = 'google';
  if not coalesce((v_cfg ->> 'enabled')::boolean, false) then
    return jsonb_build_object('allowed', 0, 'reason', 'desactive');
  end if;
  perform pg_advisory_xact_lock(hashtext('websolt.google_gate'));
  v_gcap := greatest(coalesce((v_cfg ->> 'globalMonthlyCap')::integer, 0), 0);
  v_ucap := greatest(coalesce((v_cfg ->> 'userMonthlyCap')::integer, 0), 0);
  select coalesce(sum(u.calls), 0) into v_global from public.cost_usage u where u.provider = 'google_places' and u.day >= v_since;
  select coalesce(sum(u.calls), 0) into v_user from public.cost_usage u where u.provider = 'google_places' and u.day >= v_since and u.owner_id is not distinct from p_owner;
  v_ok := least(greatest(coalesce(p_n, 0), 0), 50, greatest(v_gcap - v_global, 0), greatest(v_ucap - v_user, 0));
  if v_ok > 0 then
    perform private.cost_usage_bump(p_owner, 'google_places', p_sku, p_feature, v_ok, 0, 0, 0, 0, 0);
  end if;
  return jsonb_build_object(
    'allowed', v_ok,
    'reason', case when v_ok > 0 then null when v_gcap - v_global <= 0 then 'plafond_global' when v_ucap - v_user <= 0 then 'plafond_compte' else 'aucun' end,
    'userLeft', greatest(v_ucap - v_user - v_ok, 0),
    'globalLeft', greatest(v_gcap - v_global - v_ok, 0));
end;
$$;
revoke all on function public.google_gate(text, uuid, text, text, integer) from public, authenticated;
grant execute on function public.google_gate(text, uuid, text, text, integer) to anon;

-- Mémoire des recherches Google : lecture (toutes les lignes connues, avec leur date ; le serveur juge de leur fraîcheur).
create or replace function public.places_lookups_get(p_key text, p_keys text[])
returns table (lookup_key text, place_id text, status text, phone text, website text, checked_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  return query
    select l.key, l.place_id, l.status, l.phone, l.website, l.checked_at
    from private.places_lookups l
    where l.key = any (p_keys[1:200]);
end;
$$;
revoke all on function public.places_lookups_get(text, text[]) from public, authenticated;
grant execute on function public.places_lookups_get(text, text[]) to anon;

-- Mémoire des recherches Google : écriture. Avec une durée de mémoire nulle, seul l'identifiant du lieu est gardé.
create or replace function public.places_lookups_put(p_key text, p_rows jsonb) returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_n integer;
  v_days integer;
begin
  perform private.check_sweep_key(p_key);
  select coalesce((s.value ->> 'cacheDays')::integer, 30) into v_days from public.cost_settings s where s.key = 'google';
  insert into private.places_lookups (key, place_id, status, phone, website, checked_at)
  select left(r ->> 'key', 64), nullif(left(r ->> 'placeId', 200), ''), r ->> 'status',
    case when coalesce(v_days, 30) > 0 then nullif(left(r ->> 'phone', 30), '') end,
    case when coalesce(v_days, 30) > 0 then nullif(left(r ->> 'website', 200), '') end, now()
  from (select distinct on (e ->> 'key') e as r from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) e limit 200) t
  where coalesce(r ->> 'key', '') <> '' and r ->> 'status' in ('trouve', 'sans_numero', 'introuvable')
  on conflict (key) do update set place_id = coalesce(excluded.place_id, private.places_lookups.place_id), status = excluded.status,
    phone = excluded.phone, website = excluded.website, checked_at = now();
  get diagnostics v_n = row_count;
  if random() < 0.02 then
    delete from private.places_lookups where checked_at < now() - interval '400 days';
  end if;
  return v_n;
end;
$$;
revoke all on function public.places_lookups_put(text, jsonb) from public, authenticated;
grant execute on function public.places_lookups_put(text, jsonb) to anon;

-- Synchronisation : enregistre la consommation relevée auprès d'un fournisseur (une écriture par jour), ou son échec.
create or replace function public.cost_sync_put(p_key text, p_provider text, p_rows jsonb, p_error text) returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_n integer := 0;
begin
  perform private.check_sweep_key(p_key);
  if not exists (select 1 from public.cost_providers p where p.id = p_provider) then
    raise exception 'unknown provider' using errcode = '22023';
  end if;
  if p_error is not null then
    update public.cost_providers set sync_at = now(), sync_error = left(p_error, 300) where id = p_provider;
    return 0;
  end if;
  insert into public.cost_entries (provider_id, kind, label, period_start, period_end, amount, currency, source, status, external_key)
  select p_provider, 'consommation', nullif(left(r ->> 'label', 120), ''), (r ->> 'day')::date, (r ->> 'day')::date,
    greatest((r ->> 'amount')::numeric, 0), r ->> 'currency', 'api', 'payee', left(p_provider || ':' || (r ->> 'key'), 120)
  from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) r
  where r ->> 'currency' in ('EUR', 'USD') and coalesce(r ->> 'key', '') <> ''
  on conflict (external_key) do update set amount = excluded.amount, label = excluded.label, currency = excluded.currency;
  get diagnostics v_n = row_count;
  update public.cost_providers set sync_at = now(), sync_ok_at = now(), sync_error = null where id = p_provider;
  return v_n;
end;
$$;
revoke all on function public.cost_sync_put(text, text, jsonb, text) from public, authenticated;
grant execute on function public.cost_sync_put(text, text, jsonb, text) to anon;

-- Taux dollar → euro relevé automatiquement : n'écrase jamais un taux saisi à la main.
create or replace function public.cost_fx_put(p_key text, p_rate numeric, p_at date) returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  if p_rate is null or p_rate <= 0.3 or p_rate >= 3 then
    raise exception 'invalid rate' using errcode = '22023';
  end if;
  update public.cost_settings set value = jsonb_build_object('usdEur', round(p_rate, 4), 'at', p_at, 'source', 'bce'), updated_at = now()
  where key = 'fx' and coalesce(value ->> 'source', '') <> 'manuel';
end;
$$;
revoke all on function public.cost_fx_put(text, numeric, date) from public, authenticated;
grant execute on function public.cost_fx_put(text, numeric, date) to anon;

-- Alertes : une notification par administrateur et par alerte (jamais deux fois la même).
create or replace function public.cost_alerts_notify(p_key text, p_rows jsonb) returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_n integer;
begin
  perform private.check_sweep_key(p_key);
  insert into public.notifications (owner_id, kind, title, body, href, key)
  select a.user_id, 'couts', left(r ->> 'title', 120), nullif(left(r ->> 'body', 300), ''), '/app/admin/couts', left('couts:' || (r ->> 'key'), 120)
  from public.billing_admins a
  cross join (select e as r from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) e limit 30) t
  where coalesce(r ->> 'key', '') <> '' and coalesce(r ->> 'title', '') <> ''
  on conflict (owner_id, key) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
revoke all on function public.cost_alerts_notify(text, jsonb) from public, authenticated;
grant execute on function public.cost_alerts_notify(text, jsonb) to anon;

-- 8. Photographie des données pour la page d'administration et la tâche de fond ------------------------------------
-- p_month : « AAAA-MM » (le détail par compte porte sur ce mois). p_emails : adresses des comptes (page admin seule).
create or replace function private.cost_snapshot(p_month text, p_emails boolean) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_from date := to_date(p_month || '-01', 'YYYY-MM-DD');
  v_to date := (to_date(p_month || '-01', 'YYYY-MM-DD') + interval '1 month')::date;
  v_back date := (to_date(p_month || '-01', 'YYYY-MM-DD') - interval '12 months')::date;
begin
  return jsonb_build_object(
    'month', p_month,
    'settings', (select coalesce(jsonb_object_agg(s.key, s.value), '{}'::jsonb) from public.cost_settings s),
    'providers', (select coalesce(jsonb_agg(to_jsonb(p) order by p.sort, p.name), '[]'::jsonb) from public.cost_providers p),
    'rates', (select coalesce(jsonb_agg(to_jsonb(r) order by r.provider, r.sku), '[]'::jsonb) from public.cost_rates r),
    'entries', (select coalesce(jsonb_agg(to_jsonb(e) order by e.period_start desc, e.created_at desc), '[]'::jsonb)
                from public.cost_entries e where e.kind = 'facture' and (e.period_end >= v_back or e.status = 'a_payer')),
    -- Consommation relevée par API, totalisée par mois, fournisseur et devise.
    'consumption', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(e.period_start, 'YYYY-MM') as month, e.provider_id as provider, e.currency, sum(e.amount) as amount, count(*) as days, max(e.period_start) as last_day
        from public.cost_entries e where e.kind = 'consommation' and e.period_start >= v_back and e.period_start < v_to
        group by 1, 2, 3) x),
    -- Compteurs internes, totalisés par mois.
    'usage', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(u.day, 'YYYY-MM') as month, u.provider, u.sku, u.feature, sum(u.calls) as calls, sum(u.hits) as hits, sum(u.errors) as errors,
          sum(u.cached) as cached, sum(u.units_in) as units_in, sum(u.units_out) as units_out, sum(u.est_micros) as est_micros
        from public.cost_usage u where u.day >= v_back and u.day < v_to group by 1, 2, 3, 4) x),
    -- Compteurs internes du mois choisi, par compte.
    'usageByOwner', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select u.owner_id, u.provider, u.sku, u.feature, sum(u.calls) as calls, sum(u.hits) as hits, sum(u.errors) as errors, sum(u.cached) as cached,
          sum(u.units_in) as units_in, sum(u.units_out) as units_out, sum(u.est_micros) as est_micros
        from public.cost_usage u where u.day >= v_from and u.day < v_to group by 1, 2, 3, 4) x),
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'priceCents', p.price_cents) order by p.sort), '[]'::jsonb) from public.billing_plans p),
    'subscriptions', (select coalesce(jsonb_agg(jsonb_build_object('ownerId', s.owner_id, 'planId', s.plan_id, 'status', s.status, 'periodEnd', s.period_end)), '[]'::jsonb) from public.subscriptions s),
    'beta', (select coalesce(jsonb_agg(b.owner_id), '[]'::jsonb) from public.beta_accounts b),
    -- Revenus réellement encaissés, par mois (abonnements et packs), hors comptes de test.
    'revenue', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(i.created_at at time zone 'utc', 'YYYY-MM') as month, 'abonnement' as kind, sum(i.paid_cents) as cents, count(*) as n
        from public.subscription_invoices i
        where i.status = 'paid' and i.created_at >= v_back and i.created_at < v_to and i.owner_id not in (select b.owner_id from public.beta_accounts b)
        group by 1
        union all
        select to_char(p.created_at at time zone 'utc', 'YYYY-MM'), 'pack', sum(p.amount_cents), count(*)
        from public.purchases p
        where p.status = 'paid' and p.created_at >= v_back and p.created_at < v_to and p.owner_id not in (select b.owner_id from public.beta_accounts b)
        group by 1) x),
    'revenueByOwner', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select t.owner_id, sum(t.cents) as cents from (
          select i.owner_id, i.paid_cents as cents from public.subscription_invoices i where i.status = 'paid' and i.created_at >= v_from and i.created_at < v_to
          union all
          select p.owner_id, p.amount_cents from public.purchases p where p.status = 'paid' and p.created_at >= v_from and p.created_at < v_to) t
        group by 1) x),
    -- Activité du mois choisi, par compte : sites créés, prospects enregistrés, jetons et crédits consommés.
    'activity', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select a.owner_id, sum(a.sites) as sites, sum(a.prospects) as prospects, sum(a.generations) as generations, sum(a.credits) as credits from (
          select s.owner_id, count(*) as sites, 0 as prospects, 0 as generations, 0 as credits from public.sites s where s.created_at >= v_from and s.created_at < v_to group by 1
          union all
          select p.owner_id, 0, count(*), 0, 0 from public.prospects p where p.created_at >= v_from and p.created_at < v_to group by 1
          union all
          select l.owner_id, 0, 0, sum(case when l.wallet = 'generation' then -l.delta else 0 end), sum(case when l.wallet = 'prospect' then -l.delta else 0 end)
          from public.credit_ledger l where l.delta < 0 and l.reason in ('prospect', 'generation') and l.created_at >= v_from and l.created_at < v_to group by 1) a
        group by 1) x),
    'sitesByMonth', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(s.created_at at time zone 'utc', 'YYYY-MM') as month, count(*) as n from public.sites s
        where s.created_at >= v_back and s.created_at < v_to and s.owner_id not in (select b.owner_id from public.beta_accounts b) group by 1) x),
    'accounts', (select coalesce(jsonb_agg(jsonb_build_object('ownerId', u.id, 'email', case when p_emails then u.email end, 'createdAt', u.created_at)), '[]'::jsonb)
                 from auth.users u where coalesce(u.is_anonymous, false) = false)
  );
end;
$$;
revoke all on function private.cost_snapshot(text, boolean) from public, anon, authenticated;

create or replace function public.cost_snapshot_admin(p_month text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_billing_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_month !~ '^20[0-9]{2}-(0[1-9]|1[0-2])$' then
    raise exception 'invalid month' using errcode = '22023';
  end if;
  return private.cost_snapshot(p_month, true);
end;
$$;
revoke all on function public.cost_snapshot_admin(text) from public, anon;
grant execute on function public.cost_snapshot_admin(text) to authenticated;

create or replace function public.cost_snapshot_server(p_key text, p_month text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  if p_month !~ '^20[0-9]{2}-(0[1-9]|1[0-2])$' then
    raise exception 'invalid month' using errcode = '22023';
  end if;
  return private.cost_snapshot(p_month, false);
end;
$$;
revoke all on function public.cost_snapshot_server(text, text) from public, authenticated;
grant execute on function public.cost_snapshot_server(text, text) to anon;
