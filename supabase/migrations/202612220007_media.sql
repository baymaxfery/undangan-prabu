begin;
-- Public object URLs continue to work. Limit Storage API operations to the uploader.
drop policy if exists prabu_media_private on storage.objects;
create policy prabu_media_private on storage.objects as restrictive for all
to anon, authenticated
using (bucket_id <> 'media' or
  (current_user = 'authenticated' and owner_id::text = (select auth.uid())::text))
with check (bucket_id <> 'media' or
  (current_user = 'authenticated' and owner_id::text = (select auth.uid())::text));
commit;
