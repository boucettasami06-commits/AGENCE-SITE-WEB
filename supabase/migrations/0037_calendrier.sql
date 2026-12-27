-- Calendrier : rendez-vous, tâches et indisponibilités.
-- Une seule table, une ligne par événement (une série récurrente = une ligne, jamais recopiée).
-- Les prochaines étapes des prospects et les rappels existants ne sont pas déplacés : le calendrier les lit là où ils sont.
-- Aucun jeton ni crédit CRM n'est consommé par ces opérations.

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  created_by uuid,
  prospect_id uuid references public.prospects (id) on delete set null,
  site_id uuid references public.sites (id) on delete set null,
  kind text not null default 'rdv' check (kind in ('rdv', 'tache', 'indispo')),
  type text not null default 'autre' check (char_length(type) <= 40),
  title text not null check (char_length(title) between 1 and 140),
  description text not null default '' check (char_length(description) <= 4000),
  -- Heure « murale » dans le fuseau de l'utilisateur ; l'instant exact est calculé dans starts_at.
  day date not null,
  end_day date,
  start_min smallint check (start_min is null or start_min between 0 and 1439),
  duration_min integer not null default 30 check (duration_min between 5 and 1440),
  tz text not null default 'Europe/Paris',
  starts_at timestamptz not null default now(),
  place text not null default '' check (char_length(place) <= 200),
  link text not null default '' check (char_length(link) <= 400),
  assigned_to uuid,
  participants jsonb not null default '[]'::jsonb,
  notes text not null default '' check (char_length(notes) <= 4000),
  private boolean not null default false,
  priority text not null default 'normale' check (priority in ('basse', 'normale', 'haute', 'urgente')),
  status text not null default 'prevu' check (status in ('prevu', 'confirme', 'en_cours', 'termine', 'annule', 'manque', 'reporte', 'a_faire')),
  remind_min integer check (remind_min is null or remind_min between 0 and 43200),
  repeat text not null default 'aucune' check (repeat in ('aucune', 'jour', 'semaine', 'mois')),
  repeat_until date,
  -- Série récurrente : occurrences sautées et occurrences terminées (dates AAAA-MM-JJ).
  skipped jsonb not null default '[]'::jsonb,
  done_days jsonb not null default '[]'::jsonb,
  result text not null default '' check (char_length(result) <= 2000),
  done_at timestamptz,
  moved integer not null default 0,
  -- Marque d'unicité : une même action (proposition automatique, double envoi d'un formulaire) n'est enregistrée qu'une fois.
  source_key text check (source_key is null or char_length(source_key) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_day is null or end_day >= day),
  check (repeat_until is null or repeat_until >= day)
);
create index if not exists calendar_events_owner_idx on public.calendar_events (owner_id, day);
create index if not exists calendar_events_team_idx on public.calendar_events (team_id, day) where team_id is not null;
create index if not exists calendar_events_prospect_idx on public.calendar_events (prospect_id) where prospect_id is not null;
create unique index if not exists calendar_events_source_key on public.calendar_events (coalesce(team_id, owner_id), source_key) where source_key is not null;

alter table public.calendar_events enable row level security;

-- Lecture. Hors équipe : ses propres lignes. En équipe : les lignes de l'équipe dont on est membre aujourd'hui ;
-- un événement privé n'est visible que de son auteur et de la personne à qui il est attribué.
drop policy if exists "calendar_events_scope" on public.calendar_events;
drop policy if exists "calendar_events_read" on public.calendar_events;
create policy "calendar_events_read" on public.calendar_events
  for select to authenticated
  using (
    (team_id is null and owner_id = (select auth.uid()))
    or (team_id is not null and team_id = (select public.my_team_id())
        and (not private or owner_id = (select auth.uid()) or assigned_to = (select auth.uid())))
  );

drop policy if exists "calendar_events_insert" on public.calendar_events;
create policy "calendar_events_insert" on public.calendar_events
  for insert to authenticated
  with check (
    (team_id is null and owner_id = (select auth.uid()))
    or (team_id is not null and team_id = (select public.my_team_id()))
  );

-- Modification et suppression en équipe : son auteur, la personne à qui il est attribué, ou l'administrateur de l'équipe.
drop policy if exists "calendar_events_update" on public.calendar_events;
create policy "calendar_events_update" on public.calendar_events
  for update to authenticated
  using (
    (team_id is null and owner_id = (select auth.uid()))
    or (team_id is not null and team_id = (select public.my_team_id())
        and (owner_id = (select auth.uid()) or assigned_to = (select auth.uid())
             or exists (select 1 from public.team_members m where m.user_id = (select auth.uid()) and m.team_id = calendar_events.team_id and m.role = 'admin')))
  )
  with check (
    (team_id is null and owner_id = (select auth.uid()))
    or (team_id is not null and team_id = (select public.my_team_id()))
  );

drop policy if exists "calendar_events_delete" on public.calendar_events;
create policy "calendar_events_delete" on public.calendar_events
  for delete to authenticated
  using (
    (team_id is null and owner_id = (select auth.uid()))
    or (team_id is not null and team_id = (select public.my_team_id())
        and (owner_id = (select auth.uid()) or assigned_to = (select auth.uid())
             or exists (select 1 from public.team_members m where m.user_id = (select auth.uid()) and m.team_id = calendar_events.team_id and m.role = 'admin')))
  );
revoke all on public.calendar_events from anon;
grant select, insert, update, delete on public.calendar_events to authenticated;

