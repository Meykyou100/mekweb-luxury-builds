-- MekWeb admin, part 3: projects, their payments and their invoices.
-- Run this once in Supabase (SQL Editor), after schema-2.sql. It only adds: nothing that
-- exists is changed or removed, and if any line fails the whole script changes nothing.

begin;

create table public.site_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'paused', 'done')),
  client_name text not null check (length(client_name) between 1 and 160),
  client_contact text not null default '' check (length(client_contact) <= 400),
  title text not null default '' check (length(title) <= 160),
  url text not null default '' check (url = '' or (url ~ '^https?://' and length(url) <= 300)),
  currency text not null default 'DH' check (currency in ('DH', '€')),
  price numeric(10, 2) not null default 0 check (price >= 0),
  started_on date,
  delivered_on date,
  notes text not null default '' check (length(notes) <= 8000)
);

create table public.site_payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.site_projects (id) on delete cascade,
  paid_on date not null default current_date,
  amount numeric(10, 2) not null check (amount > 0),
  method text not null default 'virement' check (method in ('virement', 'especes', 'carte', 'cheque', 'autre')),
  note text not null default '' check (length(note) <= 200)
);
create index site_payments_project on public.site_payments (project_id);

create table public.site_invoices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.site_projects (id) on delete cascade,
  name text not null check (length(name) between 1 and 200),
  path text not null unique check (length(path) <= 200), -- the file in the private bucket below
  size integer not null default 0
);
create index site_invoices_project on public.site_invoices (project_id);

alter table public.site_projects enable row level security;
alter table public.site_payments enable row level security;
alter table public.site_invoices enable row level security;
create policy "admin only" on public.site_projects for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_payments for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_invoices for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
revoke all on public.site_projects, public.site_payments, public.site_invoices from anon, authenticated;
grant select, insert, update, delete on public.site_projects, public.site_payments, public.site_invoices to authenticated;

-- invoices: a private bucket, a file only opens through a link the admin asks for (one minute)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-invoices', 'site-invoices', false, 10000000, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
create policy "site-invoices admin" on storage.objects for all to authenticated
  using (bucket_id = 'site-invoices' and (select public.is_site_admin()))
  with check (bucket_id = 'site-invoices' and (select public.is_site_admin()));

commit;
