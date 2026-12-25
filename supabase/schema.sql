-- MekWeb admin: run this once in Supabase (SQL Editor), on a new project.
-- Visitors never talk to the database: the website's /api/requests saves for them.
-- Only accounts listed in public.admins can read or change anything.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null unique default 'MW-' || upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  key uuid not null unique, -- one filled form = one row, even if it is sent twice
  kind text not null check (kind in ('rdv', 'devis')),
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),
  name text not null check (length(name) between 1 and 160),
  phone text not null default '' check (length(phone) <= 40),
  email text not null default '' check (length(email) <= 200),
  company text not null default '' check (length(company) <= 160),
  service text not null default '' check (length(service) <= 120),
  message text not null default '' check (length(message) <= 4000),
  meeting_type text check (meeting_type in ('telephone', 'whatsapp', 'visio')),
  meeting_date date,
  meeting_moment text check (meeting_moment in ('matin', 'apres-midi', 'soir')),
  details jsonb not null default '[]',
  notes text not null default '' check (length(notes) <= 8000),
  ip_hash text not null default ''
);
create index requests_created on public.requests (created_at desc);
create index requests_ip on public.requests (ip_hash, created_at desc);

create sequence public.quote_number;
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  number text not null unique default to_char(now(), 'YYYY') || '-' || lpad(nextval('public.quote_number')::text, 3, '0'),
  request_id uuid references public.requests (id) on delete set null,
  client_name text not null check (length(client_name) between 1 and 160),
  client_contact text not null default '' check (length(client_contact) <= 400),
  currency text not null default 'DH' check (currency in ('DH', '€')),
  lines jsonb not null default '[]',
  note text not null default '' check (length(note) <= 4000),
  issued_on date not null default current_date,
  valid_until date
);

alter table public.admins enable row level security; -- no policy: nobody reads it directly
alter table public.requests enable row level security;
alter table public.quotes enable row level security;
create policy "admin only" on public.requests for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin only" on public.quotes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.admins, public.requests, public.quotes from anon, authenticated;
revoke all on sequence public.quote_number from anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant select, update, delete on public.requests to authenticated;
grant select, insert, update, delete on public.quotes to authenticated;
grant usage on sequence public.quote_number to authenticated;
grant select, insert on public.requests to service_role;

-- Then: Authentication > Users > Add user (your e-mail and a strong password),
-- and run this line with the same e-mail:
--   insert into public.admins select id from auth.users where email = 'YOUR-EMAIL';
