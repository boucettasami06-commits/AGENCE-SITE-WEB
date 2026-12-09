-- Devanto : équipes de prospection.
-- Une équipe regroupe plusieurs utilisateurs ; chaque prospect peut être attribué à un membre.

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  invite_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  team_id uuid not null references public.teams (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  role text not null default 'prospecteur' check (role in ('admin', 'prospecteur')),
  created_at timestamptz not null default now()
);
create index if not exists team_members_team_idx on public.team_members (team_id);

alter table public.prospects add column if not exists team_id uuid references public.teams (id) on delete set null;
alter table public.prospects add column if not exists assigned_to uuid references auth.users (id) on delete set null;
alter table public.sites add column if not exists team_id uuid references public.teams (id) on delete set null;
create index if not exists prospects_team_idx on public.prospects (team_id, updated_at desc);
create index if not exists sites_team_idx on public.sites (team_id);

-- Équipe de l'utilisateur courant (security definer : évite la récursion des politiques).
create or replace function public.my_team_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select team_id from public.team_members where user_id = (select auth.uid());
$$;
revoke all on function public.my_team_id() from public, anon;
grant execute on function public.my_team_id() to authenticated;

alter table public.teams enable row level security;
alter table public.team_members enable row level security;

drop policy if exists "teams_member_read" on public.teams;
create policy "teams_member_read" on public.teams
  for select to authenticated using (id = (select public.my_team_id()));

drop policy if exists "team_members_read" on public.team_members;
create policy "team_members_read" on public.team_members
  for select to authenticated using (team_id = (select public.my_team_id()));

-- Prospects et sites : visibles par leur créateur et par les membres de son équipe.
drop policy if exists "prospects_owner" on public.prospects;
create policy "prospects_owner" on public.prospects
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (
    (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
    and (team_id is null or team_id = (select public.my_team_id()))
  );

drop policy if exists "sites_owner" on public.sites;
create policy "sites_owner" on public.sites
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (
    (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
    and (team_id is null or team_id = (select public.my_team_id()))
    and exists (select 1 from public.prospects p where p.id = prospect_id)
  );

-- Créer une équipe : le créateur en devient l'administrateur, ses prospects y entrent.
create or replace function public.create_team(p_name text, p_member_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_team uuid;
begin
  if v_uid is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if exists (select 1 from public.team_members where user_id = v_uid) then
    raise exception 'already_member' using errcode = '23505';
  end if;
  insert into public.teams (owner_id, name, invite_token)
  values (v_uid, left(btrim(p_name), 60), encode(extensions.gen_random_bytes(16), 'hex'))
  returning id into v_team;
  insert into public.team_members (user_id, team_id, name, role)
  values (v_uid, v_team, left(btrim(p_member_name), 40), 'admin');
  update public.prospects set team_id = v_team, assigned_to = v_uid where owner_id = v_uid and team_id is null;
  update public.sites set team_id = v_team where owner_id = v_uid and team_id is null;
  return v_team;
end;
$$;
revoke all on function public.create_team(text, text) from public, anon;
grant execute on function public.create_team(text, text) to authenticated;

-- Aperçu d'une invitation (nom de l'équipe) à partir du lien.
create or replace function public.team_preview(p_token text)
returns table (name text, members integer)
language sql
stable
security definer
set search_path = ''
as $$
  select t.name, (select count(*)::integer from public.team_members m where m.team_id = t.id)
  from public.teams t where t.invite_token = p_token;
$$;
revoke all on function public.team_preview(text) from public;
grant execute on function public.team_preview(text) to anon, authenticated;

-- Rejoindre une équipe avec le lien d'invitation.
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
revoke all on function public.remove_team_member(uuid) from public, anon;
grant execute on function public.remove_team_member(uuid) to authenticated;
