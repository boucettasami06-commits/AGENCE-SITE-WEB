-- La remise à zéro des comptes de test ne doit plus citer la table supprimée.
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

-- Retour arrière de 0037 : retire le calendrier (événements, tâches, indisponibilités) et ses rappels.
-- Les prochaines étapes des prospects et les rappels existants ne sont pas concernés.
delete from public.notifications where kind = 'calendrier';
drop function if exists public.calendar_sweep(text);
drop trigger if exists calendar_event_after on public.calendar_events;
drop trigger if exists calendar_event_guard on public.calendar_events;
drop function if exists private.calendar_event_after();
drop function if exists private.calendar_arm(public.calendar_events);
drop function if exists private.calendar_next_start(public.calendar_events, timestamptz);
drop function if exists private.calendar_event_guard();
drop table if exists public.calendar_events;
