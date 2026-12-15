set search_path=alur,pg_temp;
do $$ begin
if to_regclass('alur.invites') is null then
alter table tasks drop constraint tasks_step_check;
alter table tasks add constraint tasks_step_check check(step between 0 and 11);
alter table members add column mail boolean not null default false;
alter table versions add column flow text not null default 'purchase';
create index by_flow on versions(space,flow,num desc);
create table invites(
  space uuid references workspaces, email text, role text not null, name text not null,
  supervisor uuid, expires timestamptz default now()+interval '7 days', primary key(space,email),
  foreign key(space,supervisor) references members(space,id)
);
alter table invites enable row level security;

-- Simpan nomor global sebagai FK. Setiap proses memiliki urutan terbit sendiri.
update versions set config=config||'{"name":"Pembelian","billable":true,"conditional":true,"finance":true}'::jsonb;
alter function public.alur_read(uuid) set schema alur;
alter function public.alur_write(uuid,jsonb) set schema alur;
end if;
end $$;
create or replace function starter_flows(w uuid, author_id uuid, base jsonb) returns void language plpgsql as $$
declare spec record; n integer; inputs jsonb;
begin
  select coalesce(max(num),0) into n from versions where space=w;
  for spec in select * from (values
    ('leave','Cuti',false,'Tanggal mulai','date','Tanggal selesai','date'),
    ('extra','Lembur',false,'Tanggal lembur','date','Durasi (jam)','number'),
    ('claim','Reimbursement',true,'Tanggal transaksi','date','Merchant','text'),
    ('travel','Perjalanan dinas',true,'Kota tujuan','text','Keberangkatan','date'),
    ('asset','Aset',false,'Jenis aset','text','Lokasi penempatan','text'),
    ('budget','Anggaran',true,'Pusat biaya','text','Periode anggaran','text')
  ) as t(k,title,paid,first_label,first_type,last_label,last_type) loop
    inputs:=jsonb_build_array(
      jsonb_build_object('label',spec.first_label,'type',spec.first_type,'required',true,'options',''),
      jsonb_build_object('label',spec.last_label,'type',spec.last_type,'required',true,'options',''));
    n:=n+1;
    insert into versions(space,num,flow,config,author) values(w,n,spec.k,
      jsonb_build_object('name',spec.title,'billable',spec.paid,'finance',spec.paid,
        'conditional',false,'limit',10000000,'fields',inputs,'steps',
        case when spec.paid then base->'steps' else jsonb_build_array(base->'steps'->0) end),author_id);
  end loop;
end $$;
select starter_flows(space,author,jsonb_set(config,'{steps}',jsonb_build_array(config->'steps'->0,config->'steps'->1)))
  from versions v where num=1 and not exists(select 1 from versions x where x.space=v.space and x.flow='leave');

create or replace function check_config(w uuid,c jsonb) returns void language plpgsql as $$
declare s jsonb; total int:=jsonb_array_length(c->'steps');
begin
  if (total between 1 and 12 and length(trim(c->>'name')) between 1 and 60
    and jsonb_typeof(c->'name')='string' and jsonb_typeof(c->'billable')='boolean'
    and jsonb_typeof(c->'finance')='boolean' and jsonb_typeof(c->'conditional')='boolean'
    and (not (c->>'conditional')::boolean or (total>1 and (c->>'billable')::boolean))) is not true
    then raise exception 'Periksa nama, tahap dan syarat alur.'; end if;
  for s in select value from jsonb_array_elements(c->'steps') loop
    if (jsonb_typeof(s->'hours')='number' and s->>'hours' ~ '^[1-9][0-9]{0,2}$' and
        (s->>'user' in ('direct','Manajer','Direktur') or exists(select from members where space=w and active and id::text=s->>'user' and role in ('Supervisor','Manajer','Direktur')))) is not true
      then raise exception 'Periksa penyetuju dan SLA.'; end if;
  end loop;
  if (jsonb_typeof(c->'fields')='array' and jsonb_array_length(c->'fields')<=12 and
      jsonb_typeof(c->'limit')='number' and c->>'limit' ~ '^[1-9][0-9]{0,13}$') is not true
    then raise exception 'Periksa batas nominal dan kolom.'; end if;
  for s in select value from jsonb_array_elements(c->'fields') loop
    if (jsonb_typeof(s->'label')='string' and length(trim(s->>'label')) between 1 and 80
      and s->>'type' in ('text','number','date','select','checkbox','radio','textarea','currency')
      and jsonb_typeof(s->'required')='boolean' and jsonb_typeof(s->'options')='string'
      and length(s->>'options')<=500 and (s->>'type' not in ('select','radio') or length(trim(s->>'options'))>0)) is not true
      then raise exception 'Periksa kolom tambahan.'; end if;
  end loop;
end $$;

