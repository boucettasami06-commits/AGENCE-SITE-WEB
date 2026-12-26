-- Garde-fous portés par la base : ce que l'application refuse déjà reste refusé même pour quelqu'un qui écrirait
-- directement dans la base avec sa propre session.
--   1. Mur de paiement : un site généré sans abonnement reste masqué et non publiable tant qu'aucun abonnement n'est actif.
--   2. Devis et factures : un document envoyé ne se modifie plus, son numéro ne change jamais, une facture envoyée ne se supprime pas.
--   3. Compteur mensuel des recherches de numéros : il ne peut pas être remis à zéro.
-- Les traitements du serveur (sans utilisateur connecté) et la suppression de compte ne sont pas concernés.

-- Suppression de compte : marque la transaction comme traitement de confiance, pour que les garde-fous laissent tout effacer.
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
  perform set_config('websolt.trusted', 'on', true);
  -- Réglages de l'espace (sans lien direct avec le compte) : ceux du compte et de l'équipe qu'il possède.
  delete from public.crm_settings c where c.scope_id = uid or c.scope_id in (select t.id from public.teams t where t.owner_id = uid);
  delete from auth.users u where u.id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Écriture faite par une personne connectée (et non par un traitement du serveur ou une suppression de compte).
create or replace function private.user_write() returns boolean
language sql stable set search_path = ''
as $$
  select (select auth.uid()) is not null
    and coalesce(current_setting('websolt.trusted', true), '') <> 'on'
    -- remise à zéro d'un compte de test par l'administrateur (beta_reset)
    and coalesce(current_setting('websolt.beta_reset', true), '') = ''
$$;
revoke all on function private.user_write() from public, anon, authenticated;

-- 1. Mur de paiement.
-- Même règle que l'application : compte inscrit, ni administrateur ni abonné actif. Les espaces de démonstration suivent
-- le réglage de l'application et ne sont pas concernés. Interrupteur de secours : private.settings, clé « paywall_guard »
-- (toute valeur autre que « on » désactive ce garde-fou ; à utiliser si ONBOARDING_LOCK=0 est posé côté application).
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

create or replace function private.sites_paywall() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.actor_locked() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    -- Sans abonnement, un nouveau site naît masqué et non publié, quoi que dise la requête.
    new.content := coalesce(new.content, '{}'::jsonb) || '{"preview": true}'::jsonb;
    new.published := null;
    new.published_at := null;
    return new;
  end if;
  if coalesce(old.content->>'preview', '') = 'true' then
    if coalesce(new.content->>'preview', '') <> 'true' then
      raise exception 'site_locked' using hint = 'Ce site s''affichera dès qu''un abonnement sera actif.';
    end if;
    if new.published is not null then
      raise exception 'site_locked' using hint = 'Un site en attente d''abonnement ne peut pas être publié.';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.sites_paywall() from public, anon, authenticated;
drop trigger if exists sites_paywall on public.sites;
create trigger sites_paywall before insert or update on public.sites
  for each row execute function private.sites_paywall();

-- 2. Devis et factures.
create or replace function private.documents_guard() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  -- Seules ces dates changent après l'envoi : paiement, envoi, acceptation par le client.
  v_free text[] := array['paidAt', 'sentAt', 'acceptedBy', 'acceptedAt'];
begin
  if not private.user_write() then
    return coalesce(new, old);
  end if;
  if tg_op = 'DELETE' then
    if old.kind = 'facture' and old.status <> 'brouillon' then
      raise exception 'document_locked' using hint = 'Une facture envoyée ne peut pas être supprimée.';
    end if;
    return old;
  end if;
  if new.owner_id is distinct from old.owner_id or new.kind is distinct from old.kind or new.year is distinct from old.year
     or new.seq is distinct from old.seq or new.number is distinct from old.number or new.token is distinct from old.token then
    raise exception 'document_identity' using hint = 'Le numéro d''un document ne change pas.';
  end if;
  if old.status <> 'brouillon' then
    if old.kind = 'facture' and new.status = 'brouillon' then
      raise exception 'document_locked' using hint = 'Une facture envoyée ne redevient pas un brouillon.';
    end if;
    if new.total is distinct from old.total or (new.data - v_free) is distinct from (old.data - v_free) then
      raise exception 'document_locked' using hint = 'Ce document a déjà été envoyé : il n''est plus modifiable.';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.documents_guard() from public, anon, authenticated;
drop trigger if exists documents_guard on public.documents;
create trigger documents_guard before update or delete on public.documents
  for each row execute function private.documents_guard();

-- 3. Compteur mensuel des recherches de numéros (rangé dans les réglages de l'espace).
create or replace function private.settings_counter_guard() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_month text := to_char(now() at time zone 'UTC', 'YYYY-MM');
  v_old integer;
  v_new integer := 0;
begin
  if not private.user_write() then
    return coalesce(new, old);
  end if;
  if coalesce(old.data->'googleLookups'->>'month', '') <> v_month or jsonb_typeof(old.data->'googleLookups'->'n') <> 'number' then
    return coalesce(new, old);
  end if;
  v_old := floor((old.data->'googleLookups'->>'n')::numeric)::integer;
  if v_old <= 0 then
    return coalesce(new, old);
  end if;
  if tg_op = 'DELETE' then
    raise exception 'counter_locked' using hint = 'Les réglages de l''espace ne se suppriment pas en cours de mois.';
  end if;
  if coalesce(new.data->'googleLookups'->>'month', '') = v_month and jsonb_typeof(new.data->'googleLookups'->'n') = 'number' then
    v_new := floor((new.data->'googleLookups'->>'n')::numeric)::integer;
  end if;
  -- Un compteur plus bas que celui du mois en cours est ignoré : l'ancien est gardé.
  if v_new < v_old then
    new.data := jsonb_set(coalesce(new.data, '{}'::jsonb), '{googleLookups}', old.data->'googleLookups');
  end if;
  return new;
end;
$$;
revoke all on function private.settings_counter_guard() from public, anon, authenticated;
drop trigger if exists settings_counter_guard on public.crm_settings;
create trigger settings_counter_guard before update or delete on public.crm_settings
  for each row execute function private.settings_counter_guard();
