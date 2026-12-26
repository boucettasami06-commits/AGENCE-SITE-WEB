-- Websolt : jetons (sites) et crédits CRM (prospects importés), solde commun à l'équipe, nombre d'utilisateurs par offre.
-- Réversible : voir 0035_jetons_credits_crm.down.sql. Aucune donnée supprimée ; les noms internes des portefeuilles
-- ne changent pas : « generation » = jetons, « prospect » = crédits CRM.
--
-- * Volumes par mois : Starter 20 jetons / 300 crédits CRM, Pro 60 / 1 000, Business 150 / 3 000. Aucun report.
-- * Utilisateurs : 1, 3 et 7. L'équipe utilise le solde de l'abonné.
-- * 1 crédit CRM par nouveau commerce importé, lié au commerce lui-même (SIRET ou identifiant de source) :
--   le supprimer puis le réimporter ne coûte rien.
-- * Import et débit dans la même transaction : tout réussit, ou rien n'est écrit ni débité.

-- ---------------------------------------------------------------- Offres et packs
update public.billing_plans set prospect_quota = 300, generation_quota = 20, rollover_months = 0, rollover_cap_factor = 0,
  features = features || '{"businessPlan": true, "fromProspect": true, "users": 1}'::jsonb, updated_at = now() where id = 'starter';
update public.billing_plans set prospect_quota = 1000, generation_quota = 60, rollover_months = 0, rollover_cap_factor = 0,
  features = features || '{"quotes": true, "team": true, "users": 3}'::jsonb, updated_at = now() where id = 'pro';
update public.billing_plans set prospect_quota = 3000, generation_quota = 150, rollover_months = 0, rollover_cap_factor = 0,
  features = features || '{"users": 7}'::jsonb, updated_at = now() where id = 'business';
update public.billing_plans set features = features || '{"users": 1}'::jsonb where id = 'decouverte';

update public.billing_packs set active = false, updated_at = now() where id in ('prospects-100', 'prospects-300', 'prospects-700', 'prospects-1500');
update public.billing_packs set name = quantity || ' jetons', updated_at = now() where id in ('generations-5', 'generations-15', 'generations-30');
insert into public.billing_packs (id, name, wallet, quantity, price_cents, validity_months, active, sort) values
  ('generations-75', '75 jetons', 'generation', 75, 7990, 12, true, 8),
  ('crm-250', '250 crédits CRM', 'prospect', 250, 690, 12, true, 11),
  ('crm-1000', '1 000 crédits CRM', 'prospect', 1000, 1990, 12, true, 12),
  ('crm-3000', '3 000 crédits CRM', 'prospect', 3000, 4990, 12, true, 13)
on conflict (id) do update set active = true;

-- ---------------------------------------------------------------- Compte dont l'abonnement et les soldes s'appliquent
-- Son propre abonnement s'il est actif ; sinon celui du créateur de son équipe, si son offre comprend l'équipe ; sinon soi-même.
create or replace function private.billing_owner(p_uid uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.subscriptions s where s.owner_id = p_uid and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now())) then p_uid
    else coalesce((
      select t.owner_id
        from public.team_members m
        join public.teams t on t.id = m.team_id
        join public.subscriptions s on s.owner_id = t.owner_id and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now())
        join public.billing_plans p on p.id = s.plan_id and coalesce((p.features ->> 'team')::boolean, false)
       where m.user_id = p_uid
       limit 1), p_uid)
  end;
$$;
revoke all on function private.billing_owner(uuid) from public, anon, authenticated;

create or replace function public.billing_owner() returns uuid
language sql stable security definer set search_path = '' as $$ select private.billing_owner((select auth.uid())); $$;
revoke all on function public.billing_owner() from public, anon;
grant execute on function public.billing_owner() to authenticated;

drop policy if exists "subscriptions_read" on public.subscriptions;
create policy "subscriptions_read" on public.subscriptions for select to authenticated
  using (owner_id = (select auth.uid()) or owner_id = (select public.billing_owner()) or public.is_billing_admin());
drop policy if exists "lots_read" on public.credit_lots;
create policy "lots_read" on public.credit_lots for select to authenticated
  using (owner_id = (select auth.uid()) or owner_id = (select public.billing_owner()) or public.is_billing_admin());
drop policy if exists "ledger_read" on public.credit_ledger;
create policy "ledger_read" on public.credit_ledger for select to authenticated
  using (owner_id = (select auth.uid()) or owner_id = (select public.billing_owner()) or public.is_billing_admin());