create or replace function assign_step(r requests,c jsonb,i int) returns void language plpgsql as $$
declare s jsonb:=c->'steps'->i; target uuid;
begin
  if s->>'user'='direct' then select supervisor into target from members where space=r.space and id=r.owner;
  elsif s->>'user' in ('Manajer','Direktur') then
    select (array_agg(id))[1] into target from members where space=r.space and active and role=s->>'user' having count(*)=1;
    if target is null then raise exception 'Admin perlu menentukan satu % aktif di Desain alur.',s->>'user'; end if;
  else target:=(s->>'user')::uuid; end if;
  perform 1 from members where id=target and space=r.space and active and role in ('Supervisor','Manajer','Direktur') for share;
  if not found or target=r.owner then raise exception 'Penyetuju tidak tersedia. Hubungi admin.'; end if;
  insert into tasks(space,request,assignee,step,due) values(r.space,r.id,target,i,now()+make_interval(hours=>(s->>'hours')::int));
  perform notify_user(r,target,'Menunggu persetujuan Anda');
end $$;

create or replace function visible(r requests,m members) returns boolean language sql stable as $$
  select r.space=m.space and m.active and (r.owner=m.id or
    (m.role='Finance' and r.status='approved' and exists(select from alur.versions v where v.space=r.space and v.num=r.version and (v.config->>'finance')::boolean)) or
    (m.role='Admin' and r.status<>'draft') or exists(select from alur.tasks t where t.request=r.id and t.assignee=m.id));
$$;
revoke all on function alur.alur_read(uuid) from authenticated;
create or replace function public.alur_read(w uuid default null) returns jsonb language plpgsql security definer set search_path=alur,pg_temp as $$
declare result jsonb:=alur.alur_read(w); space_id uuid:=(result->'me'->>'space')::uuid;
begin
  return result||jsonb_build_object('invites',case when result->'me'->>'role'='Admin' then
    coalesce((select jsonb_agg(i) from invites i where space=space_id and expires>now()),'[]') else '[]'::jsonb end,
    'durations',coalesce((select jsonb_agg(jsonb_build_object('request',t.request,'step',t.step,'hours',extract(epoch from (coalesce(t.closed,now())-t.started))/3600,'open',t.closed is null))
      from tasks t join requests r on t.request=r.id join members m on m.space=r.space and m.id=auth.uid()
      where t.space=space_id and visible(r,m)),'[]'));
end $$;

revoke all on function alur.alur_write(uuid,jsonb) from authenticated;
create or replace function public.alur_write(w uuid,cmd jsonb) returns void language plpgsql security definer set search_path=alur,pg_temp as $$
declare m members; r requests; v versions; t tasks; recipient members; k text:=coalesce(cmd->>'flow','purchase');
  op text:=cmd->>'op'; rid uuid:=(cmd->>'id')::uuid; rev_in int:=(cmd->>'rev')::int;
  d jsonb:=cmd->'data'; label text; total int; sent boolean:=false; reason text:=nullif(trim(cmd->>'note'),'');
