-- Photos des sites : chaque compte peut lister les fichiers de son propre dossier.
-- Sans ce droit de lecture, le droit de suppression déjà accordé (0014) restait sans effet :
-- une suppression ne porte que sur les lignes que l'on peut lire. Le dossier des autres comptes reste invisible.
drop policy if exists "site_photos_select_own" on storage.objects;
create policy "site_photos_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'site-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
