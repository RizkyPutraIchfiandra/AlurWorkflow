-- Layanan khusus Supabase. Demo lokal hanya menjalankan migrasi inti.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('alur-deadlines','*/5 * * * *','select alur.process_deadlines()');

create function alur.broadcast_inbox() returns trigger
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
  perform realtime.send('{}'::jsonb,'refresh','alur:'||new.recipient::text,true);
  return new;
end $$;
create trigger inbox_changed after insert on alur.notices
  for each row execute function alur.broadcast_inbox();
create policy alur_private_inbox on realtime.messages for select to authenticated
  using (extension='broadcast' and realtime.topic()='alur:'||auth.uid()::text);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('request-attachments','request-attachments',false,10485760,array['application/pdf','image/jpeg','image/png']);

create function alur.file_access(object_path text, uploading boolean) returns boolean
language plpgsql stable security definer set search_path=alur,pg_temp as $$
declare
  parts text[]:=string_to_array(object_path,'/');
  m members; r requests;
begin
  if cardinality(parts)<>3 or parts[3] !~ '^[a-f0-9-]{36}$' then return false; end if;
  select * into m from members where space::text=parts[1] and id=auth.uid() and active;
  if not found then return false; end if;
  select * into r from requests where id::text=parts[2] and space=m.space;
  if uploading then
    return m.role='Pemohon' and (r.id is null or (r.owner=m.id and r.status in ('revision','draft')));
  end if;
  return r.id is not null and visible(r,m) and exists(
    select from events e where e.request=r.id and e.snapshot->'files' @> jsonb_build_array(jsonb_build_object('id',parts[3]))
  );
end $$;
revoke all on function alur.file_access(text,boolean) from public;
grant execute on function alur.file_access(text,boolean) to authenticated;
create policy alur_attachment_insert on storage.objects for insert to authenticated
  with check(bucket_id='request-attachments' and alur.file_access(name,true));
create policy alur_attachment_read on storage.objects for select to authenticated
  using(bucket_id='request-attachments' and alur.file_access(name,false));
