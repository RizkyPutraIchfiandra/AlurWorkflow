#!/usr/bin/env bash
# Hanya untuk kontainer sementara di CI. Tidak memakai konfigurasi database aplikasi.
set -euo pipefail
container=${1:?ID kontainer PostgreSQL CI diperlukan}
pg() { docker exec -i "$container" "$@"; }
sql() { pg psql -X -U postgres -d alur_test -v ON_ERROR_STOP=1 "$@"; }
pg createdb -U postgres alur_test
sql <<'SQL'
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql as $$select current_setting('alur.actor')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('email',current_setting('alur.email'))$$;
SQL
for migration in supabase/migrations/*{100_alur,300_workflows,400_directory,600_invitations}.sql; do sql < "$migration"; done
sql <<'SQL'
set alur.actor='00000000-0000-4000-8000-000000000001';
select public.alur_directory(null,'{"op":"create","name":"CI","zone":"Asia/Jakarta"}') as space \gset
select public.alur_directory(:'space','{"op":"invite","name":"Ayu","role":"Supervisor","email":"ayu@example.org"}');
set alur.actor='00000000-0000-4000-8000-000000000002';
set alur.email='ayu@example.org';
select public.alur_join(:'space',public.alur_preview_invite(:'space'));
set alur.actor='00000000-0000-4000-8000-000000000003';
insert into alur.members(space,id,name,role,supervisor) values(:'space',auth.uid(),'Deni','Pemohon','00000000-0000-4000-8000-000000000002');
select public.alur_write(:'space','{"op":"submit","id":"00000000-0000-4000-8000-000000000004","rev":0,"flow":"leave","version":2,"data":{"title":"Cuti","quantity":1,"amount":0,"reason":"Acara","extra":["2027-01-01","2027-01-02"],"files":[]}}');
SQL
# Penanda dibuat saat transaksi pertama memegang kunci, sebelum commit.
approve="set alur.actor='00000000-0000-4000-8000-000000000002'; select public.alur_write((select id from alur.workspaces),'{\"op\":\"approve\",\"rev\":1,\"id\":\"00000000-0000-4000-8000-000000000004\"}');"
sql <<SQL &
begin;
$approve
\\! touch /tmp/decision-held
select pg_sleep(2);
commit;
SQL
first=$!
pg timeout 10 sh -c 'until test -f /tmp/decision-held; do sleep .1; done'
if stale=$(sql -c "$approve" 2>&1); then exit 1; fi
wait "$first"
grep -q 'Pengajuan telah berubah' <<< "$stale"
pg pg_dump -U postgres -Fc -f /tmp/alur.dump alur_test
pg createdb -U postgres alur_restore
pg pg_restore -U postgres -e -d alur_restore /tmp/alur.dump
for database in alur_test alur_restore; do
  result=$(pg psql -XAt -U postgres -d "$database" -c "select status,rev,(select count(*) from alur.events where action='Disetujui'),(select count(*) from alur.tasks where closed is null),(select count(*) from alur.invites) from alur.requests")
  test "$result" = 'approved|2|1|0|0'
  echo "$database: $result"
done
