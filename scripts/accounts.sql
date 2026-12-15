create schema auth;
create table auth.accounts (
  id uuid primary key default gen_random_uuid(), email text unique not null,
  salt bytea not null, digest bytea not null
);
create table auth.sessions (
  hash bytea primary key, account uuid not null references auth.accounts,
  expires timestamptz not null default now() + interval '7 days'
);
grant usage on schema auth to alur_app;
grant select, insert on auth.accounts to alur_app;
grant select, insert, delete on auth.sessions to alur_app;
create function auth.uid() returns uuid language sql as $$select current_setting('alur.actor')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$
  select jsonb_build_object('email',current_setting('alur.email'))
$$;