begin
  if length(reason)>1000 then raise exception 'Catatan maksimal 1000 karakter.'; end if;
  if op in ('read','reject','revise','cancel','reassign') then perform alur.alur_write(w,cmd); return; end if;
  select * into m from members where space=w and id=auth.uid() and active for share;
  if not found then raise exception 'Akses ditolak.'; end if;
  if op='publish' and m.role='Admin' then
    perform 1 from workspaces where id=w for update;
    if k !~ '^[a-z0-9-]{1,48}$' or rev_in is distinct from (select coalesce(max(num),0) from versions where space=w and flow=k) then raise exception 'Versi telah berubah.'; end if;
    d:='{"name":"Pembelian","billable":true,"finance":true,"conditional":true}'::jsonb||d;
    perform check_config(w,d);
    insert into versions(space,num,author,config,flow) select w,coalesce(max(num),0)+1,m.id,d,k from versions where space=w;
    return;
  end if;
  if op is null or op not in ('draft','submit','approve') then raise exception 'Aksi tidak valid.'; end if;
  select * into r from requests where space=w and id=rid for update;
  if not found then
    if m.role<>'Pemohon' or op='approve' or rev_in is distinct from 0 then raise exception 'Pengajuan tidak tersedia.'; end if;
    perform 1 from workspaces where id=w for share;
    select * into strict v from versions where space=w and flow=k order by num desc limit 1;
    if v.num is distinct from (cmd->>'version')::int then raise exception 'Versi telah berubah.'; end if;
    insert into requests(id,space,owner,version,data,status) values(rid,w,m.id,v.num,d,'draft') returning * into r;
  end if;
  if rev_in is distinct from r.rev or r.status in ('approved','rejected','cancelled') then raise exception 'Pengajuan telah berubah.'; end if;
  select * into strict v from versions where space=w and num=r.version;
  r.rev:=r.rev+1;
  if op in ('submit','draft') and r.owner=m.id and m.role='Pemohon' and r.status in ('draft','revision') then
    if r.status='draft' and op='submit' and r.version<>(select max(num) from versions where space=w and flow=v.flow) then raise exception 'Versi draf sudah lama.'; end if;
    if not (v.config->>'billable')::boolean then d:=jsonb_set(d,'{amount}','0'); end if;
    perform check_form(case when (v.config->>'billable')::boolean then d else jsonb_set(d,'{amount}','1') end,v.config,op='draft');
    if op='submit' and v.flow='leave' and
      (select d->'extra'->>(i::int-1) from jsonb_array_elements(v.config->'fields') with ordinality f(field,i) where field->>'label'='Tanggal mulai' and field->>'type'='date' limit 1) >
      (select d->'extra'->>(i::int-1) from jsonb_array_elements(v.config->'fields') with ordinality f(field,i) where field->>'label'='Tanggal selesai' and field->>'type'='date' limit 1)
      then raise exception 'Tanggal selesai mendahului tanggal mulai.'; end if;
    r.data:=d; label:='Draf disimpan';
    if op='submit' then
      total:=jsonb_array_length(v.config->'steps');
      if (v.config->>'conditional')::boolean and (d->>'amount')::bigint<=(v.config->>'limit')::bigint then total:=total-1; end if;
      if exists(select from jsonb_array_elements(v.config->'steps') with ordinality f(s,i) where i<=total and s->>'user' in ('Manajer','Direktur')
        and (select count(*) from members where space=w and active and role=s->>'user')<>1) then raise exception 'Periksa Manajer dan Direktur aktif atau pilih nama di Desain alur.'; end if;
      if (v.config->>'finance')::boolean and not exists(select from members where space=w and active and role='Finance') then raise exception 'Tambahkan anggota Finance terlebih dahulu.'; end if;
      label:=case when r.status='revision' then 'Dikirim ulang' else 'Pengajuan dikirim' end;
      r.status:='pending'; perform assign_step(r,v.config,0);
    end if;
  elsif op='approve' and m.id<>r.owner and r.status='pending' then
    select * into t from tasks where request=r.id and closed is null and assignee=m.id for update;
    if not found then raise exception 'Anda tidak berhak memutuskan.'; end if;
    update tasks set closed=now() where id=t.id;
    total:=jsonb_array_length(v.config->'steps');
    if (v.config->>'conditional')::boolean and (r.data->>'amount')::bigint<=(v.config->>'limit')::bigint then total:=total-1; end if;
    if t.step+1<total then
      perform assign_step(r,v.config,t.step+1); label:='Tahap '||(t.step+1)||' disetujui';
    else
      r.status:='approved'; label:='Disetujui';
      if (v.config->>'finance')::boolean then
        for recipient in select * from members where space=w and role='Finance' and active loop
          perform notify_user(r,recipient.id,(v.config->>'name')||' disetujui'); sent:=true;
        end loop;
        if not sent then raise exception 'Tidak ada Finance aktif. Hubungi admin.'; end if;
      end if;
    end if;
    perform notify_user(r,r.owner,label);
  else raise exception 'Anda tidak berhak menjalankan tindakan ini.'; end if;
  update requests set rev=r.rev,status=r.status,data=r.data,updated=now() where id=rid;
  insert into events(request,actor,action,note,snapshot) values(rid,m.id,label,reason,case when op<>'approve' then r.data end);
  if sent then insert into events(request,action) values(rid,'Finance diberi tahu'); end if;
end $$;
revoke all on function public.alur_write(uuid,jsonb),public.alur_read(uuid) from public;
grant execute on function public.alur_write(uuid,jsonb),public.alur_read(uuid) to authenticated;
create or replace function process_deadlines() returns void language plpgsql set search_path=alur,pg_temp as $$
declare t tasks; msg text; escalate text;
begin
  for t in select * from tasks where closed is null and due-now()<=(due-started)/6 for update skip locked loop
    msg:=case when now()>=t.due then 'Tenggat terlewati' else 'Mendekati tenggat' end;
    insert into notices(space,recipient,request,message,occurrence)
      values(t.space,t.assignee,t.request,msg,t.id::text||msg) on conflict do nothing;
    -- Penerima baru tetap diingatkan, tetapi satu tugas hanya punya satu peristiwa eskalasi.
    if found and now()>=t.due and not exists(
      select from notices where request=t.request and occurrence=t.id::text||msg and recipient<>t.assignee
    ) then
      insert into events(request,action) values(t.request,msg);
      select case role when 'Supervisor' then 'Manajer' when 'Manajer' then 'Direktur' else 'Admin' end
        into escalate from members where space=t.space and id=t.assignee;
      insert into notices(space,recipient,request,message,occurrence)
        select t.space,id,t.request,'Eskalasi tugas terlambat',t.id::text||':late' from members
        where space=t.space and active and role=escalate and id<>t.assignee on conflict do nothing;
    end if;
  end loop;
end $$;
reset search_path;
