create table public.woolab_roles (
 email text primary key check (email = lower(trim(email)) and length(email) between 3 and 254),
 role text not null check (role in ('owner','editor')),
 created_at timestamptz not null default now()
);
alter table public.woolab_roles enable row level security;
revoke all on public.woolab_roles from anon, authenticated, public;
grant select, insert, delete on public.woolab_roles to service_role;
