set search_path=alur,pg_temp;
create or replace function public.alur_directory(w uuid,cmd jsonb) returns uuid language plpgsql security definer set search_path=alur,pg_temp as $$
declare actor uuid:=auth.uid(); m members; invite invites; op text:=cmd->>'op';
  person text:=trim(cmd->>'name'); job text:=cmd->>'role'; supervisor_id uuid:=nullif(cmd->>'supervisor','')::uuid;
  target uuid:=(cmd->>'id')::uuid; address text:=lower(trim(cmd->>'email')); zone_id text:=cmd->>'zone';
  enabled boolean:=op<>'edit' or coalesce((cmd->>'active')::boolean,true); base jsonb;
begin
  if actor is null then raise exception 'Masuk terlebih dahulu.'; end if;
  if op='accept' then
    select * into invite from invites where space=w and email=lower(auth.jwt()->>'email') and expires>now() for update;
    if not found then raise exception 'Undangan tidak tersedia untuk akun ini.'; end if;
    insert into members(space,id,name,role,supervisor) values(w,actor,invite.name,invite.role,invite.supervisor);
    delete from invites where space=w and email=invite.email;
    return w;
  end if;
  if op in ('create','company') and (zone_id is null or zone_id not in ('Asia/Jakarta','Asia/Makassar','Asia/Jayapura')) then raise exception 'Pilih zona waktu.'; end if;
  if op<>'revoke' and (person is null or length(person) not between 1 and 80) then raise exception 'Periksa nama.'; end if;
  if op='create' then
    insert into workspaces(name,zone) values(person,zone_id) returning id into w;
    insert into members(space,id,name,role) values(w,actor,coalesce(nullif(left(trim(cmd->>'owner'),80),''),'Admin'),'Admin');
    base:='{"name":"Pembelian","billable":true,"finance":true,"limit":10000000,"conditional":true,
      "steps":[{"user":"direct","hours":24},{"user":"Manajer","hours":48},{"user":"Direktur","hours":72}],
      "fields":[{"label":"Kategori","type":"select","options":"Peralatan IT, Produksi, Kantor, Logistik","required":true}]}';
    insert into versions(space,num,author,config) values(w,1,actor,base);
    perform starter_flows(w,actor,base #- '{steps,2}'); return w;
  end if;
  perform 1 from workspaces where id=w for update;
  select * into m from members where space=w and id=actor and active;
  if not found then raise exception 'Akses ditolak.'; end if;
  if op='profile' then
    update members set name=person,mail=coalesce((cmd->>'mail')::boolean,false) where space=w and id=actor;
  elsif m.role<>'Admin' then raise exception 'Khusus admin.';
  elsif op='company' then update workspaces set name=person,zone=zone_id where id=w;
  elsif op='revoke' then delete from invites where space=w and email=address;
  elsif op in ('invite','edit','demo') then
    if job is null or job not in ('Pemohon','Supervisor','Manajer','Direktur','Admin','Finance') then raise exception 'Pilih peran.'; end if;
    if job<>'Pemohon' then supervisor_id:=null;
    elsif enabled and (supervisor_id=target or not exists(select from members where space=w and id=supervisor_id and active and role='Supervisor')) then raise exception 'Pilih supervisor aktif.'; end if;
    if op='invite' then
      if address is null or length(address)>254 or address !~ '^[^ @]+@[^ @]+\.[^ @]+$' then raise exception 'Periksa email.'; end if;
      insert into invites(space,email,role,name,supervisor) values(w,address,job,person,supervisor_id)
        on conflict(space,email) do update set name=excluded.name,role=excluded.role,supervisor=excluded.supervisor,expires=excluded.expires;
    elsif op='demo' and current_setting('alur.demo',true)='yes' then
      insert into members(space,id,name,role,supervisor) values(w,gen_random_uuid(),person,job,supervisor_id);
    elsif op='edit' and target<>actor then
      if (not enabled or job<>'Supervisor') and (exists(select from members where space=w and supervisor=target and active) or exists(select from invites where space=w and supervisor=target and expires>now())) then raise exception 'Ubah atasan anggota dan undangan terlebih dahulu.'; end if;
      if (not enabled or job not in ('Supervisor','Manajer','Direktur')) and (exists(select from tasks where space=w and assignee=target and closed is null) or exists(
        select from versions v where v.space=w and v.config->'steps' @> jsonb_build_array(jsonb_build_object('user',target)) and
        (v.num=(select max(num) from versions where space=w and flow=v.flow) or exists(select from requests where space=w and version=v.num and status in ('pending','revision'))))) then raise exception 'Alihkan tugas dan ubah penyetuju yang masih dibutuhkan.'; end if;
      if (not enabled or job<>'Pemohon') and exists(select from requests where space=w and owner=target and status in ('pending','draft','revision')) then raise exception 'Selesaikan pengajuan aktif terlebih dahulu.'; end if;
      update members set name=person,role=job,active=enabled,supervisor=supervisor_id where space=w and id=target;
      if not found then raise exception 'Anggota tidak ditemukan.'; end if;
    else raise exception 'Perubahan tidak diizinkan.'; end if;
  else raise exception 'Aksi tidak tersedia.'; end if;
  return w;
end $$;
revoke all on function public.alur_directory(uuid,jsonb) from public;
grant execute on function public.alur_directory(uuid,jsonb) to authenticated;
reset search_path;
