-- Devanto : devis et factures.
-- Le contenu (émetteur, client, lignes, mentions) est stocké en JSON ; la numérotation est continue par émetteur, type et année.

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  prospect_id uuid references public.prospects (id) on delete set null,
  kind text not null check (kind in ('devis', 'facture')),
  year int not null,
  seq int not null check (seq > 0),
  number text not null,
  status text not null default 'brouillon' check (status in ('brouillon', 'envoye', 'accepte', 'refuse', 'paye')),
  token text not null unique check (char_length(token) >= 24),
  data jsonb not null,
  total numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, kind, year, seq)
);
create index if not exists documents_owner_idx on public.documents (owner_id, created_at desc);
create index if not exists documents_team_idx on public.documents (team_id);
create index if not exists documents_prospect_idx on public.documents (prospect_id);

alter table public.documents enable row level security;

drop policy if exists "documents_owner" on public.documents;
create policy "documents_owner" on public.documents
  for all to authenticated
  using (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
  with check (
    (owner_id = (select auth.uid()) or (team_id is not null and team_id = (select public.my_team_id())))
    and (team_id is null or team_id = (select public.my_team_id()))
  );

-- Lecture publique d'un document par son lien de partage (jeton secret).
create or replace function public.get_document(p_token text)
returns table (kind text, number text, status text, data jsonb, total numeric)
language sql stable security definer set search_path = ''
as $$
  select d.kind, d.number, d.status, d.data, d.total
  from public.documents d
  where d.token = p_token and char_length(p_token) >= 24
$$;
revoke all on function public.get_document(text) from public;
grant execute on function public.get_document(text) to anon, authenticated;

-- Acceptation d'un devis par le client depuis le lien de partage.
create or replace function public.accept_document(p_token text, p_name text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := left(btrim(coalesce(p_name, '')), 80);
  v_count int;
begin
  if char_length(coalesce(p_token, '')) < 24 or char_length(v_name) < 2 then
    return false;
  end if;
  update public.documents d
  set status = 'accepte',
      data = d.data || jsonb_build_object('acceptedBy', v_name, 'acceptedAt', to_char(now() at time zone 'Europe/Paris', 'YYYY-MM-DD')),
      updated_at = now()
  where d.token = p_token and d.kind = 'devis' and d.status in ('brouillon', 'envoye');
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;
revoke all on function public.accept_document(text, text) from public;
grant execute on function public.accept_document(text, text) to anon, authenticated;