-- ---------------------------------------------------------------- Opérations : une ligne par import ou par site
create table if not exists public.credit_operations (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  actor uuid,
  wallet text not null check (wallet in ('prospect', 'generation')),
  label text not null,
  charged integer not null default 0 check (charged >= 0),
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists credit_operations_owner_idx on public.credit_operations (owner_id, created_at desc);
alter table public.credit_operations enable row level security;
drop policy if exists "operations_read" on public.credit_operations;
create policy "operations_read" on public.credit_operations for select to authenticated
  using (owner_id = (select auth.uid()) or owner_id = (select public.billing_owner()) or public.is_billing_admin());
revoke insert, update, delete on public.credit_operations from anon, authenticated;

-- Débit d'une opération : 1 unité par référence jamais débitée, sur le solde de l'abonné, avec sa ligne d'historique.
create or replace function public.billing_spend(p_wallet text, p_refs text[], p_label text, p_detail jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_owner uuid;
  v_ref text;
  v_new text[] := '{}';
  v_today integer;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_wallet not in ('prospect', 'generation') then raise exception 'invalid_wallet' using errcode = '22023'; end if;
  if p_refs is null or cardinality(p_refs) = 0 or cardinality(p_refs) > 2000 then raise exception 'invalid_refs' using errcode = '22023'; end if;
  if pg_column_size(coalesce(p_detail, '{}'::jsonb)) > 4000 then raise exception 'invalid_detail' using errcode = '22023'; end if;
  v_owner := private.billing_owner(v_uid);
  perform pg_advisory_xact_lock(hashtextextended(v_owner::text || ':' || p_wallet, 0));
  select coalesce(array_agg(r), '{}') into v_new from (
    select distinct r from unnest(p_refs) r
     where not exists (select 1 from public.credit_ledger l where l.owner_id = v_owner and l.reason = p_wallet and l.ref = r and l.delta < 0)) x;
  if private.credit_balance(v_owner, p_wallet) < cardinality(v_new) then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  -- Garde-fou : 1 000 nouveaux prospects par abonnement et par 24 heures (comptes de test exceptés).
  if p_wallet = 'prospect' and not private.is_beta_account(v_owner) then
    select count(distinct ref) into v_today from public.credit_ledger
     where owner_id = v_owner and reason = 'prospect' and delta < 0 and created_at > now() - interval '24 hours';
    if v_today + cardinality(v_new) > 1000 then raise exception 'daily_limit' using errcode = 'P0001'; end if;
  end if;
  foreach v_ref in array v_new loop
    perform private.consume(v_owner, p_wallet, 1, p_wallet, v_ref, v_uid);
  end loop;
  insert into public.credit_operations (owner_id, actor, wallet, label, charged, detail)
  values (v_owner, v_uid, p_wallet, left(coalesce(nullif(btrim(p_label), ''), 'Opération'), 160), cardinality(v_new), coalesce(p_detail, '{}'::jsonb));
  return jsonb_build_object('charged', cardinality(v_new), 'balance', private.credit_balance(v_owner, p_wallet));
end;
$$;
revoke all on function public.billing_spend(text, text[], text, jsonb) from public, anon;
grant execute on function public.billing_spend(text, text[], text, jsonb) to authenticated;

-- Ancienne entrée (versions de Websolt déjà ouvertes dans un navigateur) : même débit, sur le solde de l'abonné.
create or replace function public.billing_consume(p_wallet text, p_reason text, p_refs text[])
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_reason is distinct from p_wallet then raise exception 'invalid_wallet' using errcode = '22023'; end if;
  return public.billing_spend(p_wallet, p_refs, case p_wallet when 'prospect' then 'Import de prospects' else 'Site généré' end, '{}'::jsonb);
end;
$$;

-- Commerces déjà payés parmi ces références : leur import ne coûte rien.
create or replace function public.billing_paid_refs(p_wallet text, p_refs text[]) returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct l.ref), '{}') from public.credit_ledger l
   where l.owner_id = private.billing_owner((select auth.uid())) and l.reason = p_wallet and l.delta < 0 and l.ref = any (p_refs[1:2000]);
$$;
revoke all on function public.billing_paid_refs(text, text[]) from public, anon;
grant execute on function public.billing_paid_refs(text, text[]) to authenticated;

-- Consommation depuis le début de la période (exacte, quel que soit le nombre de lignes).
create or replace function public.billing_usage() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
      'prospect', coalesce(-sum(l.delta) filter (where l.reason = 'prospect'), 0),
      'generation', coalesce(-sum(l.delta) filter (where l.reason = 'generation'), 0))
    from public.credit_ledger l
   where l.owner_id = private.billing_owner((select auth.uid())) and l.delta < 0
     and l.created_at >= coalesce((select s.period_start from public.subscriptions s where s.owner_id = private.billing_owner((select auth.uid()))), '-infinity'::timestamptz);
$$;
revoke all on function public.billing_usage() from public, anon;
grant execute on function public.billing_usage() to authenticated;

