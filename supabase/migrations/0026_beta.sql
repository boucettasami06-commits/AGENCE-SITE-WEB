-- Environnement bêta : comptes de test (Starter, Pro, Business) pour essayer Websolt comme un client,
-- sans paiement réel et sans toucher aux comptes des vrais clients.
--
-- Principes :
--  * Les comptes de test sont de vrais comptes Supabase marqués « beta » (app_metadata, non modifiable par l'utilisateur)
--    et inscrits dans beta_accounts. Leur adresse en .example ne peut recevoir aucun e-mail.
--  * Toutes les commandes bêta vérifient en base que l'appelant est administrateur (billing_admins) ou lui-même un
--    compte de test, et que la cible est un compte de test : aucune commande ne peut viser un vrai compte.
--  * Les simulations passent par les mêmes règles que les vrais paiements : le corps des fonctions de facturation est
--    déplacé tel quel dans le schéma privé ; les fonctions publiques (webhook) gardent leur signature et leur secret.
--  * Aucun mot de passe n'est conservé : chaque ouverture d'un compte de test en fixe un nouveau, aléatoire.

-- ---------------------------------------------------------------- Règles de facturation : corps internes (inchangés)
create or replace function private.apply_subscription(
  p_owner uuid, p_plan text, p_status text, p_provider_ref text,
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
revoke all on function private.apply_subscription(uuid, text, text, text, timestamptz, timestamptz, boolean) from public, anon, authenticated;

create or replace function public.billing_apply_subscription(
  p_secret text, p_owner uuid, p_plan text, p_status text, p_provider_ref text,
  p_period_start timestamptz, p_period_end timestamptz, p_cancel boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  return private.apply_subscription(p_owner, p_plan, p_status, p_provider_ref, p_period_start, p_period_end, p_cancel);
end;
$$;

create or replace function private.record_purchase(p_owner uuid, p_pack text, p_provider_ref text, p_amount_cents integer, p_currency text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_pack public.billing_packs;
  v_lot uuid;
begin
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
revoke all on function private.record_purchase(uuid, text, text, integer, text) from public, anon, authenticated;

create or replace function public.billing_record_purchase(p_secret text, p_owner uuid, p_pack text, p_provider_ref text, p_amount_cents integer, p_currency text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  return private.record_purchase(p_owner, p_pack, p_provider_ref, p_amount_cents, p_currency);
end;
$$;

create or replace function private.refund_purchase(p_provider_ref text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_p public.purchases;
begin
  select * into v_p from public.purchases where provider_ref = p_provider_ref for update;
  if v_p.id is null or v_p.status = 'refunded' then return jsonb_build_object('done', false); end if;
  if v_p.lot_id is not null then
    perform private.drain_lot(v_p.lot_id, 2147483647, 'remboursement', 'Achat remboursé', null);
  end if;
  update public.purchases set status = 'refunded', refunded_at = now() where id = v_p.id;
  return jsonb_build_object('done', true);
end;
$$;
revoke all on function private.refund_purchase(text) from public, anon, authenticated;

create or replace function public.billing_refund_purchase(p_secret text, p_provider_ref text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  return private.refund_purchase(p_provider_ref);
end;
$$;

-- ---------------------------------------------------------------- Tables de l'environnement bêta
create table if not exists public.beta_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into public.beta_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.beta_accounts (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  profile text not null unique check (profile in ('starter', 'pro', 'business')),
  created_at timestamptz not null default now()
);

-- Journal de toutes les commandes et simulations (qui, quoi, sur quel compte de test, avec quel résultat).
create table if not exists public.beta_events (
  id bigint generated always as identity primary key,
  owner_id uuid,
  actor uuid,
  kind text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists beta_events_recent_idx on public.beta_events (created_at desc);

-- Checklist de validation : un statut et un commentaire par test.
create table if not exists public.beta_checks (
  id text primary key check (length(id) between 1 and 80),
  status text not null default 'a_verifier' check (status in ('a_verifier', 'reussi', 'echoue')),
  comment text,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

alter table public.beta_settings enable row level security;
alter table public.beta_accounts enable row level security;
alter table public.beta_events enable row level security;
alter table public.beta_checks enable row level security;
-- Lecture directe : seulement la liste des comptes de test (pour les exclure des statistiques) ; le reste passe par
-- les fonctions ci-dessous, qui vérifient elles-mêmes les droits.
drop policy if exists "beta_accounts_read" on public.beta_accounts;
create policy "beta_accounts_read" on public.beta_accounts for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_billing_admin());

-- ---------------------------------------------------------------- Droits
create or replace function private.is_beta_account(p_owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.beta_accounts where owner_id = p_owner);
$$;
revoke all on function private.is_beta_account(uuid) from public, anon, authenticated;

-- Qui appelle : « admin » (billing_admins), « beta » (un compte de test, donc ouvert par un administrateur), ou rien.
create or replace function private.beta_actor() returns text
language sql stable security definer set search_path = '' as $$
  select case
    when (select auth.uid()) is null then null
    when exists (select 1 from public.billing_admins where user_id = (select auth.uid())) then 'admin'
    when exists (select 1 from public.beta_accounts where owner_id = (select auth.uid())) then 'beta'
  end;
$$;
revoke all on function private.beta_actor() from public, anon, authenticated;

-- Contrôle commun : appelant autorisé, cible parmi les comptes de test, mode bêta activé pour toute écriture.
create or replace function private.beta_guard(p_owner uuid, p_write boolean) returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_actor text := private.beta_actor();
begin
  if v_actor is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_owner is not null and not private.is_beta_account(p_owner) then raise exception 'not_beta_account' using errcode = '42501'; end if;
  if p_write and not (select enabled from public.beta_settings) then raise exception 'beta_disabled' using errcode = '42501'; end if;
  return v_actor;
end;
$$;
revoke all on function private.beta_guard(uuid, boolean) from public, anon, authenticated;

create or replace function private.beta_note(p_owner uuid, p_kind text, p_detail jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.beta_events (owner_id, actor, kind, detail) values (p_owner, (select auth.uid()), left(p_kind, 60), coalesce(p_detail, '{}'::jsonb));
$$;
revoke all on function private.beta_note(uuid, text, jsonb) from public, anon, authenticated;

-- L'historique des crédits reste définitif, sauf pour la remise à zéro d'un compte de test (jamais un vrai compte).
create or replace function private.ledger_is_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Suppression du compte (cascade) : exception autorisée.
  if not exists (select 1 from auth.users where id = old.owner_id) then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- Remise à zéro d'un compte de test, par la fonction bêta uniquement.
  if tg_op = 'DELETE' and current_setting('websolt.beta_reset', true) = old.owner_id::text and private.is_beta_account(old.owner_id) then
    return old;
  end if;
  raise exception 'credit_ledger est en lecture seule' using errcode = '42501';
end;
$$;

-- ---------------------------------------------------------------- Comptes de test
-- Crée (une seule fois) le compte de test d'un profil, déjà confirmé, avec un mot de passe aléatoire que personne ne connaît.
create or replace function private.beta_create_account(p_profile text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_email text := p_profile || '@beta.websolt.example';
begin
  select owner_id into v_id from public.beta_accounts where profile = p_profile;
  if v_id is not null then return v_id; end if;
  v_id := gen_random_uuid();
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'beta', true, 'beta_profile', p_profile),
    '{}'::jsonb, now(), now(), '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text, jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  insert into public.beta_accounts (owner_id, profile) values (v_id, p_profile);
  return v_id;
end;
$$;
revoke all on function private.beta_create_account(text) from public, anon, authenticated;

-- Avance le temps d'un compte de test : ses crédits et sa période d'abonnement vieillissent d'autant.
create or replace function private.beta_shift(p_owner uuid, p_by interval) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.credit_lots set granted_at = granted_at - p_by, expires_at = expires_at - p_by where owner_id = p_owner;
  update public.subscriptions set period_start = period_start - p_by, period_end = period_end - p_by where owner_id = p_owner;
  update public.purchases set created_at = created_at - p_by where owner_id = p_owner;
end;
$$;
revoke all on function private.beta_shift(uuid, interval) from public, anon, authenticated;

-- Nouvel abonnement simulé (première souscription, changement d'offre, réactivation) : même règle que le vrai paiement.
create or replace function private.beta_subscribe(p_owner uuid, p_plan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_ref text := 'beta_' || replace(gen_random_uuid()::text, '-', '');
  v_out jsonb;
begin
  if p_plan not in ('starter', 'pro', 'business') then raise exception 'unknown_plan' using errcode = '22023'; end if;
  v_out := private.apply_subscription(p_owner, p_plan, 'active', v_ref, now(), now() + interval '1 month', false);
  update public.subscriptions set provider = 'beta' where owner_id = p_owner;
  return v_out;
end;
$$;
revoke all on function private.beta_subscribe(uuid, text) from public, anon, authenticated;

-- ---------------------------------------------------------------- Commandes (administrateur ou compte de test)
-- Vue d'ensemble : interrupteur, comptes de test, abonnement, soldes, consommation, lots, achats, journal, checklist.
create or replace function public.beta_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_actor text := private.beta_guard(null, false);
begin
  return jsonb_build_object(
    'actor', v_actor,
    'enabled', (select enabled from public.beta_settings),
    'accounts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'owner', a.owner_id,
        'profile', a.profile,
        'subscription', (select jsonb_build_object('plan', s.plan_id, 'status', s.status, 'provider', s.provider, 'period_start', s.period_start, 'period_end', s.period_end, 'cancel', s.cancel_at_period_end, 'model_choice', s.model_choice)
                           from public.subscriptions s where s.owner_id = a.owner_id),
        'balance', jsonb_build_object('prospect', private.credit_balance(a.owner_id, 'prospect'), 'generation', private.credit_balance(a.owner_id, 'generation')),
        'used', (select jsonb_build_object(
                    'prospect', coalesce(sum(-l.delta) filter (where l.wallet = 'prospect' and l.reason = 'prospect'), 0),
                    'generation', coalesce(sum(-l.delta) filter (where l.wallet = 'generation' and l.reason = 'generation'), 0))
                   from public.credit_ledger l
                  where l.owner_id = a.owner_id and l.delta < 0
                    and l.created_at >= coalesce((select s.period_start from public.subscriptions s where s.owner_id = a.owner_id), '-infinity'::timestamptz)),
        'lots', coalesce((select jsonb_agg(jsonb_build_object('wallet', c.wallet, 'origin', c.origin, 'quantity', c.quantity, 'remaining', c.remaining, 'granted_at', c.granted_at, 'expires_at', c.expires_at, 'live', (c.expires_at is null or c.expires_at > now())) order by c.granted_at desc)
                            from public.credit_lots c where c.owner_id = a.owner_id), '[]'::jsonb),
        'purchases', coalesce((select jsonb_agg(jsonb_build_object('ref', p.provider_ref, 'pack', p.pack_id, 'amount', p.amount_cents, 'status', p.status, 'at', p.created_at) order by p.created_at desc)
                                 from public.purchases p where p.owner_id = a.owner_id), '[]'::jsonb),
        'prospects', (select count(*) from public.prospects p where p.owner_id = a.owner_id),
        'sites', (select count(*) from public.sites t where t.owner_id = a.owner_id)
      ) order by case a.profile when 'starter' then 0 when 'pro' then 1 else 2 end)
      from public.beta_accounts a), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('id', e.id, 'at', e.created_at, 'kind', e.kind, 'detail', e.detail,
        'profile', (select a.profile from public.beta_accounts a where a.owner_id = e.owner_id),
        'by', case when exists (select 1 from public.beta_accounts a where a.owner_id = e.actor) then 'compte de test' else 'administrateur' end) order by e.id desc)
      from (select * from public.beta_events order by id desc limit 150) e), '[]'::jsonb),
    'checks', coalesce((select jsonb_object_agg(c.id, jsonb_build_object('status', c.status, 'comment', c.comment, 'at', c.updated_at)) from public.beta_checks c), '{}'::jsonb)
  );
end;
$$;

-- Active ou désactive le mode bêta : réservé à l'administrateur.
create or replace function public.beta_set_enabled(p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if private.beta_guard(null, false) <> 'admin' then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.beta_settings set enabled = coalesce(p_on, false), updated_at = now(), updated_by = (select auth.uid());
  perform private.beta_note(null, 'mode', jsonb_build_object('active', coalesce(p_on, false)));
  return coalesce(p_on, false);
end;
$$;

-- Ouverture d'un compte de test : fixe un mot de passe à usage immédiat (choisi au hasard par le serveur, jamais conservé).
create or replace function public.beta_open(p_profile text, p_password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  perform private.beta_guard(null, true);
  if p_password is null or length(p_password) < 32 or length(p_password) > 200 then raise exception 'weak_password' using errcode = '22023'; end if;
  select owner_id into v_owner from public.beta_accounts where profile = p_profile;
  if v_owner is null then raise exception 'unknown_profile' using errcode = '22023'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = v_owner;
  perform private.beta_note(v_owner, 'ouverture', '{}'::jsonb);
  return jsonb_build_object('owner', v_owner, 'email', (select email from auth.users where id = v_owner));
end;
$$;

-- Abonnement : souscrire ou changer d'offre, renouveler, échec de renouvellement, résilier, annuler la résiliation, expirer.
create or replace function public.beta_subscription(p_owner uuid, p_action text, p_plan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_sub public.subscriptions;
  v_out jsonb := '{}'::jsonb;
  v_left interval;
  v_ref text;
begin
  perform private.beta_guard(p_owner, true);
  select * into v_sub from public.subscriptions where owner_id = p_owner;
  if p_action = 'souscrire' then
    v_out := private.beta_subscribe(p_owner, p_plan);
  elsif v_sub.owner_id is null then
    raise exception 'no_subscription' using errcode = '22023';
  elsif p_action in ('renouveler', 'echec_renouvellement', 'expirer') then
    -- La période en cours se termine maintenant : le compte vieillit du temps qui restait.
    v_left := greatest(coalesce(v_sub.period_end, now()) - now(), interval '0');
    perform private.beta_shift(p_owner, v_left);
    select * into v_sub from public.subscriptions where owner_id = p_owner;
    if p_action = 'expirer' then
      v_out := private.apply_subscription(p_owner, v_sub.plan_id, 'expired', v_sub.provider_ref, v_sub.period_start, v_sub.period_end, v_sub.cancel_at_period_end);
    elsif p_action = 'echec_renouvellement' then
      v_out := private.apply_subscription(p_owner, v_sub.plan_id, 'past_due', v_sub.provider_ref, v_sub.period_start, v_sub.period_end, v_sub.cancel_at_period_end);
    elsif v_sub.cancel_at_period_end then
      -- Résiliation programmée : pas de nouvelle période.
      v_out := private.apply_subscription(p_owner, v_sub.plan_id, 'canceled', v_sub.provider_ref, v_sub.period_start, v_sub.period_end, true);
    else
      v_ref := v_sub.provider_ref;
      -- Deux renouvellements dans la même minute porteraient la même référence de période : on en change.
      if exists (select 1 from public.credit_lots where owner_id = p_owner
                  and ref = 'monthly:' || v_ref || ':' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI') || ':prospect') then
        v_ref := 'beta_' || replace(gen_random_uuid()::text, '-', '');
      end if;
      v_out := private.apply_subscription(p_owner, v_sub.plan_id, 'active', v_ref, now(), now() + interval '1 month', false);
    end if;
    update public.subscriptions set provider = 'beta' where owner_id = p_owner;
  elsif p_action = 'resilier' then
    update public.subscriptions set cancel_at_period_end = true, updated_at = now() where owner_id = p_owner;
  elsif p_action = 'annuler_resiliation' then
    update public.subscriptions set cancel_at_period_end = false, updated_at = now() where owner_id = p_owner;
  else
    raise exception 'unknown_action' using errcode = '22023';
  end if;
  perform private.beta_note(p_owner, 'abonnement', jsonb_build_object('action', p_action, 'offre', coalesce(p_plan, v_sub.plan_id), 'resultat', v_out));
  return v_out;
end;
$$;

-- Paiement simulé d'une offre ou d'un pack : accepté, refusé ou en attente. Seul « accepté » change le compte.
create or replace function public.beta_payment(p_owner uuid, p_kind text, p_id text, p_outcome text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_pack public.billing_packs;
  v_plan public.billing_plans;
  v_ref text := 'beta_' || replace(gen_random_uuid()::text, '-', '');
  v_out jsonb := '{}'::jsonb;
  v_amount integer;
begin
  perform private.beta_guard(p_owner, true);
  if p_outcome not in ('accepte', 'refuse', 'attente') then raise exception 'unknown_outcome' using errcode = '22023'; end if;
  if p_kind = 'offre' then
    select * into v_plan from public.billing_plans where id = p_id and price_cents > 0;
    if v_plan.id is null then raise exception 'unknown_plan' using errcode = '22023'; end if;
    v_amount := v_plan.price_cents;
    if p_outcome = 'accepte' then v_out := private.beta_subscribe(p_owner, p_id); end if;
  elsif p_kind = 'pack' then
    select * into v_pack from public.billing_packs where id = p_id;
    if v_pack.id is null then raise exception 'unknown_pack' using errcode = '22023'; end if;
    v_amount := v_pack.price_cents;
    if p_outcome = 'accepte' then
      v_out := private.record_purchase(p_owner, p_id, v_ref, v_pack.price_cents, v_pack.currency);
      update public.purchases set provider = 'beta' where provider_ref = v_ref;
    end if;
  else
    raise exception 'unknown_kind' using errcode = '22023';
  end if;
  perform private.beta_note(p_owner, 'paiement', jsonb_build_object('type', p_kind, 'produit', p_id, 'issue', p_outcome, 'montant', v_amount, 'reference', v_ref, 'resultat', v_out));
  return jsonb_build_object('issue', p_outcome, 'reference', v_ref) || v_out;
end;
$$;

-- Remboursement simulé d'un achat de pack du compte de test.
create or replace function public.beta_refund(p_owner uuid, p_ref text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_out jsonb;
begin
  perform private.beta_guard(p_owner, true);
  if not exists (select 1 from public.purchases where provider_ref = p_ref and owner_id = p_owner) then raise exception 'unknown_purchase' using errcode = '22023'; end if;
  v_out := private.refund_purchase(p_ref);
  perform private.beta_note(p_owner, 'remboursement', jsonb_build_object('reference', p_ref, 'resultat', v_out));
  return v_out;
end;
$$;

-- Crédits fictifs : ajout (valable 12 mois, comme un ajustement) ou retrait, toujours tracé.
create or replace function public.beta_adjust(p_owner uuid, p_wallet text, p_delta integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_n integer;
begin
  perform private.beta_guard(p_owner, true);
  if p_wallet not in ('prospect', 'generation') or p_delta is null or p_delta = 0 or abs(p_delta) > 100000 then raise exception 'invalid' using errcode = '22023'; end if;
  if p_delta > 0 then
    perform private.grant_lot(p_owner, p_wallet, 'adjustment', p_delta, now() + interval '12 months', 'adjustment:' || gen_random_uuid()::text, 'ajustement', 'Crédits de test (bêta)', v_actor);
  else
    -- Retrait limité au solde : un compte de test ne passe jamais en négatif.
    v_n := least(-p_delta, private.credit_balance(p_owner, p_wallet));
    if v_n > 0 then perform private.consume(p_owner, p_wallet, v_n, 'ajustement', gen_random_uuid()::text, v_actor); end if;
  end if;
  perform private.beta_note(p_owner, 'credits', jsonb_build_object('portefeuille', p_wallet, 'variation', p_delta, 'solde', private.credit_balance(p_owner, p_wallet)));
  return jsonb_build_object('balance', private.credit_balance(p_owner, p_wallet));
end;
$$;

-- Avance le temps du compte de test (1 à 400 jours) : pour voir les crédits vieillir et expirer.
create or replace function public.beta_advance(p_owner uuid, p_days integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(p_owner, true);
  if p_days is null or p_days < 1 or p_days > 400 then raise exception 'invalid_days' using errcode = '22023'; end if;
  perform private.beta_shift(p_owner, make_interval(days => p_days));
  perform private.beta_note(p_owner, 'temps', jsonb_build_object('jours', p_days));
end;
$$;

-- Remise à zéro d'un compte de test : prospects, sites, documents, réglages, abonnement, crédits et historique.
-- p_plan : l'offre à rétablir aussitôt (null : compte sans abonnement, comme après une inscription).
create or replace function public.beta_reset(p_owner uuid, p_plan text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(p_owner, true);
  perform set_config('websolt.beta_reset', p_owner::text, true);
  delete from public.purchases where owner_id = p_owner;
  delete from public.credit_ledger where owner_id = p_owner;
  delete from public.credit_lots where owner_id = p_owner;
  delete from public.subscriptions where owner_id = p_owner;
  delete from public.terms_acceptances where owner_id = p_owner;
  delete from public.delivery_jobs where owner_id = p_owner;
  delete from public.reminders where owner_id = p_owner;
  delete from public.documents where owner_id = p_owner;
  delete from public.sites where owner_id = p_owner;
  delete from public.prospects where owner_id = p_owner;
  delete from public.watches where owner_id = p_owner;
  delete from public.sales_goals where owner_id = p_owner;
  delete from public.issuer_profiles where owner_id = p_owner;
  delete from public.discoveries where owner_id = p_owner;
  delete from public.ai_usage where owner_id = p_owner;
  delete from public.crm_settings c where c.scope_id = p_owner or c.scope_id in (select t.id from public.teams t where t.owner_id = p_owner);
  delete from public.teams where owner_id = p_owner;
  perform set_config('websolt.beta_reset', '', true);
  perform private.beta_note(p_owner, 'remise_a_zero', jsonb_build_object('offre', p_plan));
  if p_plan is not null then perform private.beta_subscribe(p_owner, p_plan); end if;
end;
$$;

-- Événement écrit par l'application (arrivée de prospects simulée, erreur rencontrée…).
create or replace function public.beta_log(p_owner uuid, p_kind text, p_detail jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(p_owner, false);
  if p_kind is null or length(p_kind) = 0 or pg_column_size(coalesce(p_detail, '{}'::jsonb)) > 20000 then raise exception 'invalid' using errcode = '22023'; end if;
  perform private.beta_note(p_owner, p_kind, p_detail);
end;
$$;

-- Checklist : statut et commentaire d'un test.
create or replace function public.beta_check(p_id text, p_status text, p_comment text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(null, false);
  if p_status not in ('a_verifier', 'reussi', 'echoue') then raise exception 'invalid_status' using errcode = '22023'; end if;
  insert into public.beta_checks (id, status, comment, updated_at, updated_by)
  values (p_id, p_status, nullif(left(btrim(coalesce(p_comment, '')), 1000), ''), now(), (select auth.uid()))
  on conflict (id) do update set status = excluded.status, comment = excluded.comment, updated_at = now(), updated_by = excluded.updated_by;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'beta_overview()', 'beta_set_enabled(boolean)', 'beta_open(text, text)', 'beta_subscription(uuid, text, text)',
    'beta_payment(uuid, text, text, text)', 'beta_refund(uuid, text)', 'beta_adjust(uuid, text, integer)', 'beta_advance(uuid, integer)',
    'beta_reset(uuid, text)', 'beta_log(uuid, text, jsonb)', 'beta_check(text, text, text)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------- Les trois comptes de test, abonnés à leur offre
do $$
declare
  v_profile text;
  v_owner uuid;
begin
  foreach v_profile in array array['starter', 'pro', 'business'] loop
    v_owner := private.beta_create_account(v_profile);
    if not exists (select 1 from public.subscriptions where owner_id = v_owner) then
      perform private.beta_subscribe(v_owner, v_profile);
    end if;
  end loop;
end $$;
