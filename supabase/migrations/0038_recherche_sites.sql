-- Explorateur : mémoire des recherches de site.
-- Avant d'afficher « sans site », l'explorateur cherche le site de chaque commerce (adresses plausibles, preuve sur la
-- page). Le résultat est gardé ici pour ne pas refaire la même recherche à chaque affichage : la clé est une empreinte
-- des informations publiques du commerce (nom, adresse, numéro), jamais un compte ni une donnée personnelle.
-- Écrit et lu uniquement par le serveur (clé des tâches de fond) : aucun accès direct depuis un navigateur.
create table if not exists private.site_lookups (
  key text primary key,
  result jsonb not null,
  checked_at timestamptz not null default now()
);
create index if not exists site_lookups_checked_idx on private.site_lookups (checked_at);

-- Résultats encore valables : 30 jours pour un site trouvé, 14 jours pour « aucun site » (un commerce peut en ouvrir un).
create or replace function public.site_lookups_get(p_key text, p_keys text[])
returns table (lookup_key text, result jsonb, checked_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.check_sweep_key(p_key);
  return query
    select l.key, l.result, l.checked_at
    from private.site_lookups l
    where l.key = any (p_keys[1:200])
      and l.checked_at > now() - case when l.result ->> 'state' = 'trouve' then interval '30 days' else interval '14 days' end;
end;
$$;
revoke all on function public.site_lookups_get(text, text[]) from public, authenticated;
grant execute on function public.site_lookups_get(text, text[]) to anon;

-- Enregistre des résultats aboutis (une recherche restée sans conclusion n'est jamais gardée).
create or replace function public.site_lookups_put(p_key text, p_rows jsonb)
returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_n integer;
begin
  perform private.check_sweep_key(p_key);
  insert into private.site_lookups (key, result, checked_at)
  select left(r ->> 'key', 64), r -> 'result', now()
  from (select distinct on (e ->> 'key') e as r from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) e limit 200) t
  where coalesce(r ->> 'key', '') <> ''
    and jsonb_typeof(r -> 'result') = 'object'
    and r -> 'result' ->> 'state' in ('trouve', 'aucun', 'possible')
  on conflict (key) do update set result = excluded.result, checked_at = now();
  get diagnostics v_n = row_count;
  -- Ménage de temps en temps : les résultats de plus de deux mois ne servent plus.
  if random() < 0.02 then
    delete from private.site_lookups where checked_at < now() - interval '60 days';
  end if;
  return v_n;
end;
$$;
revoke all on function public.site_lookups_put(text, jsonb) from public, authenticated;
grant execute on function public.site_lookups_put(text, jsonb) to anon;
