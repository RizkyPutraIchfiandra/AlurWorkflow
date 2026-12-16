-- Local installations use an individual code, cloud installations use the workspace ID.
create or replace function public.alur_preview_invite(ticket uuid) returns jsonb
language sql stable security definer set search_path=alur,pg_temp as $$
  select jsonb_build_object('company',w.name,'space',w.id,'name',i.name,'role',i.role,
    'supervisor',s.name,'expires',i.expires,'managerId',i.supervisor)
  from invites i join workspaces w on w.id=i.space
  left join members s on s.space=i.space and s.id=i.supervisor and s.active and s.role='Supervisor'
  where auth.uid() is not null and i.email=lower(auth.jwt()->>'email') and i.expires>now()
    and coalesce(to_jsonb(i)->>'code',i.space::text)=ticket::text
    and (i.role<>'Pemohon' or s.id is not null)
    and not exists(select from members m where m.space=i.space and m.id=auth.uid())
$$;

create or replace function public.alur_join(ticket uuid, preview jsonb) returns uuid
language plpgsql security definer set search_path=alur,pg_temp as $$
declare workspace_id uuid:=(preview->>'space')::uuid;
begin
  perform 1 from workspaces where id=workspace_id for update;
  perform 1 from invites where space=workspace_id and email=lower(auth.jwt()->>'email') for update;
  if not found or preview is null or public.alur_preview_invite(ticket) is distinct from preview then
    raise exception 'Undangan berubah atau tidak berlaku. Periksa kembali undangan.';
  end if;
  return public.alur_directory(workspace_id,'{"op":"accept"}'::jsonb);
end $$;
revoke execute on function public.alur_preview_invite(uuid), public.alur_join(uuid,jsonb) from public;
grant execute on function public.alur_preview_invite(uuid), public.alur_join(uuid,jsonb) to authenticated;
