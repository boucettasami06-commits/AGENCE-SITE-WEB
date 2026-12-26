drop trigger if exists settings_counter_guard on public.crm_settings;
drop function if exists private.settings_counter_guard();
drop trigger if exists documents_guard on public.documents;
drop function if exists private.documents_guard();
drop trigger if exists sites_paywall on public.sites;
drop function if exists private.sites_paywall();
drop function if exists private.actor_locked();
drop function if exists private.user_write();

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  if exists (select 1 from public.subscriptions s where s.owner_id = uid and s.status in ('active', 'trialing', 'past_due')) then
    raise exception 'subscription_active';
  end if;
  delete from public.crm_settings c where c.scope_id = uid or c.scope_id in (select t.id from public.teams t where t.owner_id = uid);
  delete from auth.users u where u.id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
