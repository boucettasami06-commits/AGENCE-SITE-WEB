-- Annule 0036_parrainage.sql. Les bonus déjà attribués restent utilisables (ils deviennent des ajustements) ;
-- les parrainages, récompenses, factures d'abonnement et notifications sont supprimés.
drop function if exists public.beta_referral_sweep(uuid);
drop function if exists public.beta_referral(uuid, uuid);
drop function if exists public.referral_admin_settings(jsonb);
drop function if exists public.referral_admin_cancel(uuid, uuid, text);
drop function if exists public.referral_admin_overview();
drop function if exists public.notifications_read(bigint[]);
drop function if exists public.notifications_list(integer);
drop function if exists public.referral_sweep_all(text);
drop function if exists public.referral_overview(text);
drop function if exists public.referral_choose(uuid, text);
drop function if exists public.referral_checkout();
drop function if exists public.referral_claim(text, text);
drop function if exists public.referral_click(text, text);
drop function if exists public.referral_public(text);
drop function if exists public.referral_discount_posted(text, uuid, text, text);
drop function if exists public.referral_discounts_todo(text);
drop function if exists public.billing_refund_invoice(text, text);
drop function if exists public.billing_record_invoice(text, uuid, text, text, integer, integer, text);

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

create or replace function private.beta_shift(p_owner uuid, p_by interval) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.credit_lots set granted_at = granted_at - p_by, expires_at = expires_at - p_by where owner_id = p_owner;
  update public.subscriptions set period_start = period_start - p_by, period_end = period_end - p_by where owner_id = p_owner;
  update public.purchases set created_at = created_at - p_by where owner_id = p_owner;
end;
$$;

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

drop function if exists private.beta_invoice(uuid, text);
drop function if exists private.refund_invoice(text);
drop function if exists private.record_invoice(uuid, text, text, text, integer, integer, uuid);
drop function if exists private.invoice_discount(uuid, text);
drop function if exists private.referral_sweep(uuid);
drop function if exists private.referral_settle(uuid);
drop function if exists private.referral_on_refund(uuid);
drop function if exists private.referral_on_payment(uuid, text);
drop function if exists private.referral_cancel(uuid, text, uuid);
drop function if exists private.referral_cancel_reward(uuid, text, uuid);
drop function if exists private.referral_bonus(uuid, uuid, text, jsonb, text);
drop function if exists private.referral_code(uuid);
drop function if exists private.real_account();
drop function if exists private.euros(integer);
drop function if exists private.active_plan(uuid);
drop function if exists private.notify(uuid, text, text, text, text, text, timestamptz);
drop table if exists public.referral_audit;
drop table if exists public.notifications;
drop table if exists public.referral_rewards;
drop table if exists public.subscription_invoices;
drop table if exists public.referrals;
drop table if exists public.referral_links;
drop table if exists public.referral_settings;
update public.credit_lots set origin = 'adjustment' where origin = 'bonus';
alter table public.credit_lots drop constraint if exists credit_lots_origin_check;
alter table public.credit_lots add constraint credit_lots_origin_check
  check (origin in ('monthly', 'rollover', 'purchase', 'adjustment', 'discovery'));
