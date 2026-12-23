-- Retour arrière de 0026_beta : supprime l'environnement bêta (comptes de test compris) et rétablit les fonctions de facturation d'origine.
delete from auth.users u where u.id in (select owner_id from public.beta_accounts);

drop function if exists public.beta_overview();
drop function if exists public.beta_set_enabled(boolean);
drop function if exists public.beta_open(text, text);
drop function if exists public.beta_subscription(uuid, text, text);
drop function if exists public.beta_payment(uuid, text, text, text);
drop function if exists public.beta_refund(uuid, text);
drop function if exists public.beta_adjust(uuid, text, integer);
drop function if exists public.beta_advance(uuid, integer);
drop function if exists public.beta_reset(uuid, text);
drop function if exists public.beta_log(uuid, text, jsonb);
drop function if exists public.beta_check(text, text, text);
drop function if exists private.beta_subscribe(uuid, text);
drop function if exists private.beta_shift(uuid, interval);
drop function if exists private.beta_create_account(text);
drop function if exists private.beta_note(uuid, text, jsonb);
drop function if exists private.beta_guard(uuid, boolean);
drop function if exists private.beta_actor();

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

drop function if exists private.apply_subscription(uuid, text, text, text, timestamptz, timestamptz, boolean);
drop function if exists private.record_purchase(uuid, text, text, integer, text);
drop function if exists private.refund_purchase(text);
drop function if exists private.is_beta_account(uuid);

drop table if exists public.beta_checks;
drop table if exists public.beta_events;
drop table if exists public.beta_accounts;
drop table if exists public.beta_settings;
