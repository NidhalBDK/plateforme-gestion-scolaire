-- 0003_storage.sql
-- Bucket de stockage des pièces justificatives uploadées par l'étudiant.

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

-- Accès aux objets du bucket pour anon + authenticated
create policy "documents_select" on storage.objects
  for select to anon, authenticated using (bucket_id = 'documents');
create policy "documents_insert" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'documents');
create policy "documents_update" on storage.objects
  for update to anon, authenticated using (bucket_id = 'documents');
create policy "documents_delete" on storage.objects
  for delete to anon, authenticated using (bucket_id = 'documents');