-- Import : les fiches (avec les droits de l'utilisateur) et leur débit, ensemble. p_refs vide : aucun débit (offres non lancées).
create or replace function public.import_prospects(p_rows jsonb, p_refs text[], p_label text, p_detail jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_ids jsonb;
  v_spent jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 or jsonb_array_length(p_rows) > 1000 then raise exception 'invalid_rows' using errcode = '22023'; end if;
  with ins as (
    insert into public.prospects (owner_id, team_id, assigned_to, external_id, source, fictitious, name, activity, trade, address, postal_code, city, phone, website,
      lat, lng, priority, contact_name, email, zone, notes, presence, siret, country_code, commune_code, commune_name, commune_status, commune_via, commune_checked_at, status)
    select r.owner_id, r.team_id, r.assigned_to, r.external_id, r.source, r.fictitious, r.name, r.activity, r.trade, r.address, r.postal_code, r.city, r.phone, r.website,
      r.lat, r.lng, coalesce(r.priority, 'moyenne'), r.contact_name, r.email, r.zone, coalesce(r.notes, ''), coalesce(r.presence, '{}'::jsonb), r.siret,
      r.country_code, r.commune_code, r.commune_name, r.commune_status, r.commune_via, r.commune_checked_at, 'nouveau'
      from jsonb_populate_recordset(null::public.prospects, p_rows) r
    returning id, external_id)
  select jsonb_agg(jsonb_build_object('id', id, 'external_id', external_id)) into v_ids from ins;
  if cardinality(coalesce(p_refs, '{}')) > 0 then
    v_spent := public.billing_spend('prospect', p_refs, p_label, p_detail);
  end if;
  return jsonb_build_object('created', v_ids) || v_spent;
end;
$$;
revoke all on function public.import_prospects(jsonb, text[], text, jsonb) from public, anon;
grant execute on function public.import_prospects(jsonb, text[], text, jsonb) to authenticated;

-- ---------------------------------------------------------------- Utilisateurs par offre
create or replace function public.join_team(p_token text, p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_team uuid;
  v_owner uuid;
  v_current uuid;
  v_max integer;
begin
  if v_uid is null then raise exception 'forbidden' using errcode = '42501'; end if;
  select id, owner_id into v_team, v_owner from public.teams where invite_token = p_token for update;
  if v_team is null then raise exception 'invalid_invite' using errcode = '22023'; end if;
  select team_id into v_current from public.team_members where user_id = v_uid;
  if v_current = v_team then return v_team; end if;
  if v_current is not null then raise exception 'already_member' using errcode = '23505'; end if;
  -- Abonné : le nombre d'utilisateurs de son offre (titulaire compris) ; sinon la limite technique d'origine.
  select coalesce((p.features ->> 'users')::integer, 25) into v_max
    from public.subscriptions s join public.billing_plans p on p.id = s.plan_id
   where s.owner_id = v_owner and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now());
  if (select count(*) from public.team_members where team_id = v_team) >= coalesce(v_max, 25) then
    raise exception 'team_full' using errcode = '53400';
  end if;
  insert into public.team_members (user_id, team_id, name) values (v_uid, v_team, left(btrim(p_name), 40));
  update public.prospects set team_id = v_team, assigned_to = v_uid where owner_id = v_uid and team_id is null;
  update public.sites set team_id = v_team where owner_id = v_uid and team_id is null;
  return v_team;
end;
$$;

-- ---------------------------------------------------------------- Verrou des sites en base : l'abonnement de l'équipe compte
create or replace function private.actor_locked() returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_claims jsonb := coalesce((select auth.jwt()), '{}'::jsonb);
begin
  if not private.user_write() then
    return false;
  end if;
  if coalesce((select value from private.settings where key = 'paywall_guard'), 'on') <> 'on' then
    return false;
  end if;
  if coalesce(v_claims->>'is_anonymous', '') = 'true' or coalesce(v_claims->'app_metadata'->>'demo', '') = 'true' then
    return false;
  end if;
  if exists (select 1 from public.billing_admins a where a.user_id = v_uid) then
    return false;
  end if;
  return not exists (
    select 1 from public.subscriptions s
    where s.owner_id = private.billing_owner(v_uid) and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now())
  );
end;
$$;
revoke all on function private.actor_locked() from public, anon, authenticated;

-- ---------------------------------------------------------------- Remise à zéro d'un compte de test : ses opérations aussi
create or replace function private.operations_follow_reset() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('websolt.beta_reset', true) = old.owner_id::text then
    delete from public.credit_operations where owner_id = old.owner_id;
  end if;
  return old;
end;
$$;
revoke all on function private.operations_follow_reset() from public, anon, authenticated;
drop trigger if exists operations_follow_reset on public.subscriptions;
create trigger operations_follow_reset after delete on public.subscriptions
  for each row execute function private.operations_follow_reset();
