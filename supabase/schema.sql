-- MekWeb admin: run this once in Supabase (SQL Editor).
-- Every name starts with site_, so nothing already in the project is touched. If a name
-- is taken, the whole script stops and changes nothing.
-- Visitors never talk to the database: the website's /api/requests saves for them.
-- Only accounts listed in public.site_admins can read or change anything.

begin;

create table public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_site_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.site_admins where user_id = auth.uid()) $$;

create table public.site_requests (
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
create index site_requests_created on public.site_requests (created_at desc);
create index site_requests_ip on public.site_requests (ip_hash, created_at desc);

create sequence public.site_quote_number;
create table public.site_quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  number text not null unique default to_char(now(), 'YYYY') || '-' || lpad(nextval('public.site_quote_number')::text, 3, '0'),
  request_id uuid references public.site_requests (id) on delete set null,
  client_name text not null check (length(client_name) between 1 and 160),
  client_contact text not null default '' check (length(client_contact) <= 400),
  currency text not null default 'DH' check (currency in ('DH', '€')),
  lines jsonb not null default '[]',
  note text not null default '' check (length(note) <= 4000),
  issued_on date not null default current_date,
  valid_until date
);

alter table public.site_admins enable row level security; -- no policy: nobody reads it directly
alter table public.site_requests enable row level security;
alter table public.site_quotes enable row level security;
create policy "admin only" on public.site_requests for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_quotes for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));

revoke all on public.site_admins, public.site_requests, public.site_quotes from anon, authenticated;
revoke all on sequence public.site_quote_number from anon, authenticated;
revoke execute on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;
grant select, update, delete on public.site_requests to authenticated;
grant select, insert, update, delete on public.site_quotes to authenticated;
grant usage on sequence public.site_quote_number to authenticated;
grant select, insert on public.site_requests to service_role;

commit;

-- Then: Authentication > Users > Add user (your e-mail and a strong password),
-- and run this line with the same e-mail:
--   insert into public.site_admins select id from auth.users where email = 'YOUR-EMAIL';
