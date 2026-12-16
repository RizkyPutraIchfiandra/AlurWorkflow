-- Jalankan di SQL Editor setelah enam migrasi. Hanya membaca metadata.
select '01 Tabel inti' as komponen, count(*) = 7 as ok
from pg_tables
where schemaname = 'alur' and tablename in
  ('workspaces', 'members', 'versions', 'requests', 'tasks', 'events', 'notices')
union all
select '02 Lampiran privat', exists (
  select from storage.buckets where id = 'request-attachments' and public = false
)
union all
select '02 Realtime', exists (
  select from pg_trigger where tgrelid = to_regclass('alur.notices')
    and tgname = 'inbox_changed' and tgenabled in ('O', 'A')
)
union all
select '03 Workflow', to_regclass('alur.invites') is not null
  and to_regprocedure('alur.starter_flows(uuid,uuid,jsonb)') is not null
union all
select '04 Direktori', to_regprocedure('public.alur_directory(uuid,jsonb)') is not null
union all
select '05 Antrean email', to_regclass('alur.outbox') is not null
  and to_regprocedure('alur.send_mail()') is not null
  and exists (select from pg_trigger where tgrelid = to_regclass('alur.notices')
    and tgname = 'notice_email' and tgenabled in ('O', 'A'))
union all
select '06 Undangan', to_regprocedure('public.alur_preview_invite(uuid)') is not null
  and to_regprocedure('public.alur_join(uuid,jsonb)') is not null
union all
select expected.jobname, coalesce(j.active and j.schedule = expected.schedule, false)
from (values ('alur-deadlines', '*/5 * * * *'), ('alur-email', '* * * * *'))
  as expected(jobname, schedule)
left join cron.job j on j.jobname = expected.jobname
order by 1;
