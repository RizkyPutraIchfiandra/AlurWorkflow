create schema alur;
revoke all on schema alur from public;
set search_path = alur, pg_temp;

create table workspaces (
  id uuid primary key default gen_random_uuid(), name text not null,
  zone text not null default 'Asia/Jakarta'
);
create table members (
  space uuid references workspaces, id uuid, name text not null,
  role text not null check (role in ('Pemohon','Supervisor','Manajer','Direktur','Finance','Admin')),
  active boolean not null default true, supervisor uuid,
  primary key(space,id), foreign key(space,supervisor) references members(space,id)
);
create table versions (
  space uuid references workspaces, num integer, config jsonb not null,
  author uuid not null, created_at timestamptz default now(), primary key(space,num),
  foreign key(space,author) references members(space,id)
);
create table requests (
  id uuid primary key, number integer generated always as identity (start 125),
  space uuid not null, owner uuid not null, version integer not null,
  rev integer not null default 0, data jsonb not null,
  status text not null check (status in ('draft','pending','revision','approved','rejected','cancelled')),
  updated timestamptz default now(), foreign key(space,owner) references members(space,id),
  foreign key(space,version) references versions(space,num), unique(space,id)
);
create table tasks (
  id uuid primary key default gen_random_uuid(), space uuid not null, request uuid not null,
  assignee uuid not null, step integer not null check(step between 0 and 2),
  started timestamptz default now(), due timestamptz not null, closed timestamptz,
  foreign key(space,assignee) references members(space,id),
  foreign key(space,request) references requests(space,id)
);
create unique index one_active on tasks(request) where closed is null;
create index deadlines on tasks(due) where closed is null;
create index assigned on tasks(space,assignee,request);
create table events (
  id bigint generated always as identity primary key, request uuid not null references requests,
  actor uuid, action text not null, note text, snapshot jsonb, at timestamptz default now()
);
create index history on events(request,id);
create table notices (
  id uuid primary key default gen_random_uuid(), space uuid not null, recipient uuid not null,
  request uuid not null, message text not null, occurrence text not null,
  seen boolean not null default false, at timestamptz default now(),
  unique(recipient,request,occurrence), foreign key(space,recipient) references members(space,id),
  foreign key(space,request) references requests(space,id)
);
alter table workspaces enable row level security;
alter table members enable row level security;
alter table versions enable row level security;
alter table requests enable row level security;
alter table tasks enable row level security;
alter table events enable row level security;
alter table notices enable row level security;

create function visible(r requests, m members) returns boolean language sql stable as $$
  select r.space=m.space and m.active and (r.owner=m.id or
    (m.role='Finance' and r.status='approved') or
    (m.role='Admin' and r.status='pending') or
    exists(select from alur.tasks t where t.request=r.id and t.assignee=m.id));
$$;

create function public.alur_read(w uuid default null) returns jsonb
language plpgsql security definer set search_path=alur,pg_temp as $$
declare m members; result jsonb;
begin
  select * into m from members where id=auth.uid() and active and (w is null or space=w) order by space limit 1;
  if not found then raise exception 'Keanggotaan tidak aktif.'; end if;
  select jsonb_build_object(
    'now',now(), 'me',m, 'spaces',(select jsonb_agg(s order by s.name) from workspaces s join members a on s.id=a.space where a.id=m.id and a.active),
    'members',(select jsonb_agg(a order by a.name) from members a where a.space=m.space),
    'versions',coalesce((select jsonb_agg(v order by num desc) from versions v where v.space=m.space),'[]'),
    'notices',coalesce((select jsonb_agg(n order by at desc) from notices n where n.space=m.space and n.recipient=m.id),'[]'),
    'requests',coalesce((select jsonb_agg(to_jsonb(r)||jsonb_build_object(
       'task',(select to_jsonb(t) from tasks t where t.request=r.id and t.closed is null),
       'events',(select jsonb_agg(to_jsonb(e) order by e.id desc) from events e where e.request=r.id)
    ) order by r.updated desc) from requests r where r.space=m.space and visible(r,m)),'[]')
  ) into result;
  return result;
end $$;

create function check_config(w uuid, c jsonb) returns void language plpgsql as $$
declare i int; f jsonb;
begin
  if (jsonb_typeof(c->'steps')='array' and jsonb_array_length(c->'steps')=3 and
      jsonb_typeof(c->'fields')='array' and jsonb_array_length(c->'fields')<=12 and
      (c->>'limit') ~ '^[1-9][0-9]{0,13}$' and jsonb_typeof(c->'limit')='number') is not true then
    raise exception 'Periksa batas nominal dan tahapan.';
  end if;
  for i in 0..2 loop
    f:=c->'steps'->i;
    if (jsonb_typeof(f->'hours')='number' and (f->>'hours') ~ '^[1-9][0-9]{0,2}$'
       and ((i=0 and f->>'user'='direct') or exists(select from members where space=w and active
         and id::text=f->>'user' and role in ('Supervisor','Manajer','Direktur')))) is not true then
      raise exception 'Tahap tidak valid.';
    end if;
  end loop;
  for f in select value from jsonb_array_elements(c->'fields') loop
    if (length(trim(f->>'label')) between 1 and 80 and jsonb_typeof(f->'label')='string'
       and f->>'type' in ('text','textarea','number','date','checkbox','select','radio','currency')
       and jsonb_typeof(f->'required')='boolean' and (f->>'type' not in ('select','radio') or
       (jsonb_typeof(f->'options')='string' and length(trim(f->>'options')) between 1 and 500))) is not true then
       raise exception 'Periksa kolom tambahan.';
    end if;
  end loop;
