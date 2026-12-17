-- Inscription directe : le serveur crée le compte déjà confirmé (pas d'e-mail de confirmation à attendre).
-- Comme pour les comptes de démo, seul le serveur peut appeler cette fonction : il présente un secret
-- (variable DEMO_ACCOUNT_SECRET) dont seule l'empreinte est stockée dans private.settings.
create or replace function public.create_account(p_secret text, p_email text, p_password text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_id uuid;
  v_confirmed timestamptz;
begin
  select value into v_hash from private.settings where key = 'demo_secret_sha256';
  if v_hash is null or p_secret is null
     or encode(extensions.digest(p_secret, 'sha256'), 'hex') <> v_hash then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if length(v_email) > 200 or v_email !~ '^[^[:space:]@<>"'',;]+@[^[:space:]@<>"'',;]+\.[a-z]{2,}$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if p_password is null or length(p_password) < 8 or length(p_password) > 200 then
    raise exception 'weak_password' using errcode = '22023';
  end if;
  -- Limite simple contre les abus : 20 inscriptions par minute au maximum.
  if (select count(*) from auth.users
      where coalesce(raw_app_meta_data ->> 'demo', '') <> 'true' and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'rate_limited' using errcode = '53400';
  end if;

  select id, email_confirmed_at into v_id, v_confirmed from auth.users where email = v_email limit 1;
  if v_id is not null then
    if v_confirmed is not null then
      raise exception 'email_taken' using errcode = '23505';
    end if;
    -- Inscription restée en attente de confirmation : on la termine avec le mot de passe choisi maintenant.
    update auth.users
       set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
           email_confirmed_at = now(), confirmation_token = '', updated_at = now()
     where id = v_id;
    update auth.identities
       set identity_data = identity_data || jsonb_build_object('email_verified', true), updated_at = now()
     where user_id = v_id and provider = 'email';
    return 'confirmed';
  end if;

  v_id := gen_random_uuid();
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );
  return 'created';
end;
$$;

revoke all on function public.create_account(text, text, text) from public;
grant execute on function public.create_account(text, text, text) to anon, authenticated;
