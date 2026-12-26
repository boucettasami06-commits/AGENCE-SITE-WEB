-- Annule 0035_jetons_credits_crm.sql : anciens volumes, anciens packs, solde par compte. Les débits déjà enregistrés restent.
drop trigger if exists operations_follow_reset on public.subscriptions;
drop function if exists private.operations_follow_reset();
drop function if exists public.import_prospects(jsonb, text[], text, jsonb);
drop function if exists public.billing_usage();
drop function if exists public.billing_paid_refs(text, text[]);
drop function if exists public.billing_spend(text, text[], text, jsonb);
drop table if exists public.credit_operations;
drop policy if exists "subscriptions_read" on public.subscriptions;
create policy "subscriptions_read" on public.subscriptions for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "lots_read" on public.credit_lots;
create policy "lots_read" on public.credit_lots for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
drop policy if exists "ledger_read" on public.credit_ledger;
create policy "ledger_read" on public.credit_ledger for select to authenticated using (owner_id = (select auth.uid()) or public.is_billing_admin());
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
create or replace function public.join_team(p_token text, p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_team uuid;
  v_current uuid;
begin
  if v_uid is null then raise exception 'forbidden' using errcode = '42501'; end if;
  select id into v_team from public.teams where invite_token = p_token;
  if v_team is null then raise exception 'invalid_invite' using errcode = '22023'; end if;
  select team_id into v_current from public.team_members where user_id = v_uid;
  if v_current = v_team then return v_team; end if;
  if v_current is not null then raise exception 'already_member' using errcode = '23505'; end if;
  if (select count(*) from public.team_members where team_id = v_team) >= 25 then
    raise exception 'team_full' using errcode = '53400';
  end if;
  insert into public.team_members (user_id, team_id, name) values (v_uid, v_team, left(btrim(p_name), 40));
  update public.prospects set team_id = v_team, assigned_to = v_uid where owner_id = v_uid and team_id is null;
  update public.sites set team_id = v_team where owner_id = v_uid and team_id is null;
  return v_team;
end;
$$;
revoke all on function public.join_team(text, text) from public, anon;
grant execute on function public.join_team(text, text) to authenticated;

-- Retirer un membre (administrateur) ou quitter l'équipe (soi-même).
create or replace function public.remove_team_member(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_team uuid;
  v_role text;
begin
  select team_id, role into v_team, v_role from public.team_members where user_id = v_uid;
  if v_team is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_user <> v_uid and v_role <> 'admin' then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_user = v_uid and v_role = 'admin' then raise exception 'admin_cannot_leave' using errcode = '22023'; end if;
  if not exists (select 1 from public.team_members where user_id = p_user and team_id = v_team) then return; end if;
  -- Ses prospects restent à l'équipe, sans personne attribuée.
  update public.prospects set assigned_to = null where team_id = v_team and assigned_to = p_user;
  delete from public.team_members where user_id = p_user and team_id = v_team;
end;
$$;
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
    where s.owner_id = v_uid and s.status in ('active', 'trialing') and (s.period_end is null or s.period_end > now())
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
drop function if exists public.billing_owner();
drop function if exists private.billing_owner(uuid);
delete from public.billing_packs k where k.id in ('generations-75', 'crm-250', 'crm-1000', 'crm-3000') and not exists (select 1 from public.purchases p where p.pack_id = k.id);
update public.billing_packs set active = false where id in ('generations-75', 'crm-250', 'crm-1000', 'crm-3000');
update public.billing_packs set active = true where id in ('prospects-100', 'prospects-300', 'prospects-700', 'prospects-1500');
update public.billing_packs set name = quantity || ' générations de sites' where id in ('generations-5', 'generations-15', 'generations-30');
update public.billing_plans set prospect_quota = 100, generation_quota = 20, rollover_months = 3, rollover_cap_factor = 2, features = (features || '{"businessPlan": false, "fromProspect": false}'::jsonb) - 'users' where id = 'starter';
update public.billing_plans set prospect_quota = 500, generation_quota = 100, rollover_months = 3, rollover_cap_factor = 2, features = (features || '{"quotes": false, "team": false}'::jsonb) - 'users' where id = 'pro';
update public.billing_plans set prospect_quota = 1500, generation_quota = 300, rollover_months = 3, rollover_cap_factor = 2, features = features - 'users' where id = 'business';
update public.billing_plans set features = features - 'users' where id = 'decouverte';
