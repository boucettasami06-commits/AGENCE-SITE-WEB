-- Photos du commerce ajoutées par l'utilisateur : stockage public en lecture (elles s'affichent sur les sites),
-- écriture réservée à chaque utilisateur dans son propre dossier.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-photos', 'site-photos', true, 4194304, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "site_photos_insert" on storage.objects;
create policy "site_photos_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "site_photos_delete" on storage.objects;
create policy "site_photos_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
