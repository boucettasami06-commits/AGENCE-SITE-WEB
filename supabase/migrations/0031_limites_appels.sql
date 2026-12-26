-- Limites d'appels : compteur par fenêtre de temps, par compte ou par adresse (empreinte, jamais l'adresse en clair).
-- Écrit et lu uniquement par le serveur (clé des tâches de fond) : aucun accès direct depuis un navigateur.
create table if not exists private.rate_hits (
  bucket text not null,
  who text not null,
  slot timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, who, slot)
);
create index if not exists rate_hits_slot_idx on private.rate_hits (slot);

-- Compte un appel et dit s'il reste permis : vrai tant que le nombre d'appels de la fenêtre en cours ne dépasse pas p_max.
create or replace function public.rate_hit(p_key text, p_bucket text, p_who text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_window integer := greatest(10, least(coalesce(p_window_seconds, 60), 86400));
  v_slot timestamptz := to_timestamp(floor(extract(epoch from now()) / v_window) * v_window);
  v_hits integer;
begin
  perform private.check_sweep_key(p_key);
  if coalesce(p_bucket, '') = '' or coalesce(p_who, '') = '' or p_max is null then
    return true;
  end if;
  insert into private.rate_hits (bucket, who, slot, hits)
  values (left(p_bucket, 40), left(p_who, 80), v_slot, 1)
  on conflict (bucket, who, slot) do update set hits = private.rate_hits.hits + 1
  returning hits into v_hits;
  -- Ménage de temps en temps : les fenêtres de plus de deux jours ne servent plus.
  if random() < 0.02 then
    delete from private.rate_hits where slot < now() - interval '2 days';
  end if;
  return v_hits <= p_max;
end;
$$;
revoke all on function public.rate_hit(text, text, text, integer, integer) from public, authenticated;
grant execute on function public.rate_hit(text, text, text, integer, integer) to anon;