-- Contrôles à l'écriture : auteur imposé, attribution et prospect vérifiés, instant exact recalculé.
create or replace function private.calendar_event_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid());
begin
  if tg_op = 'INSERT' then
    if v_uid is not null then
      new.owner_id := v_uid;
      new.created_by := v_uid;
    end if;
  else
    new.owner_id := old.owner_id;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    if new.day is distinct from old.day or new.start_min is distinct from old.start_min then
      new.moved := old.moved + 1;
    else
      new.moved := old.moved;
    end if;
  end if;
  if new.assigned_to is not null then
    if new.team_id is null then
      if new.assigned_to <> new.owner_id then raise exception 'assignation_invalide'; end if;
    elsif not exists (select 1 from public.team_members m where m.team_id = new.team_id and m.user_id = new.assigned_to) then
      raise exception 'assignation_invalide';
    end if;
  end if;
  if v_uid is not null and new.prospect_id is not null and (tg_op = 'INSERT' or new.prospect_id is distinct from old.prospect_id) then
    if not exists (
      select 1 from public.prospects p
       where p.id = new.prospect_id
         and (p.owner_id = v_uid or (p.team_id is not null and p.team_id = (select public.my_team_id())))
    ) then
      raise exception 'prospect_invalide';
    end if;
  end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = new.tz) then
    new.tz := 'Europe/Paris';
  end if;
  new.starts_at := (new.day::timestamp + make_interval(mins => coalesce(new.start_min, 540)::integer)) at time zone new.tz;
  if new.status = 'termine' and new.done_at is null then new.done_at := now(); end if;
  if new.status <> 'termine' then new.done_at := null; end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.calendar_event_guard() from public, anon, authenticated;

drop trigger if exists calendar_event_guard on public.calendar_events;
create trigger calendar_event_guard before insert or update on public.calendar_events
  for each row execute function private.calendar_event_guard();

-- Début de la prochaine occurrence à venir (null si aucune) : tient compte de la récurrence, des dates sautées ou terminées.
create or replace function private.calendar_next_start(e public.calendar_events, p_from timestamptz)
returns timestamptz language plpgsql stable security definer set search_path = '' as $$
declare
  v_day date := e.day;
  v_at timestamptz;
  v_i integer := 0;
begin
  loop
    exit when e.repeat_until is not null and v_day > e.repeat_until;
    v_at := (v_day::timestamp + make_interval(mins => coalesce(e.start_min, 540)::integer)) at time zone e.tz;
    if v_at >= p_from and not (e.skipped ? v_day::text) and not (e.done_days ? v_day::text) then
      return v_at;
    end if;
    exit when e.repeat = 'aucune';
    v_i := v_i + 1;
    exit when v_i > 800;
    v_day := case e.repeat
      when 'jour' then e.day + v_i
      when 'semaine' then e.day + 7 * v_i
      else (e.day + make_interval(months => v_i))::date
    end;
  end loop;
  return null;
end;
$$;
revoke all on function private.calendar_next_start(public.calendar_events, timestamptz) from public, anon, authenticated;

-- Arme le rappel de la prochaine occurrence dans le centre de notifications. La clé (événement + instant) interdit
-- deux notifications pour un même rappel ; un rappel pas encore échu d'une ancienne date est retiré.
create or replace function private.calendar_arm(e public.calendar_events)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_start timestamptz;
  v_who uuid := coalesce(e.assigned_to, e.owner_id);
  v_when text;
begin
  delete from public.notifications n
   where n.kind = 'calendrier' and n.key like 'evt:' || e.id::text || ':%' and n.read_at is null and n.due_at > now();
  if e.remind_min is null or e.kind = 'indispo' or e.status in ('termine', 'annule', 'manque') then return; end if;
  v_start := private.calendar_next_start(e, now());
  if v_start is null then return; end if;
  v_when := to_char(v_start at time zone e.tz, 'DD/MM') || case when e.start_min is null then '' else ' à ' || to_char(v_start at time zone e.tz, 'HH24"h"MI') end;
  perform private.notify(
    v_who, 'calendrier',
    case when e.kind = 'tache' then 'Tâche : ' else 'Rappel : ' end || e.title,
    'Prévu le ' || v_when || case when e.place <> '' then ' · ' || e.place else '' end,
    '/app/calendrier?jour=' || to_char(v_start at time zone e.tz, 'YYYY-MM-DD'),
    'evt:' || e.id::text || ':' || extract(epoch from v_start)::bigint::text,
    v_start - make_interval(mins => e.remind_min)
  );
end;
$$;
revoke all on function private.calendar_arm(public.calendar_events) from public, anon, authenticated;

create or replace function private.calendar_event_after() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.notifications n where n.kind = 'calendrier' and n.key like 'evt:' || old.id::text || ':%' and n.read_at is null;
    return old;
  end if;
  perform private.calendar_arm(new);
  return new;
end;
$$;
revoke all on function private.calendar_event_after() from public, anon, authenticated;

drop trigger if exists calendar_event_after on public.calendar_events;
create trigger calendar_event_after after insert or update or delete on public.calendar_events
  for each row execute function private.calendar_event_after();

-- Passage quotidien (tâche planifiée) : réarme les rappels des séries récurrentes.
create or replace function public.calendar_sweep(p_key text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  e public.calendar_events;
  v_n integer := 0;
begin
  perform private.check_sweep_key(p_key);
  for e in
    select * from public.calendar_events c
     where c.repeat <> 'aucune' and c.remind_min is not null and c.status not in ('termine', 'annule', 'manque')
       and (c.repeat_until is null or c.repeat_until >= current_date - 1)
  loop
    perform private.calendar_arm(e);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke all on function public.calendar_sweep(text) from public;
grant execute on function public.calendar_sweep(text) to anon, authenticated;

-- Comptes de test : la remise à zéro efface aussi les événements du calendrier.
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
  delete from public.calendar_events where owner_id = p_owner;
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
