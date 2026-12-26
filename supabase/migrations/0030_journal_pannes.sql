-- Journal des pannes : erreurs du serveur et du navigateur, regroupées, lisibles par l'administration.
-- Aucune donnée personnelle : ni compte, ni adresse, seulement la page, le message et un compteur.
create or replace function private.check_sweep_key(p_key text) returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.settings k
    where k.key = 'domain_sweep_sha256' and k.value = encode(sha256(convert_to(coalesce(p_key, ''), 'utf8')), 'hex')
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.check_sweep_key(text) from public, anon, authenticated;

create table if not exists public.app_errors (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('serveur', 'navigateur')),
  route text not null default '',
  message text not null,
  digest text,
  count integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (kind, route, message)
);
create index if not exists app_errors_last_idx on public.app_errors (last_seen desc);
alter table public.app_errors enable row level security;
drop policy if exists "errors_admin_read" on public.app_errors;
create policy "errors_admin_read" on public.app_errors for select to authenticated using ((select public.is_billing_admin()));
drop policy if exists "errors_admin_delete" on public.app_errors;
create policy "errors_admin_delete" on public.app_errors for delete to authenticated using ((select public.is_billing_admin()));
revoke all on public.app_errors from anon, authenticated;
grant select, delete on public.app_errors to authenticated;

-- Écriture réservée au serveur (clé des tâches de fond). Les répétitions incrémentent un compteur ; le journal est borné.
create or replace function public.log_app_error(p_key text, p_kind text, p_route text, p_message text, p_digest text default null)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  if p_kind not in ('serveur', 'navigateur') or coalesce(trim(p_message), '') = '' then
    return;
  end if;
  insert into public.app_errors (kind, route, message, digest)
  values (p_kind, left(coalesce(p_route, ''), 160), left(p_message, 400), left(p_digest, 80))
  on conflict (kind, route, message)
  do update set count = public.app_errors.count + 1, last_seen = now(), digest = coalesce(excluded.digest, public.app_errors.digest);
  -- Journal borné : au-delà de 500 lignes, les plus anciennes partent.
  delete from public.app_errors e
  where e.id in (select x.id from public.app_errors x order by x.last_seen desc offset 500);
end;
$$;
revoke all on function public.log_app_error(text, text, text, text, text) from public, authenticated;
grant execute on function public.log_app_error(text, text, text, text, text) to anon;
