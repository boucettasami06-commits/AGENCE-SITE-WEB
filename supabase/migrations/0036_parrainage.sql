-- Websolt : programme de parrainage, factures d'abonnement et centre de notifications.
-- Réversible : voir 0036_parrainage.down.sql. Aucune donnée existante n'est modifiée.
--
-- Principes
-- * Un lien personnel par compte. Le parrainage est attribué par la base à la création d'un compte réellement
--   nouveau (jamais un compte existant, de démonstration, ni le compte du parrain). Un seul parrain par compte.
-- * Rien n'est accordé depuis le navigateur : le cadeau de bienvenue tombe à la confirmation d'un paiement
--   (facture enregistrée par le webhook), la récompense du parrain après un délai de validation.
-- * Les bonus sont des lots d'origine « bonus », distincts des soldes mensuels et des packs, avec leur échéance.
--   Ordre de consommation : solde mensuel, puis bonus, puis packs achetés.
-- * Les réductions (Starter) ne sont jamais « affichées » : elles restent « en attente » tant qu'une facture
--   réellement réduite n'a pas été enregistrée ; une réduction ne s'applique qu'à une seule facture.
-- * Chaque récompense porte une clé unique (parrainage, bénéficiaire, type) : un événement reçu deux fois ne crée rien.

-- ---------------------------------------------------------------- Bonus : nouvelle origine de lot
alter table public.credit_lots drop constraint if exists credit_lots_origin_check;
alter table public.credit_lots add constraint credit_lots_origin_check
  check (origin in ('monthly', 'rollover', 'purchase', 'adjustment', 'discovery', 'bonus'));

-- Débit : crédits inclus, puis reportés, puis bonus, puis achetés ; à rang égal, ceux qui expirent le plus tôt.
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
    return 0;
  end if;
  if private.credit_balance(p_owner, p_wallet) < p_n then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  for v_lot in
    select id, remaining from public.credit_lots
     where owner_id = p_owner and wallet = p_wallet and remaining > 0 and (expires_at is null or expires_at > now())
     order by case origin when 'purchase' then 3 when 'bonus' then 2 when 'rollover' then 1 else 0 end, expires_at nulls last, granted_at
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

-- ---------------------------------------------------------------- Tables
create table if not exists public.referral_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default true,
  starter_discount_cents integer not null default 500 check (starter_discount_cents between 0 and 10000),
  pro_discount_cents integer not null default 1000 check (pro_discount_cents between 0 and 10000),
  -- Cadeau de bienvenue de la personne parrainée, selon l'offre souscrite.
  gifts jsonb not null default '{"starter":{"generation":5,"prospect":75},"pro":{"generation":15,"prospect":250},"business":{"generation":30,"prospect":500}}'::jsonb,
  -- Récompense du parrain selon son offre (les offres absentes de cette liste reçoivent une réduction à choisir).
  rewards jsonb not null default '{"pro":{"generation":10,"prospect":150},"business":{"generation":20,"prospect":300}}'::jsonb,
  validation_days integer not null default 14 check (validation_days between 0 and 90),
  bonus_validity_months integer not null default 3 check (bonus_validity_months between 1 and 24),
  discount_validity_months integer not null default 12 check (discount_validity_months between 1 and 36),
  monthly_cap integer not null default 10 check (monthly_cap between 0 and 1000),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into public.referral_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.referral_links (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z0-9]{6,12}$'),
  clicks integer not null default 0,
  ip_mark text,
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references auth.users (id) on delete set null,
  referred_id uuid unique references auth.users (id) on delete set null,
  -- Empreinte de l'adresse de la personne invitée : conservée si le compte est supprimé, pour empêcher de recommencer.
  referred_hash text not null unique,
  referred_label text not null,
  code text not null,
  test boolean not null default false,
  path text check (path in ('abonnement', 'equipe')),
  plan_id text,
  status text not null default 'inscrit' check (status in ('inscrit', 'paiement_attente', 'confirme', 'valide', 'annule')),
  flags text[] not null default '{}',
  ip_mark text,
  note text,
  signed_up_at timestamptz not null default now(),
  checkout_at timestamptz,
  paid_at timestamptz,
  joined_at timestamptz,
  activated_at timestamptz,
  validate_after timestamptz,
  validated_at timestamptz,
  canceled_at timestamptz,
  cancel_reason text
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id, signed_up_at desc);
create index if not exists referrals_due_idx on public.referrals (status, validate_after);

-- Factures d'abonnement : montant avant réduction, réduction, montant réellement prélevé.
create table if not exists public.subscription_invoices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null references public.billing_plans (id),
  provider text not null default 'whop',
  provider_ref text not null unique,
  gross_cents integer not null check (gross_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  paid_cents integer not null check (paid_cents >= 0),
  discount_label text,
  currency text not null default 'EUR',
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  created_at timestamptz not null default now(),
  refunded_at timestamptz
);
create index if not exists subscription_invoices_owner_idx on public.subscription_invoices (owner_id, created_at desc);

create table if not exists public.referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references public.referrals (id) on delete cascade,
  beneficiary_id uuid references auth.users (id) on delete set null,
  role text not null check (role in ('parrain', 'invite')),
  kind text not null check (kind in ('jetons', 'credits_crm', 'reduction')),
  -- Réduction : facture visée (« starter » : prochaine facture Starter ; « pro » : première facture Pro). Vide tant que le choix n'est pas fait.
  option text check (option in ('starter', 'pro')),
  -- Jetons ou crédits CRM : quantité. Réduction : centimes (0 tant que le choix n'est pas fait).
  amount integer not null default 0 check (amount >= 0),
  status text not null check (status in ('a_choisir', 'en_attente', 'creditee', 'appliquee', 'annulee', 'expiree')),
  lot_id uuid references public.credit_lots (id) on delete set null,
  -- Code de réduction posé chez le prestataire de paiement (une seule facture).
  provider_ref text,
  provider_code text,
  invoice_id uuid references public.subscription_invoices (id) on delete set null,
  created_at timestamptz not null default now(),
  settled_at timestamptz,
  expires_at timestamptz,
  canceled_at timestamptz,
  cancel_reason text,
  canceled_by uuid,
  unique (referral_id, role, kind)
);
create index if not exists referral_rewards_beneficiary_idx on public.referral_rewards (beneficiary_id, created_at desc);

-- Centre de notifications (parrainage aujourd'hui ; rappels du calendrier ensuite). « key » évite tout doublon.
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  href text,
  key text not null,
  due_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (owner_id, key)
);
create index if not exists notifications_owner_idx on public.notifications (owner_id, due_at desc);

