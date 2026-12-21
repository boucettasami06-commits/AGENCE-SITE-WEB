-- Suppression de compte à la demande de l'utilisateur (RGPD, droit à l'effacement).
-- Toutes les tables de l'espace sont rattachées au compte par « on delete cascade » :
-- supprimer l'utilisateur efface ses prospects, sites, documents, rappels, objectifs, crédits et réglages.
-- Les photos importées sont effacées avant, par l'application (API de stockage).
-- Refusé tant qu'un abonnement est en cours : il doit d'abord être résilié.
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
  -- Réglages de l'espace (sans lien direct avec le compte) : ceux du compte et de l'équipe qu'il possède.
  delete from public.crm_settings c where c.scope_id = uid or c.scope_id in (select t.id from public.teams t where t.owner_id = uid);
  delete from auth.users u where u.id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
