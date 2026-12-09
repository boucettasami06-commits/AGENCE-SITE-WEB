-- Devanto : comptes de démo créés par le serveur (alternative aux connexions anonymes).
-- L'application appelle create_demo_account avec un secret connu du seul serveur
-- (variable DEMO_ACCOUNT_SECRET) ; seule l'empreinte SHA-256 du secret est stockée ici.
--
-- Après cette migration, enregistrez l'empreinte de votre secret :
--   insert into private.settings (key, value)
--   values ('demo_secret_sha256', encode(extensions.digest('<VOTRE_SECRET>', 'sha256'), 'hex'))
--   on conflict (key) do update set value = excluded.value;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.settings (
  key text primary key,
  value text not null
);

create or replace function public.create_demo_account(p_secret text, p_password text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_id uuid := gen_random_uuid();
  v_email text;
begin
  select value into v_hash from private.settings where key = 'demo_secret_sha256';
  if v_hash is null or p_secret is null
     or encode(extensions.digest(p_secret, 'sha256'), 'hex') <> v_hash then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_password is null or length(p_password) < 24 then
    raise exception 'weak_password' using errcode = '22023';
  end if;
  -- Limite simple contre les abus : 30 comptes de démo par minute au maximum.
  if (select count(*) from auth.users
      where raw_app_meta_data ->> 'demo' = 'true' and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate_limited' using errcode = '53400';
  end if;

  v_email := 'demo-' || replace(v_id::text, '-', '') || '@demo.devanto.invalid';

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"],"demo":true}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );

  return v_email;
end;
$$;

revoke all on function public.create_demo_account(text, text) from public;
grant execute on function public.create_demo_account(text, text) to anon;

-- Nettoyage : supprime les comptes de démo de plus de 30 jours (et leurs données, en cascade).
create or replace function private.purge_demo_accounts()
returns integer
language sql
security definer
set search_path = ''
as $$
  with d as (
    delete from auth.users
    where raw_app_meta_data ->> 'demo' = 'true' and created_at < now() - interval '30 days'
    returning 1
  )
  select count(*)::integer from d;
$$;
revoke all on function private.purge_demo_accounts() from public, anon, authenticated;
