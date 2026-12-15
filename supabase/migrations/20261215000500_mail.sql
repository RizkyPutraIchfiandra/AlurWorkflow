-- Khusus Supabase. Pengiriman terpisah agar gangguan penyedia tidak menahan keputusan.
create extension if not exists pg_net with schema extensions;
create table alur.outbox (
  notice uuid primary key references alur.notices,
  attempts integer not null default 0,
  next_try timestamptz not null default now(),
  http_id bigint,
  accepted_at timestamptz
);
alter table alur.outbox enable row level security;
create index mail_pending on alur.outbox(next_try) where accepted_at is null and attempts<4;

create function alur.queue_mail() returns trigger language plpgsql set search_path=alur,pg_temp as $$
begin
  insert into outbox(notice) select new.id from members
    where space=new.space and id=new.recipient and active and mail;
  return new;
end $$;
create trigger notice_email after insert on alur.notices for each row execute function alur.queue_mail();

create function alur.send_mail() returns void language plpgsql set search_path=alur,pg_temp as $$
declare api_key text; sender text; site text; item record;
begin
  update outbox o set accepted_at=now() from net._http_response h
    where o.accepted_at is null and h.id=o.http_id and h.status_code between 200 and 299;
  select decrypted_secret into api_key from vault.decrypted_secrets where name='alur_resend_key';
  select decrypted_secret into sender from vault.decrypted_secrets where name='alur_sender';
  select decrypted_secret into site from vault.decrypted_secrets where name='alur_site';
  if nullif(api_key,'') is null or nullif(sender,'') is null or site is null or site not like 'https://%' then return; end if;
  for item in
    select n.id,u.email from outbox o join notices n on n.id=o.notice
      join members m on m.space=n.space and m.id=n.recipient
      join auth.users u on u.id=m.id
      where o.accepted_at is null and o.attempts<4 and o.next_try<=now()
        and m.active and m.mail and u.email_confirmed_at is not null and u.email is not null
        and n.at>now()-interval '23 hours'
      order by o.next_try limit 2 for update of o skip locked
  loop
    update outbox set attempts=attempts+1,next_try=now()+interval '5 minutes',
      http_id=net.http_post(url:='https://api.resend.com/emails',
        headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||api_key,'Idempotency-Key','alur/'||item.id),
        body:=jsonb_build_object('from',sender,'to',jsonb_build_array(item.email),'subject','Ada pembaruan di Alur',
          'text','Buka menu Notifikasi untuk melihat pembaruan pengajuan: '||site),timeout_milliseconds:=10000)
      where notice=item.id;
  end loop;
end $$;
revoke all on function alur.send_mail(),alur.queue_mail() from public,anon,authenticated;
select cron.schedule('alur-email','* * * * *','select alur.send_mail()');