end $$;

create function check_form(d jsonb, c jsonb, draft boolean) returns void language plpgsql as $$
declare i int:=0; f jsonb; answer text;
begin
  if (jsonb_typeof(d->'title')='string' and length(trim(d->>'title')) between 1 and 120
      and jsonb_typeof(d->'reason')='string' and length(d->>'reason')<=2000
      and jsonb_typeof(d->'extra')='array' and jsonb_typeof(d->'files')='array'
      and jsonb_array_length(d->'files')<=5 and jsonb_typeof(d->'amount')='number'
      and (d->>'amount') ~ '^[0-9]{1,14}$' and jsonb_typeof(d->'quantity')='number'
      and (d->>'quantity') ~ '^[1-9][0-9]{0,5}$' and octet_length(d::text)<32000) is not true then
    raise exception 'Data formulir tidak valid.';
  end if;
  if draft then return; end if;
  if (length(trim(d->>'reason'))>0 and (d->>'amount')::bigint>0) is not true then
    raise exception 'Lengkapi nominal dan alasan.';
  end if;
  for f in select value from jsonb_array_elements(c->'fields') loop
    answer:=trim(coalesce(d->'extra'->>i,''));
    if (answer='' and (f->>'required')::boolean) or (answer<>'' and case f->>'type'
      when 'number' then answer !~ '^[0-9]{1,14}$'
      when 'currency' then answer !~ '^[0-9]{1,14}$'
      when 'checkbox' then answer<>'Ya'
      when 'date' then answer::date::text<>answer
      when 'radio' then answer<>all(regexp_split_to_array(trim(f->>'options'),'\s*,\s*'))
      when 'select' then answer<>all(regexp_split_to_array(trim(f->>'options'),'\s*,\s*'))
      else length(answer)>1000 end) then raise exception 'Periksa kolom %.', f->>'label'; end if;
    i:=i+1;
  end loop;
end $$;

create function notify_user(r requests, target uuid, msg text) returns void language sql as $$
  insert into alur.notices(space,recipient,request,message,occurrence)
  values(r.space,target,r.id,msg,r.rev||':'||msg) on conflict do nothing;
$$;

create function assign_step(r requests, c jsonb, i int) returns void language plpgsql as $$
declare s jsonb:=c->'steps'->i; target uuid;
begin
  if i=0 and s->>'user'='direct' then
    select supervisor into target from members where space=r.space and id=r.owner;
  else target:=(s->>'user')::uuid; end if;
  if target=r.owner or not exists(select from members where id=target and space=r.space and active
      and role in ('Supervisor','Manajer','Direktur')) then raise exception 'Penyetuju tidak tersedia. Hubungi admin.'; end if;
  insert into tasks(space,request,assignee,step,due) values(r.space,r.id,target,i,now()+make_interval(hours=>(s->>'hours')::int));
  perform notify_user(r,target,'Menunggu persetujuan Anda');
end $$;

create function public.alur_write(w uuid, cmd jsonb) returns void
language plpgsql security definer set search_path=alur,pg_temp as $$
declare
  m members; r requests; t tasks; v versions; recipient members;
  op text:=cmd->>'op'; rid uuid:=(cmd->>'id')::uuid; expected int:=(cmd->>'rev')::int;
  reason text:=nullif(trim(cmd->>'note'),''); d jsonb:=cmd->'data'; label text; target uuid;