-- Journal des actions d'administration du programme.
create table if not exists public.referral_audit (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  target text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.referral_settings enable row level security;
alter table public.referral_links enable row level security;
alter table public.referrals enable row level security;
alter table public.subscription_invoices enable row level security;
alter table public.referral_rewards enable row level security;
alter table public.notifications enable row level security;
alter table public.referral_audit enable row level security;

-- Réglages : publics en lecture (le cadeau est annoncé avant l'inscription). Tout le reste passe par les fonctions.
drop policy if exists "referral_settings_read" on public.referral_settings;
create policy "referral_settings_read" on public.referral_settings for select to anon, authenticated using (true);
drop policy if exists "referral_links_read" on public.referral_links;
create policy "referral_links_read" on public.referral_links for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "referrals_read" on public.referrals;
-- Lecture directe réservée à l'administration : la page du parrain passe par referral_overview, qui ne montre
-- ni l'identifiant ni l'adresse de la personne invitée.
create policy "referrals_read" on public.referrals for select to authenticated using (public.is_billing_admin());
drop policy if exists "referral_rewards_read" on public.referral_rewards;
create policy "referral_rewards_read" on public.referral_rewards for select to authenticated using (beneficiary_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "invoices_read" on public.subscription_invoices;
create policy "invoices_read" on public.subscription_invoices for select to authenticated
  using (owner_id = (select auth.uid()) or owner_id = (select public.billing_owner()) or public.is_billing_admin());
drop policy if exists "notifications_read" on public.notifications;
create policy "notifications_read" on public.notifications for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "referral_audit_read" on public.referral_audit;
create policy "referral_audit_read" on public.referral_audit for select to authenticated using (public.is_billing_admin());
revoke insert, update, delete on public.referral_settings, public.referral_links, public.referrals, public.subscription_invoices,
  public.referral_rewards, public.notifications, public.referral_audit from anon, authenticated;

-- ---------------------------------------------------------------- Fonctions internes
create or replace function private.notify(p_owner uuid, p_kind text, p_title text, p_body text, p_href text, p_key text, p_due timestamptz default now())
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_owner is null then return; end if;
  insert into public.notifications (owner_id, kind, title, body, href, key, due_at)
  values (p_owner, left(p_kind, 40), left(p_title, 140), left(p_body, 400), left(p_href, 200), left(p_key, 200), coalesce(p_due, now()))
  on conflict (owner_id, key) do nothing;
end;
$$;
revoke all on function private.notify(uuid, text, text, text, text, text, timestamptz) from public, anon, authenticated;

-- Offre de l'abonnement actif d'un compte (le sien, pas celui de son équipe) ; null sans abonnement actif.
create or replace function private.active_plan(p_owner uuid) returns text
language sql stable security definer set search_path = '' as $$
  select s.plan_id from public.subscriptions s
   where s.owner_id = p_owner and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now());
$$;
revoke all on function private.active_plan(uuid) from public, anon, authenticated;

create or replace function private.euros(p_cents integer) returns text
language sql immutable set search_path = '' as $$
  select case when p_cents % 100 = 0 then (p_cents / 100)::text else replace(to_char(p_cents / 100.0, 'FM999990.00'), '.', ',') end || ' €';
$$;
revoke all on function private.euros(integer) from public, anon, authenticated;

-- Compte réel : ni anonyme, ni espace de démonstration.
create or replace function private.real_account() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null
     and coalesce((select auth.jwt()) ->> 'is_anonymous', '') <> 'true'
     and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'demo', '') <> 'true';
$$;
revoke all on function private.real_account() from public, anon, authenticated;

-- Lien personnel : créé à la première demande.
create or replace function private.referral_code(p_owner uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  select code into v_code from public.referral_links where owner_id = p_owner;
  if v_code is not null then return v_code; end if;
  for i in 1..8 loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    begin
      insert into public.referral_links (owner_id, code) values (p_owner, v_code);
      return v_code;
    exception when unique_violation then
      select code into v_code from public.referral_links where owner_id = p_owner;
      if v_code is not null then return v_code; end if;
    end;
  end loop;
  raise exception 'code_unavailable' using errcode = '53400';
end;
$$;
revoke all on function private.referral_code(uuid) from public, anon, authenticated;

-- Attribue un bonus (jetons et crédits CRM) et écrit les deux récompenses. Idempotent par parrainage et par rôle.
create or replace function private.referral_bonus(p_referral uuid, p_owner uuid, p_role text, p_amounts jsonb, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_cfg public.referral_settings;
  v_tokens integer := greatest(coalesce((p_amounts ->> 'generation')::integer, 0), 0);
  v_credits integer := greatest(coalesce((p_amounts ->> 'prospect')::integer, 0), 0);
  v_until timestamptz;
  v_lot uuid;
begin
  select * into v_cfg from public.referral_settings;
  v_until := now() + make_interval(months => v_cfg.bonus_validity_months);
  if v_tokens > 0 and not exists (select 1 from public.referral_rewards where referral_id = p_referral and role = p_role and kind = 'jetons') then
    v_lot := private.grant_lot(p_owner, 'generation', 'bonus', v_tokens, v_until, 'parrainage:' || p_referral::text || ':' || p_role || ':jetons', 'parrainage', p_note, null);
    insert into public.referral_rewards (referral_id, beneficiary_id, role, kind, amount, status, lot_id, settled_at, expires_at)
    values (p_referral, p_owner, p_role, 'jetons', v_tokens, 'creditee', v_lot, now(), v_until);
  end if;
  if v_credits > 0 and not exists (select 1 from public.referral_rewards where referral_id = p_referral and role = p_role and kind = 'credits_crm') then
    v_lot := private.grant_lot(p_owner, 'prospect', 'bonus', v_credits, v_until, 'parrainage:' || p_referral::text || ':' || p_role || ':credits', 'parrainage', p_note, null);
    insert into public.referral_rewards (referral_id, beneficiary_id, role, kind, amount, status, lot_id, settled_at, expires_at)
    values (p_referral, p_owner, p_role, 'credits_crm', v_credits, 'creditee', v_lot, now(), v_until);
  end if;
end;
$$;
revoke all on function private.referral_bonus(uuid, uuid, text, jsonb, text) from public, anon, authenticated;

-- Annule une récompense : le bonus restant est retiré, une réduction non appliquée est abandonnée. Une réduction déjà
-- appliquée à une facture ne peut plus être reprise.
create or replace function private.referral_cancel_reward(p_reward uuid, p_reason text, p_actor uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_r public.referral_rewards;
begin
  select * into v_r from public.referral_rewards where id = p_reward for update;
  if v_r.id is null or v_r.status in ('annulee', 'expiree', 'appliquee') then return false; end if;
  if v_r.lot_id is not null then
    perform private.drain_lot(v_r.lot_id, 2147483647, 'parrainage_annule', left(p_reason, 300), p_actor);
  end if;
  update public.referral_rewards set status = 'annulee', canceled_at = now(), cancel_reason = left(p_reason, 300), canceled_by = p_actor where id = p_reward;
  return true;
end;
$$;
revoke all on function private.referral_cancel_reward(uuid, text, uuid) from public, anon, authenticated;

-- Annule un parrainage et tout ce qui n'est pas définitivement acquis.
create or replace function private.referral_cancel(p_referral uuid, p_reason text, p_actor uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_r record;
begin
  for v_r in select id from public.referral_rewards where referral_id = p_referral loop
    perform private.referral_cancel_reward(v_r.id, p_reason, p_actor);
  end loop;
  update public.referrals set status = 'annule', canceled_at = now(), cancel_reason = left(p_reason, 300) where id = p_referral and status <> 'annule';
end;
$$;
revoke all on function private.referral_cancel(uuid, text, uuid) from public, anon, authenticated;

-- Paiement confirmé de la personne parrainée : le parrainage est confirmé, le cadeau de bienvenue est crédité,
-- le délai de validation de la récompense du parrain commence.
create or replace function private.referral_on_payment(p_owner uuid, p_plan text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_cfg public.referral_settings;
  v_ref public.referrals;
  v_gift jsonb;
begin
  select * into v_cfg from public.referral_settings;
  if not v_cfg.enabled then return; end if;
  select * into v_ref from public.referrals where referred_id = p_owner and status in ('inscrit', 'paiement_attente') and coalesce(path, 'abonnement') = 'abonnement' for update;
  if v_ref.id is null then return; end if;
  update public.referrals set status = 'confirme', path = 'abonnement', plan_id = p_plan, paid_at = now(),
    validate_after = now() + make_interval(days => v_cfg.validation_days) where id = v_ref.id;
  v_gift := coalesce(v_cfg.gifts -> p_plan, '{}'::jsonb);
  perform private.referral_bonus(v_ref.id, p_owner, 'invite', v_gift, 'Cadeau de bienvenue (parrainage)');
  perform private.notify(p_owner, 'parrainage', 'Cadeau de bienvenue crédité',
    coalesce((v_gift ->> 'generation'), '0') || ' jetons et ' || coalesce((v_gift ->> 'prospect'), '0') || ' crédits CRM bonus ont été ajoutés à votre solde.',
    '/app/credits', 'parrainage:' || v_ref.id::text || ':cadeau');
  perform private.notify(v_ref.referrer_id, 'parrainage', 'Paiement confirmé pour ' || v_ref.referred_label,
    'Votre récompense sera validée après ' || v_cfg.validation_days || ' jours sans remboursement.',
    '/app/parrainage', 'parrainage:' || v_ref.id::text || ':paiement');
end;
$$;
revoke all on function private.referral_on_payment(uuid, text) from public, anon, authenticated;

-- Remboursement (ou litige) sur le paiement de la personne parrainée.
create or replace function private.referral_on_refund(p_owner uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_ref public.referrals;
  v_r record;
begin
  select * into v_ref from public.referrals where referred_id = p_owner and status in ('confirme', 'valide') and path = 'abonnement' for update;
  if v_ref.id is null then return; end if;
  update public.referrals set flags = array(select distinct unnest(flags || '{remboursement}'::text[])) where id = v_ref.id;
  if v_ref.status = 'confirme' then
    perform private.referral_cancel(v_ref.id, 'Paiement remboursé', null);
  else
    -- Déjà validé : le cadeau restant est retiré ; la récompense du parrain est annulée si elle n'est pas encore acquise.
    for v_r in select id from public.referral_rewards where referral_id = v_ref.id and (role = 'invite' or status in ('a_choisir', 'en_attente')) loop
      perform private.referral_cancel_reward(v_r.id, 'Paiement remboursé', null);
    end loop;
  end if;
  perform private.notify(v_ref.referrer_id, 'parrainage', 'Parrainage annulé : paiement remboursé',
    'Le paiement de ' || v_ref.referred_label || ' a été remboursé.', '/app/parrainage', 'parrainage:' || v_ref.id::text || ':remboursement');
end;
$$;
revoke all on function private.referral_on_refund(uuid) from public, anon, authenticated;

-- Valide un parrainage confirmé : récompense du parrain selon son offre du moment.
create or replace function private.referral_settle(p_referral uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_cfg public.referral_settings;
  v_ref public.referrals;
  v_plan text;
  v_month integer;
begin
  select * into v_cfg from public.referral_settings;
  select * into v_ref from public.referrals where id = p_referral and status = 'confirme' for update;
  if v_ref.id is null then return; end if;
  if v_ref.referrer_id is null then
    update public.referrals set status = 'valide', validated_at = now(), note = 'Compte du parrain supprimé : aucune récompense.' where id = p_referral;
    return;
  end if;
  v_plan := private.active_plan(v_ref.referrer_id);
  if v_plan is null then
    -- Sans abonnement actif, le parrain ne peut rien recevoir : la récompense attend, puis expire.
    if v_ref.validate_after < now() - make_interval(months => v_cfg.discount_validity_months) then
      update public.referrals set status = 'valide', validated_at = now(), note = 'Récompense expirée : aucun abonnement actif pendant la période de validité.' where id = p_referral;
    else
      update public.referrals set note = 'Récompense en attente : un abonnement actif est nécessaire pour la recevoir.' where id = p_referral and note is distinct from 'Récompense en attente : un abonnement actif est nécessaire pour la recevoir.';
    end if;
    return;
  end if;
  select count(*) into v_month from public.referrals
   where referrer_id = v_ref.referrer_id and status = 'valide' and validated_at >= date_trunc('month', now())
     and exists (select 1 from public.referral_rewards w where w.referral_id = referrals.id and w.role = 'parrain');
  if v_month >= v_cfg.monthly_cap then
    update public.referrals set status = 'valide', validated_at = now(), note = 'Plafond mensuel de parrainages récompensés atteint : aucune récompense.' where id = p_referral;
    return;
  end if;
  if v_cfg.rewards ? v_plan then
    perform private.referral_bonus(p_referral, v_ref.referrer_id, 'parrain', v_cfg.rewards -> v_plan, 'Récompense de parrainage');
    perform private.notify(v_ref.referrer_id, 'parrainage', 'Récompense de parrainage créditée',
      coalesce(v_cfg.rewards -> v_plan ->> 'generation', '0') || ' jetons et ' || coalesce(v_cfg.rewards -> v_plan ->> 'prospect', '0') || ' crédits CRM bonus ont été ajoutés à votre solde.',
      '/app/parrainage', 'parrainage:' || p_referral::text || ':recompense');
  else
    insert into public.referral_rewards (referral_id, beneficiary_id, role, kind, amount, status, expires_at)
    values (p_referral, v_ref.referrer_id, 'parrain', 'reduction', 0, 'a_choisir', now() + make_interval(months => v_cfg.discount_validity_months))
    on conflict (referral_id, role, kind) do nothing;
    perform private.notify(v_ref.referrer_id, 'parrainage', 'Récompense de parrainage disponible',
      'Choisissez : ' || private.euros(v_cfg.pro_discount_cents) || ' de réduction en passant à Pro, ou ' || private.euros(v_cfg.starter_discount_cents) || ' sur votre prochaine facture Starter.',
      '/app/parrainage', 'parrainage:' || p_referral::text || ':recompense');
  end if;
  update public.referrals set status = 'valide', validated_at = now(), note = null where id = p_referral;
end;
$$;
revoke all on function private.referral_settle(uuid) from public, anon, authenticated;

-- Passage régulier : activation des membres d'équipe, validation des parrainages arrivés à échéance, récompenses
-- à convertir ou expirées. p_user : seulement ce qui concerne ce compte (null : tout).
create or replace function private.referral_sweep(p_user uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_cfg public.referral_settings;
  v_r record;
  v_plan text;
  v_done integer := 0;
  v_seats integer;
begin
  select * into v_cfg from public.referral_settings;
  if not v_cfg.enabled then return 0; end if;

  -- 1. Membre d'équipe : première action réelle (un prospect ou un site créé après son arrivée).
  for v_r in
    select r.id, r.referrer_id, r.referred_id, r.joined_at, r.referred_label from public.referrals r
     where r.status = 'inscrit' and r.path = 'equipe' and r.joined_at is not null and r.activated_at is null
       and (p_user is null or r.referrer_id = p_user or r.referred_id = p_user)
     for update skip locked
  loop
    if exists (select 1 from public.prospects p where p.owner_id = v_r.referred_id and p.created_at >= v_r.joined_at)
       or exists (select 1 from public.sites s where s.owner_id = v_r.referred_id and s.created_at >= v_r.joined_at) then
      update public.referrals set status = 'confirme', activated_at = now(),
        validate_after = greatest(v_r.joined_at + make_interval(days => v_cfg.validation_days), now()) where id = v_r.id;
      perform private.notify(v_r.referrer_id, 'parrainage', v_r.referred_label || ' est actif dans votre équipe',
        'Votre récompense sera validée après ' || v_cfg.validation_days || ' jours de présence dans l''équipe.', '/app/parrainage', 'parrainage:' || v_r.id::text || ':actif');
    end if;
  end loop;

  -- 2. Parrainages confirmés arrivés à échéance.
  for v_r in
    select r.id, r.path, r.referrer_id, r.referred_id from public.referrals r
     where r.status = 'confirme' and r.validate_after <= now()
       and (p_user is null or r.referrer_id = p_user or r.referred_id = p_user)
     for update skip locked
  loop
    if v_r.path = 'equipe' then
      if v_r.referrer_id is null or not exists (
        select 1 from public.team_members m join public.teams t on t.id = m.team_id
         where m.user_id = v_r.referred_id and t.owner_id = v_r.referrer_id) then
        perform private.referral_cancel(v_r.id, 'Le nouveau membre a quitté l''équipe avant la validation.', null);
        continue;
      end if;
      -- Une récompense au plus par place de l'offre (titulaire exclu).
      select coalesce((p.features ->> 'users')::integer, 1) - 1 into v_seats
        from public.subscriptions s join public.billing_plans p on p.id = s.plan_id where s.owner_id = v_r.referrer_id;
      if (select count(*) from public.referrals x where x.referrer_id = v_r.referrer_id and x.path = 'equipe' and x.status = 'valide'
            and exists (select 1 from public.referral_rewards w where w.referral_id = x.id and w.role = 'parrain' and w.status <> 'annulee')) >= coalesce(v_seats, 0) then
        update public.referrals set status = 'valide', validated_at = now(), note = 'Toutes les places de l''offre ont déjà donné lieu à une récompense.' where id = v_r.id;
        continue;
      end if;
    end if;
    perform private.referral_settle(v_r.id);
    v_done := v_done + 1;
  end loop;

  -- 3. Réductions : expiration, puis conversion quand le parrain n'est plus en Starter.
  update public.referral_rewards set status = 'expiree', canceled_at = now(), cancel_reason = 'Durée de validité dépassée'
   where kind = 'reduction' and status in ('a_choisir', 'en_attente') and provider_ref is null and expires_at <= now()
     and (p_user is null or beneficiary_id = p_user);
  for v_r in
    select w.id, w.referral_id, w.beneficiary_id, w.status, w.option from public.referral_rewards w
     where w.kind = 'reduction' and w.provider_ref is null and w.beneficiary_id is not null
       and (w.status = 'a_choisir' or (w.status = 'en_attente' and w.option = 'starter'))
       and (p_user is null or w.beneficiary_id = p_user)
     for update skip locked
  loop
    v_plan := private.active_plan(v_r.beneficiary_id);
    if v_plan is not null and v_cfg.rewards ? v_plan then
      -- Le parrain est passé à une offre récompensée en bonus : la réduction en attente devient un bonus.
      delete from public.referral_rewards where id = v_r.id;
      perform private.referral_bonus(v_r.referral_id, v_r.beneficiary_id, 'parrain', v_cfg.rewards -> v_plan, 'Récompense de parrainage');
      perform private.notify(v_r.beneficiary_id, 'parrainage', 'Récompense de parrainage créditée',
        'Votre réduction en attente a été remplacée par des jetons et des crédits CRM bonus, votre offre ayant changé.', '/app/parrainage', 'parrainage:' || v_r.referral_id::text || ':conversion');
    end if;
  end loop;
  return v_done;
end;
$$;
revoke all on function private.referral_sweep(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- Factures d'abonnement
-- Réduction de parrainage applicable à la prochaine facture de cette offre (une seule par facture, la plus ancienne).
create or replace function private.invoice_discount(p_owner uuid, p_plan text) returns uuid
language sql security definer set search_path = '' as $$
  select w.id from public.referral_rewards w
   where w.beneficiary_id = p_owner and w.kind = 'reduction' and w.status = 'en_attente' and w.option = p_plan
     and (w.expires_at is null or w.expires_at > now())
   order by w.created_at limit 1 for update;
$$;
revoke all on function private.invoice_discount(uuid, text) from public, anon, authenticated;

-- Enregistre une facture payée (une seule fois par référence). p_reward : la réduction que cette facture consomme.
create or replace function private.record_invoice(p_owner uuid, p_plan text, p_provider text, p_ref text, p_gross integer, p_paid integer, p_reward uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_discount integer := greatest(p_gross - p_paid, 0);
begin
  insert into public.subscription_invoices (owner_id, plan_id, provider, provider_ref, gross_cents, discount_cents, paid_cents, discount_label)
  values (p_owner, p_plan, p_provider, p_ref, p_gross, v_discount, p_paid, case when p_reward is not null then 'Réduction de parrainage' end)
  on conflict (provider_ref) do nothing
  returning id into v_id;
  if v_id is null then return null; end if;
  if p_reward is not null then
    update public.referral_rewards set status = 'appliquee', settled_at = now(), invoice_id = v_id, amount = v_discount
     where id = p_reward and status = 'en_attente';
    perform private.notify(p_owner, 'parrainage', 'Réduction de parrainage appliquée',
      private.euros(v_discount) || ' ont été déduits de votre facture : ' || private.euros(p_paid) || ' prélevés au lieu de ' || private.euros(p_gross) || '.',
      '/app/parrainage', 'facture:' || v_id::text || ':reduction');
  end if;
  if p_paid > 0 then perform private.referral_on_payment(p_owner, p_plan); end if;
  return v_id;
end;
$$;
revoke all on function private.record_invoice(uuid, text, text, text, integer, integer, uuid) from public, anon, authenticated;

create or replace function private.refund_invoice(p_ref text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_i public.subscription_invoices;
begin
  select * into v_i from public.subscription_invoices where provider_ref = p_ref for update;
  if v_i.id is null or v_i.status = 'refunded' then return jsonb_build_object('done', false); end if;
  update public.subscription_invoices set status = 'refunded', refunded_at = now() where id = v_i.id;
  perform private.referral_on_refund(v_i.owner_id);
  return jsonb_build_object('done', true);
end;
$$;
revoke all on function private.refund_invoice(text) from public, anon, authenticated;

-- Webhook (secret du serveur) : paiement d'abonnement confirmé. p_promo : code de réduction que le prestataire dit avoir
-- appliqué à ce paiement ; la réduction de parrainage n'est marquée « appliquée » que si elle porte ce même code.
create or replace function public.billing_record_invoice(p_secret text, p_owner uuid, p_plan text, p_provider_ref text, p_gross_cents integer, p_paid_cents integer, p_promo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_reward uuid;
  v_id uuid;
begin
  perform private.check_server_secret(p_secret);
  if p_promo is not null and p_paid_cents < p_gross_cents then
    select id into v_reward from public.referral_rewards
     where beneficiary_id = p_owner and kind = 'reduction' and status = 'en_attente' and provider_ref = p_promo for update;
  end if;
  v_id := private.record_invoice(p_owner, p_plan, 'whop', p_provider_ref, greatest(p_gross_cents, p_paid_cents), p_paid_cents, v_reward);
  return jsonb_build_object('duplicate', v_id is null, 'discount', v_reward is not null);
end;
$$;
revoke all on function public.billing_record_invoice(text, uuid, text, text, integer, integer, text) from public, authenticated;
grant execute on function public.billing_record_invoice(text, uuid, text, text, integer, integer, text) to anon;

create or replace function public.billing_refund_invoice(p_secret text, p_provider_ref text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  return private.refund_invoice(p_provider_ref);
end;
$$;
revoke all on function public.billing_refund_invoice(text, text) from public, authenticated;
grant execute on function public.billing_refund_invoice(text, text) to anon;

-- Réductions choisies à poser chez le prestataire de paiement (serveur uniquement) : liste, puis enregistrement du code posé.
create or replace function public.referral_discounts_todo(p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object('reward', w.id, 'owner', w.beneficiary_id, 'option', w.option, 'amount', w.amount,
             'plan', s.plan_id, 'membership', s.provider_ref))
      from public.referral_rewards w
      join public.subscriptions s on s.owner_id = w.beneficiary_id and s.provider = 'whop' and s.status in ('active', 'trialing')
     where w.kind = 'reduction' and w.status = 'en_attente' and w.provider_ref is null and w.amount > 0
       and (w.expires_at is null or w.expires_at > now())
       -- Une seule réduction à la fois par abonnement : les suivantes attendent leur tour.
       and not exists (select 1 from public.referral_rewards x where x.beneficiary_id = w.beneficiary_id and x.kind = 'reduction' and x.status = 'en_attente' and x.provider_ref is not null)
       and not exists (select 1 from public.referral_rewards y where y.beneficiary_id = w.beneficiary_id and y.kind = 'reduction' and y.status = 'en_attente' and y.provider_ref is null and y.created_at < w.created_at)
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.referral_discounts_todo(text) from public, authenticated;
grant execute on function public.referral_discounts_todo(text) to anon;

create or replace function public.referral_discount_posted(p_secret text, p_reward uuid, p_promo text, p_code text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_server_secret(p_secret);
  update public.referral_rewards set provider_ref = left(p_promo, 80), provider_code = left(p_code, 80)
   where id = p_reward and status = 'en_attente' and provider_ref is null;
end;
$$;
revoke all on function public.referral_discount_posted(text, uuid, text, text) from public, authenticated;
grant execute on function public.referral_discount_posted(text, uuid, text, text) to anon;

-- ---------------------------------------------------------------- Fonctions appelées par l'application
-- Annonce publique d'un lien : valide ou non, et le cadeau promis (aucune information sur le parrain).
create or replace function public.referral_public(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'valid', exists (select 1 from public.referral_links l where l.code = upper(btrim(coalesce(p_code, '')))),
    'enabled', s.enabled, 'gifts', s.gifts, 'bonus_validity_months', s.bonus_validity_months)
    from public.referral_settings s;
$$;
revoke all on function public.referral_public(text) from public;
grant execute on function public.referral_public(text) to anon, authenticated;

-- Ouverture d'un lien (serveur uniquement) : compteur, et une notification par jour au plus.
create or replace function public.referral_click(p_secret text, p_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  perform private.check_server_secret(p_secret);
  if not (select enabled from public.referral_settings) then return false; end if;
  update public.referral_links set clicks = clicks + 1 where code = upper(btrim(coalesce(p_code, ''))) returning owner_id into v_owner;
  if v_owner is null then return false; end if;
  perform private.notify(v_owner, 'parrainage', 'Votre lien de parrainage a été ouvert', 'Quelqu''un a ouvert votre lien aujourd''hui.', '/app/parrainage',
    'parrainage:clic:' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD'));
  return true;
end;
$$;
revoke all on function public.referral_click(text, text) from public, authenticated;
grant execute on function public.referral_click(text, text) to anon;

-- Attribution à la création du compte. La base décide seule : compte réel, réellement nouveau, jamais parrainé,
-- jamais abonné, différent du parrain. Renvoie { ok } ou { ok: false, reason }.
create or replace function public.referral_claim(p_code text, p_ip text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_user record;
  v_link public.referral_links;
  v_hash text;
  v_label text;
  v_flags text[] := '{}';
  v_ip text := case when p_ip ~ '^ip:[0-9a-f]{32}$' then p_ip end;
  v_id uuid;
begin
  if not private.real_account() then return jsonb_build_object('ok', false, 'reason', 'compte'); end if;
  if not (select enabled from public.referral_settings) then return jsonb_build_object('ok', false, 'reason', 'ferme'); end if;
  if private.is_beta_account(v_uid) then return jsonb_build_object('ok', false, 'reason', 'test'); end if;
  select id, email, created_at into v_user from auth.users where id = v_uid;
  if v_user.email is null or v_user.created_at < now() - interval '2 days' then return jsonb_build_object('ok', false, 'reason', 'ancien'); end if;
  select * into v_link from public.referral_links where code = upper(btrim(coalesce(p_code, '')));
  if v_link.owner_id is null then return jsonb_build_object('ok', false, 'reason', 'code'); end if;
  if v_link.owner_id = v_uid then return jsonb_build_object('ok', false, 'reason', 'soi'); end if;
  if exists (select 1 from public.subscriptions where owner_id = v_uid) or exists (select 1 from public.purchases where owner_id = v_uid) then
    return jsonb_build_object('ok', false, 'reason', 'ancien');
  end if;
  v_hash := encode(extensions.digest(lower(v_user.email), 'sha256'), 'hex');
  if exists (select 1 from public.referrals where referred_id = v_uid or referred_hash = v_hash) then return jsonb_build_object('ok', false, 'reason', 'deja'); end if;
  v_label := left(split_part(v_user.email, '@', 1), 2) || '•••@' || split_part(v_user.email, '@', 2);
  if v_ip is not null and v_ip = v_link.ip_mark then v_flags := array_append(v_flags, 'meme_connexion'); end if;
  if (select count(*) from public.referrals where referrer_id = v_link.owner_id and signed_up_at > now() - interval '1 hour') >= 3 then v_flags := array_append(v_flags, 'serie'); end if;
  insert into public.referrals (referrer_id, referred_id, referred_hash, referred_label, code, flags, ip_mark)
  values (v_link.owner_id, v_uid, v_hash, v_label, v_link.code, v_flags, v_ip)
  on conflict do nothing returning id into v_id;
  if v_id is null then return jsonb_build_object('ok', false, 'reason', 'deja'); end if;
  perform private.notify(v_link.owner_id, 'parrainage', 'Nouvelle inscription grâce à votre lien',
    v_label || ' a créé son compte. Votre récompense sera déclenchée à son premier paiement confirmé.', '/app/parrainage', 'parrainage:' || v_id::text || ':inscription');
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.referral_claim(text, text) from public, anon;
grant execute on function public.referral_claim(text, text) to authenticated;

-- La personne parrainée part vers le paiement.
create or replace function public.referral_checkout()
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.referrals set status = 'paiement_attente', checkout_at = now()
   where referred_id = (select auth.uid()) and status = 'inscrit' and coalesce(path, 'abonnement') = 'abonnement';
end;
$$;
revoke all on function public.referral_checkout() from public, anon;
grant execute on function public.referral_checkout() to authenticated;

-- Choix de la récompense d'un parrain Starter : « pro » (passer à Pro) ou « starter » (prochaine facture Starter).
-- Modifiable tant que la réduction n'a pas été posée chez le prestataire de paiement.
create or replace function public.referral_choose(p_reward uuid, p_option text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_cfg public.referral_settings;
  v_w public.referral_rewards;
  v_plan text;
  v_amount integer;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_option not in ('starter', 'pro') then raise exception 'invalid_option' using errcode = '22023'; end if;
  select * into v_cfg from public.referral_settings;
  select * into v_w from public.referral_rewards where id = p_reward and beneficiary_id = v_uid and kind = 'reduction' for update;
  if v_w.id is null or v_w.status not in ('a_choisir', 'en_attente') or v_w.provider_ref is not null then raise exception 'not_available' using errcode = '22023'; end if;
  if v_w.expires_at is not null and v_w.expires_at <= now() then raise exception 'expired' using errcode = '22023'; end if;
  v_plan := private.active_plan(v_uid);
  if v_plan is null or v_cfg.rewards ? v_plan then raise exception 'not_starter' using errcode = '22023'; end if;
  v_amount := case p_option when 'pro' then v_cfg.pro_discount_cents else v_cfg.starter_discount_cents end;
  update public.referral_rewards set option = p_option, amount = v_amount, status = 'en_attente' where id = p_reward;
  return jsonb_build_object('option', p_option, 'amount', v_amount);
end;
$$;
revoke all on function public.referral_choose(uuid, text) from public, anon;
grant execute on function public.referral_choose(uuid, text) to authenticated;

-- Tout ce que la page « Parrainage » affiche pour le compte connecté.
create or replace function public.referral_overview(p_ip text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_cfg public.referral_settings;
  v_code text;
  v_plan text;
begin
  if not private.real_account() then return jsonb_build_object('eligible', false); end if;
  select * into v_cfg from public.referral_settings;
  v_code := private.referral_code(v_uid);
  if p_ip ~ '^ip:[0-9a-f]{32}$' then update public.referral_links set ip_mark = p_ip where owner_id = v_uid and ip_mark is distinct from p_ip; end if;
  perform private.referral_sweep(v_uid);
  v_plan := private.active_plan(v_uid);
  return jsonb_build_object(
    'eligible', true,
    'enabled', v_cfg.enabled,
    'code', v_code,
    'clicks', (select clicks from public.referral_links where owner_id = v_uid),
    'plan', v_plan,
    'reward_kind', case when v_plan is null then 'aucune' when v_cfg.rewards ? v_plan then 'bonus' else 'reduction' end,
    'settings', jsonb_build_object('starter_discount_cents', v_cfg.starter_discount_cents, 'pro_discount_cents', v_cfg.pro_discount_cents, 'gifts', v_cfg.gifts,
      'rewards', v_cfg.rewards, 'validation_days', v_cfg.validation_days, 'bonus_validity_months', v_cfg.bonus_validity_months,
      'discount_validity_months', v_cfg.discount_validity_months, 'monthly_cap', v_cfg.monthly_cap),
    'referrals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'label', r.referred_label, 'test', r.test, 'signed_up_at', r.signed_up_at, 'plan', r.plan_id, 'path', r.path, 'status', r.status,
        'joined_at', r.joined_at, 'validate_after', r.validate_after, 'validated_at', r.validated_at, 'cancel_reason', r.cancel_reason, 'note', r.note,
        'subscription', (select s.status from public.subscriptions s where s.owner_id = r.referred_id),
        'gift', coalesce((select jsonb_agg(jsonb_build_object('kind', w.kind, 'amount', w.amount, 'status', w.status) order by w.kind desc) from public.referral_rewards w where w.referral_id = r.id and w.role = 'invite'), '[]'::jsonb),
        'reward', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'kind', w.kind, 'option', w.option, 'amount', w.amount, 'status', w.status, 'expires_at', w.expires_at,
                     'settled_at', w.settled_at, 'posted', w.provider_ref is not null,
                     'code', case when w.option = 'pro' and w.status = 'en_attente' then w.provider_code end, 'cancel_reason', w.cancel_reason) order by w.kind desc)
                   from public.referral_rewards w where w.referral_id = r.id and w.role = 'parrain'), '[]'::jsonb)
      ) order by r.signed_up_at desc)
      from public.referrals r where r.referrer_id = v_uid), '[]'::jsonb),
    'totals', (
      select jsonb_build_object(
        'discount_applied_cents', coalesce(sum(w.amount) filter (where w.kind = 'reduction' and w.status = 'appliquee'), 0),
        'discount_pending_cents', coalesce(sum(w.amount) filter (where w.kind = 'reduction' and w.status = 'en_attente'), 0),
        'to_choose', count(*) filter (where w.kind = 'reduction' and w.status = 'a_choisir'),
        'tokens', coalesce(sum(w.amount) filter (where w.kind = 'jetons' and w.status = 'creditee'), 0),
        'credits', coalesce(sum(w.amount) filter (where w.kind = 'credits_crm' and w.status = 'creditee'), 0))
        from public.referral_rewards w where w.beneficiary_id = v_uid and w.role = 'parrain'),
    'validated', (select count(*) from public.referrals r where r.referrer_id = v_uid and r.status = 'valide'),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object('at', coalesce(w.settled_at, w.canceled_at, w.created_at), 'role', w.role, 'kind', w.kind, 'option', w.option, 'amount', w.amount,
               'status', w.status, 'label', r.referred_label, 'expires_at', w.expires_at,
               'invoice', (select jsonb_build_object('gross', i.gross_cents, 'paid', i.paid_cents, 'at', i.created_at) from public.subscription_invoices i where i.id = w.invoice_id))
             order by coalesce(w.settled_at, w.canceled_at, w.created_at) desc)
        from public.referral_rewards w join public.referrals r on r.id = w.referral_id where w.beneficiary_id = v_uid), '[]'::jsonb),
    -- Ce compte a lui-même été invité : son cadeau et où il en est.
    'invited', (
      select jsonb_build_object('status', r.status, 'path', r.path, 'plan', r.plan_id,
               'gift', coalesce((select jsonb_agg(jsonb_build_object('kind', w.kind, 'amount', w.amount, 'status', w.status, 'expires_at', w.expires_at) order by w.kind desc)
                                   from public.referral_rewards w where w.referral_id = r.id and w.role = 'invite'), '[]'::jsonb))
        from public.referrals r where r.referred_id = v_uid),
    'team', (
      select jsonb_build_object('seats', coalesce((p.features ->> 'users')::integer, 1), 'enabled', coalesce((p.features ->> 'team')::boolean, false))
        from public.subscriptions s join public.billing_plans p on p.id = s.plan_id where s.owner_id = v_uid and v_plan is not null)
  );
end;
$$;
revoke all on function public.referral_overview(text) from public, anon;
grant execute on function public.referral_overview(text) to authenticated;

-- Tâche planifiée : validation des parrainages arrivés à échéance (même clé que les autres tâches de fond).
create or replace function public.referral_sweep_all(p_key text)
returns integer language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_sweep_key(p_key);
  return private.referral_sweep(null);
end;
$$;
revoke all on function public.referral_sweep_all(text) from public, authenticated;
grant execute on function public.referral_sweep_all(text) to anon;

-- ---------------------------------------------------------------- Notifications
create or replace function public.notifications_list(p_limit integer default 30)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'unread', (select count(*) from public.notifications n where n.owner_id = (select auth.uid()) and n.read_at is null and n.due_at <= now()),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 'title', x.title, 'body', x.body, 'href', x.href, 'at', x.due_at, 'read', x.read_at is not null) order by x.due_at desc)
        from (select * from public.notifications n where n.owner_id = (select auth.uid()) and n.due_at <= now() order by n.due_at desc limit least(greatest(coalesce(p_limit, 30), 1), 100)) x), '[]'::jsonb));
$$;
revoke all on function public.notifications_list(integer) from public, anon;
grant execute on function public.notifications_list(integer) to authenticated;

-- Marque comme lues : p_ids vide ou null = toutes.
create or replace function public.notifications_read(p_ids bigint[] default null)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_n integer;
begin
  update public.notifications set read_at = now()
   where owner_id = (select auth.uid()) and read_at is null and due_at <= now() and (p_ids is null or cardinality(p_ids) = 0 or id = any (p_ids));
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
revoke all on function public.notifications_read(bigint[]) from public, anon;
grant execute on function public.notifications_read(bigint[]) to authenticated;

-- ---------------------------------------------------------------- Équipe : arrivée d'une personne parrainée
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
  v_ref record;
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
  -- Personne invitée par le lien de parrainage du responsable : son arrivée dans l'équipe est notée (aucun cadeau :
  -- elle ne souscrit pas d'abonnement). La récompense du parrain attend sa première action et le délai de présence.
  update public.referrals set path = 'equipe', joined_at = now()
   where referred_id = v_uid and referrer_id = v_owner and status in ('inscrit', 'paiement_attente') and path is null
   returning id, referred_label into v_ref;
  if v_ref.id is not null then
    update public.referrals set status = 'inscrit' where id = v_ref.id;
    perform private.notify(v_owner, 'parrainage', v_ref.referred_label || ' a rejoint votre équipe',
      'Votre récompense sera validée après sa première action et le délai de présence.', '/app/parrainage', 'parrainage:' || v_ref.id::text || ':equipe');
  end if;
  return v_team;
end;
$$;

-- ---------------------------------------------------------------- Administration
create or replace function public.referral_admin_overview()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_billing_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  perform private.referral_sweep(null);
  return jsonb_build_object(
    'settings', (select to_jsonb(s) - 'id' - 'updated_by' from public.referral_settings s),
    'totals', (
      select jsonb_build_object(
        'referrals', (select count(*) from public.referrals where not test),
        'validated', (select count(*) from public.referrals where not test and status = 'valide'),
        'canceled', (select count(*) from public.referrals where not test and status = 'annule'),
        'flagged', (select count(*) from public.referrals where not test and cardinality(flags) > 0),
        'discount_applied_cents', coalesce(sum(w.amount) filter (where w.kind = 'reduction' and w.status = 'appliquee'), 0),
        'discount_pending_cents', coalesce(sum(w.amount) filter (where w.kind = 'reduction' and w.status = 'en_attente'), 0),
        'tokens', coalesce(sum(w.amount) filter (where w.kind = 'jetons' and w.status = 'creditee'), 0),
        'credits', coalesce(sum(w.amount) filter (where w.kind = 'credits_crm' and w.status = 'creditee'), 0))
        from public.referral_rewards w join public.referrals r on r.id = w.referral_id where not r.test),
    'referrals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id, 'test', x.test, 'referrer', (select u.email from auth.users u where u.id = x.referrer_id), 'label', x.referred_label, 'code', x.code,
        'signed_up_at', x.signed_up_at, 'plan', x.plan_id, 'path', x.path, 'status', x.status, 'flags', x.flags, 'note', x.note, 'cancel_reason', x.cancel_reason,
        'validate_after', x.validate_after,
        'rewards', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'role', w.role, 'kind', w.kind, 'option', w.option, 'amount', w.amount, 'status', w.status,
                      'posted', w.provider_ref is not null, 'cancel_reason', w.cancel_reason) order by w.role, w.kind desc)
                    from public.referral_rewards w where w.referral_id = x.id), '[]'::jsonb)
      ) order by x.signed_up_at desc)
      from (select * from public.referrals order by signed_up_at desc limit 300) x), '[]'::jsonb),
    'audit', coalesce((
      select jsonb_agg(jsonb_build_object('at', a.created_at, 'action', a.action, 'target', a.target, 'detail', a.detail,
               'by', (select u.email from auth.users u where u.id = a.actor)) order by a.id desc)
        from (select * from public.referral_audit order by id desc limit 100) a), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.referral_admin_overview() from public, anon;
grant execute on function public.referral_admin_overview() to authenticated;

-- Annulation d'une récompense (p_reward) ou d'un parrainage entier (p_referral), avec motif obligatoire et trace.
create or replace function public.referral_admin_cancel(p_referral uuid, p_reward uuid, p_reason text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_done boolean := true;
begin
  if not public.is_billing_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(length(btrim(p_reason)), 0) < 3 then raise exception 'note_required' using errcode = '22023'; end if;
  if p_reward is not null then
    v_done := private.referral_cancel_reward(p_reward, p_reason, v_actor);
    insert into public.referral_audit (actor, action, target, detail) values (v_actor, 'annulation_recompense', p_reward::text, jsonb_build_object('motif', left(p_reason, 300), 'effet', v_done));
  elsif p_referral is not null then
    perform private.referral_cancel(p_referral, p_reason, v_actor);
    insert into public.referral_audit (actor, action, target, detail) values (v_actor, 'annulation_parrainage', p_referral::text, jsonb_build_object('motif', left(p_reason, 300)));
  else
    raise exception 'invalid' using errcode = '22023';
  end if;
  return v_done;
end;
$$;
revoke all on function public.referral_admin_cancel(uuid, uuid, text) from public, anon;
grant execute on function public.referral_admin_cancel(uuid, uuid, text) to authenticated;

-- Réglages du programme (montants, quantités, délais, plafond, marche/arrêt), sans intervention dans le code.
create or replace function public.referral_admin_settings(p jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_old jsonb;
  v_plan text;
  v_grid jsonb;
begin
  if not public.is_billing_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  foreach v_grid in array array[coalesce(p -> 'gifts', '{}'::jsonb), coalesce(p -> 'rewards', '{}'::jsonb)] loop
    if jsonb_typeof(v_grid) <> 'object' then raise exception 'invalid' using errcode = '22023'; end if;
    for v_plan in select jsonb_object_keys(v_grid) loop
      if not exists (select 1 from public.billing_plans where id = v_plan and price_cents > 0)
         or coalesce((v_grid -> v_plan ->> 'generation')::integer, -1) not between 0 and 10000
         or coalesce((v_grid -> v_plan ->> 'prospect')::integer, -1) not between 0 and 100000 then
        raise exception 'invalid' using errcode = '22023';
      end if;
    end loop;
  end loop;
  select to_jsonb(s) - 'id' - 'updated_at' - 'updated_by' into v_old from public.referral_settings s;
  update public.referral_settings set
    enabled = coalesce((p ->> 'enabled')::boolean, enabled),
    starter_discount_cents = coalesce((p ->> 'starter_discount_cents')::integer, starter_discount_cents),
    pro_discount_cents = coalesce((p ->> 'pro_discount_cents')::integer, pro_discount_cents),
    gifts = coalesce(p -> 'gifts', gifts),
    rewards = coalesce(p -> 'rewards', rewards),
    validation_days = coalesce((p ->> 'validation_days')::integer, validation_days),
    bonus_validity_months = coalesce((p ->> 'bonus_validity_months')::integer, bonus_validity_months),
    discount_validity_months = coalesce((p ->> 'discount_validity_months')::integer, discount_validity_months),
    monthly_cap = coalesce((p ->> 'monthly_cap')::integer, monthly_cap),
    updated_at = now(), updated_by = v_actor;
  insert into public.referral_audit (actor, action, target, detail)
  values (v_actor, 'reglages', null, jsonb_build_object('avant', v_old, 'apres', (select to_jsonb(s) - 'id' - 'updated_at' - 'updated_by' from public.referral_settings s)));
end;
$$;
revoke all on function public.referral_admin_settings(jsonb) from public, anon;
grant execute on function public.referral_admin_settings(jsonb) to authenticated;

-- ---------------------------------------------------------------- Environnement bêta : mêmes règles, paiements simulés
-- Facture simulée d'un compte de test : la réduction de parrainage en attente pour cette offre y est déduite,
-- une seule par facture, exactement comme le fera le prestataire de paiement.
create or replace function private.beta_invoice(p_owner uuid, p_plan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_gross integer;
  v_reward uuid;
  v_amount integer := 0;
  v_ref text := 'beta_fac_' || replace(gen_random_uuid()::text, '-', '');
begin
  select price_cents into v_gross from public.billing_plans where id = p_plan;
  v_reward := private.invoice_discount(p_owner, p_plan);
  if v_reward is not null then
    select least(amount, v_gross) into v_amount from public.referral_rewards where id = v_reward;
  end if;
  perform private.record_invoice(p_owner, p_plan, 'beta', v_ref, v_gross, v_gross - v_amount, v_reward);
  return jsonb_build_object('facture', v_ref, 'montant', v_gross, 'reduction', v_amount, 'preleve', v_gross - v_amount);
end;
$$;
revoke all on function private.beta_invoice(uuid, text) from public, anon, authenticated;

create or replace function private.beta_subscribe(p_owner uuid, p_plan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_ref text := 'beta_' || replace(gen_random_uuid()::text, '-', '');
  v_out jsonb;
begin
  if p_plan not in ('starter', 'pro', 'business') then raise exception 'unknown_plan' using errcode = '22023'; end if;
  v_out := private.apply_subscription(p_owner, p_plan, 'active', v_ref, now(), now() + interval '1 month', false);
  update public.subscriptions set provider = 'beta' where owner_id = p_owner;
  return v_out || private.beta_invoice(p_owner, p_plan);
end;
$$;
revoke all on function private.beta_subscribe(uuid, text) from public, anon, authenticated;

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
      -- Paiement refusé : aucune facture, donc une réduction en attente reste en attente.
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
      v_out := v_out || private.beta_invoice(p_owner, v_sub.plan_id);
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

-- Paiement simulé : un paiement d'offre refusé ou en attente laisse le parrainage « en attente de paiement ».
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
    if p_outcome = 'accepte' then
      v_out := private.beta_subscribe(p_owner, p_id);
    else
      update public.referrals set status = 'paiement_attente', checkout_at = now()
       where referred_id = p_owner and status = 'inscrit' and coalesce(path, 'abonnement') = 'abonnement';
    end if;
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

-- Remboursement simulé : un achat de pack, ou une facture d'abonnement du compte de test.
create or replace function public.beta_refund(p_owner uuid, p_ref text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_out jsonb;
begin
  perform private.beta_guard(p_owner, true);
  if exists (select 1 from public.purchases where provider_ref = p_ref and owner_id = p_owner) then
    v_out := private.refund_purchase(p_ref);
  elsif exists (select 1 from public.subscription_invoices where provider_ref = p_ref and owner_id = p_owner) then
    v_out := private.refund_invoice(p_ref);
  else
    raise exception 'unknown_purchase' using errcode = '22023';
  end if;
  perform private.beta_note(p_owner, 'remboursement', jsonb_build_object('reference', p_ref, 'resultat', v_out));
  return v_out;
end;
$$;

-- Le temps d'un compte de test avance : ses parrainages de test, ses factures et ses récompenses vieillissent aussi.
create or replace function private.beta_shift(p_owner uuid, p_by interval) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.credit_lots set granted_at = granted_at - p_by, expires_at = expires_at - p_by where owner_id = p_owner;
  update public.subscriptions set period_start = period_start - p_by, period_end = period_end - p_by where owner_id = p_owner;
  update public.purchases set created_at = created_at - p_by where owner_id = p_owner;
  update public.subscription_invoices set created_at = created_at - p_by where owner_id = p_owner;
  update public.referrals set signed_up_at = signed_up_at - p_by, checkout_at = checkout_at - p_by, paid_at = paid_at - p_by, joined_at = joined_at - p_by,
    activated_at = activated_at - p_by, validate_after = validate_after - p_by, validated_at = validated_at - p_by
   where test and (referred_id = p_owner or referrer_id = p_owner);
  update public.referral_rewards set created_at = created_at - p_by, settled_at = settled_at - p_by, expires_at = expires_at - p_by
   where beneficiary_id = p_owner and referral_id in (select id from public.referrals where test);
end;
$$;
revoke all on function private.beta_shift(uuid, interval) from public, anon, authenticated;

-- Parrainage de test entre deux comptes de test (ce sont des comptes existants : ils ne peuvent pas passer par le lien).
-- Tout le reste suit les règles réelles : paiement simulé, cadeau, délai, récompense, réduction sur facture simulée.
create or replace function public.beta_referral(p_referrer uuid, p_referred uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_code text;
begin
  perform private.beta_guard(p_referrer, true);
  perform private.beta_guard(p_referred, true);
  if p_referrer = p_referred then raise exception 'invalid' using errcode = '22023'; end if;
  delete from public.referrals where test and referred_id = p_referred;
  v_code := private.referral_code(p_referrer);
  insert into public.referrals (referrer_id, referred_id, referred_hash, referred_label, code, test)
  values (p_referrer, p_referred, 'test:' || p_referred::text, 'Compte de test ' || (select profile from public.beta_accounts where owner_id = p_referred), v_code, true)
  returning id into v_id;
  perform private.notify(p_referrer, 'parrainage', 'Nouvelle inscription grâce à votre lien',
    'Parrainage de test créé. La récompense sera déclenchée au premier paiement confirmé.', '/app/parrainage', 'parrainage:' || v_id::text || ':inscription');
  perform private.beta_note(p_referrer, 'parrainage', jsonb_build_object('invite', p_referred, 'parrainage', v_id));
  return v_id;
end;
$$;
revoke all on function public.beta_referral(uuid, uuid) from public, anon;
grant execute on function public.beta_referral(uuid, uuid) to authenticated;

-- Valide tout de suite les parrainages de test d'un compte de test arrivés à échéance (sans attendre la tâche planifiée).
create or replace function public.beta_referral_sweep(p_owner uuid) returns integer
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(p_owner, true);
  return private.referral_sweep(p_owner);
end;
$$;
revoke all on function public.beta_referral_sweep(uuid) from public, anon;
grant execute on function public.beta_referral_sweep(uuid) to authenticated;

-- Remise à zéro d'un compte de test : ses parrainages de test, ses factures et ses notifications aussi.
create or replace function public.beta_reset(p_owner uuid, p_plan text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.beta_guard(p_owner, true);
  perform set_config('websolt.beta_reset', p_owner::text, true);
  delete from public.referrals where test and (referred_id = p_owner or referrer_id = p_owner);
  delete from public.subscription_invoices where owner_id = p_owner;
  delete from public.notifications where owner_id = p_owner;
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
