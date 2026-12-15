-- A local account has no verified mailbox. Require a separate one-time code per invitation.
alter table alur.invites add column code uuid not null default gen_random_uuid() unique;
create function public.local_directory(w uuid, cmd jsonb) returns uuid
language plpgsql security definer set search_path=alur,pg_temp as $$
begin
  if cmd->>'op'='accept' then
    select space into w from invites where code=w and email=auth.jwt()->>'email' for update;
  end if;
  w := public.alur_directory(w,cmd);
  if cmd->>'op'='invite' then
    update invites set code=gen_random_uuid() where space=w and email=lower(trim(cmd->>'email'));
  end if;
  return w;
end $$;
create function public.local_deadlines() returns void language sql security definer
  set search_path=alur,pg_temp as $$select alur.process_deadlines()$$;
revoke execute on function public.alur_directory(uuid,jsonb) from authenticated;
revoke execute on function public.local_directory(uuid,jsonb), public.local_deadlines() from public;
grant execute on function public.local_directory(uuid,jsonb), public.local_deadlines() to alur_app;