begin
  select * into m from members where space=w and id=auth.uid() and active for share;
  if not found then raise exception 'Akses ditolak.'; end if;
  if op='read' then
    update notices n set seen=true where n.space=w and n.recipient=m.id and (rid is null or n.id=rid);
    return;
  end if;
  if op='publish' and m.role='Admin' then
    perform 1 from workspaces where id=w for update;
    if expected is distinct from (select coalesce(max(num),0) from versions where space=w) then raise exception 'Versi telah berubah.'; end if;
    perform check_config(w,d);
    insert into versions(space,num,config,author) values(w,expected+1,d,m.id);
    return;
  end if;
  if op is null or op not in ('draft','submit','approve','reject','revise','cancel','reassign') then raise exception 'Aksi tidak valid.'; end if;
  select * into r from requests where id=rid and space=w for update;
  if not found then
    if m.role<>'Pemohon' or op not in ('draft','submit') or expected is distinct from 0 then raise exception 'Pengajuan tidak tersedia.'; end if;
    select * into strict v from versions where space=w order by num desc limit 1;
    if v.num is distinct from (cmd->>'version')::int then raise exception 'Versi telah berubah. Periksa kembali formulir.'; end if;
    insert into requests(id,space,owner,version,data,status) values(rid,w,m.id,v.num,d,'draft') returning * into r;
  end if;
  if expected is distinct from r.rev or r.status in ('approved','rejected','cancelled') then
    raise exception 'Pengajuan telah berubah. Muat ulang data.';
  end if;
  select * into strict v from versions where space=w and num=r.version;
  select * into t from tasks where request=rid and closed is null for update;
  r.rev:=r.rev+1;
  if length(reason)>1000 or (op in ('reject','revise','reassign') and reason is null) then raise exception 'Tuliskan alasan (maksimal 1000 karakter).'; end if;

  if op in ('draft','submit') and r.owner=m.id and r.status in ('draft','revision') then
    if r.status='draft' and op='submit' and r.version<>(select max(num) from versions where space=w) then
      raise exception 'Versi draf sudah lama. Buat pengajuan baru dengan formulir terbaru.';
    end if;
    perform check_form(d,v.config,op='draft');
    r.data:=d;
    label:='Draf disimpan';
    if op='submit' then
      label:=case when r.status='revision' then 'Dikirim ulang' else 'Pengajuan dikirim' end;
      r.status:='pending';
      perform assign_step(r,v.config,0);
    end if;
  elsif op='cancel' and m.id=r.owner then
    label:='Dibatalkan'; r.status:='cancelled';
    update tasks set closed=now() where id=t.id;
    if t.id is not null then perform notify_user(r,t.assignee,label); end if;
  elsif op='reassign' and m.role='Admin' and t.id is not null then
    target:=(cmd->>'target')::uuid;
    select * into recipient from members where space=w and id=target and active and role in ('Supervisor','Manajer','Direktur');
    if not found or target in (t.assignee,r.owner) then raise exception 'Pilih penyetuju lain.'; end if;
    label:='Dialihkan dari '||(select name from members where id=t.assignee and space=w)||' ke '||recipient.name;
    update tasks set assignee=target where id=t.id;
    perform notify_user(r,target,'Tugas dialihkan kepada Anda');
    perform notify_user(r,t.assignee,'Tugas telah dialihkan');
  elsif op in ('approve','reject','revise') and m.id=t.assignee and m.id<>r.owner and r.status='pending' then
    update tasks set closed=now() where id=t.id;
    label:=case op when 'approve' then 'Disetujui' when 'reject' then 'Ditolak' else 'Perlu revisi' end;
    if op<>'approve' then r.status:=case op when 'reject' then 'rejected' else 'revision' end;
    elsif t.step=0 or (t.step=1 and (r.data->>'amount')::bigint>(v.config->>'limit')::bigint) then
      perform assign_step(r,v.config,t.step+1);
      label:='Tahap '||(array['Supervisor','Manajer'])[t.step+1]||' disetujui';
    else
      r.status:='approved';
      for recipient in select * from members where space=w and role='Finance' and active loop
        perform notify_user(r,recipient.id,'Pembelian disetujui');
      end loop;
    end if;
    perform notify_user(r,r.owner,label);
  else raise exception 'Anda tidak berhak menjalankan tindakan ini.';
  end if;
  update requests set rev=r.rev,status=r.status,data=r.data,updated=now() where id=rid;
  insert into events(request,actor,action,note,snapshot) values(rid,m.id,label,reason,case when op in ('submit','draft') then r.data end);
  if r.status='approved' and exists(select from members where space=w and role='Finance' and active) then
    insert into events(request,action) values(rid,'Finance diberi tahu');
  end if;
end $$;

create function process_deadlines() returns void language plpgsql set search_path=alur,pg_temp as $$
declare t tasks; late boolean; msg text;
begin
  for t in select * from tasks where closed is null and due-now()<=(due-started)/6 for update skip locked loop
    late:=now()>=t.due;
    msg:=case when late then 'Tenggat terlewati' else 'Mendekati tenggat' end;
    insert into notices(space,recipient,request,message,occurrence)
      values(t.space,t.assignee,t.request,msg,t.id::text||msg) on conflict do nothing;
    if found and late then
      insert into events(request,action) values(t.request,msg);
      insert into notices(space,recipient,request,message,occurrence)
        select t.space,id,t.request,'Eskalasi tugas terlambat',t.id::text||':late' from members
        where space=t.space and active and role=(array['Manajer','Direktur','Admin'])[t.step+1] and id<>t.assignee
        on conflict do nothing;
    end if;
  end loop;
end $$;
revoke execute on function public.alur_read(uuid),public.alur_write(uuid,jsonb) from public;
grant execute on function public.alur_read(uuid),public.alur_write(uuid,jsonb) to authenticated;
reset search_path;
