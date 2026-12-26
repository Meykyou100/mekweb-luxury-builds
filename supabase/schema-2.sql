-- MekWeb admin, part 2: reviews, blog, contact activity, availability, phone notifications.
-- Run this once in Supabase (SQL Editor), after schema.sql. It only adds: nothing that
-- exists is changed or removed, and if any line fails the whole script changes nothing.
-- Visitors still never talk to the database: the website's /api functions do it for them.

begin;

-- the exact hour, once agreed with the client
alter table public.site_requests add column meeting_time text not null default '' check (meeting_time = '' or meeting_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

-- one single row
create table public.site_settings (
  id boolean primary key default true check (id),
  open_days jsonb not null default '[1,2,3,4,5]' check (jsonb_typeof(open_days) = 'array'), -- 0 = Sunday … 6 = Saturday
  closed_dates jsonb not null default '[]' check (jsonb_typeof(closed_dates) = 'array'), -- ["2027-01-01", …]
  notify_clicks boolean not null default true -- also send a phone notification when someone clicks a contact link
);
insert into public.site_settings default values;

-- "someone clicked on WhatsApp": no name, no address, no identifier
create table public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('whatsapp', 'telephone', 'email', 'instagram', 'abandon')),
  page text not null default '/' check (length(page) <= 120)
);
create index site_events_created on public.site_events (created_at desc);

create table public.site_reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  token uuid not null unique default gen_random_uuid(), -- the client's personal link
  status text not null default 'invited' check (status in ('invited', 'pending', 'published', 'hidden')),
  source text not null default 'lien' check (source in ('lien', 'google', 'whatsapp', 'email')),
  request_id uuid references public.site_requests (id) on delete set null,
  name text not null check (length(name) between 1 and 160),
  company text not null default '' check (length(company) <= 160),
  rating smallint check (rating between 1 and 5),
  body text not null default '' check (length(body) <= 1500),
  reply text not null default '' check (length(reply) <= 1000),
  submitted_at timestamptz,
  check (status = 'invited' or (rating is not null and length(body) > 0))
);

create table public.site_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 90),
  title text not null check (length(title) between 1 and 160),
  excerpt text not null default '' check (length(excerpt) <= 320),
  body text not null default '' check (length(body) <= 60000),
  category text not null default '' check (length(category) <= 60),
  cover text not null default '' check (length(cover) <= 400),
  cover_alt text not null default '' check (length(cover_alt) <= 200),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  check (status = 'draft' or (published_at is not null and length(body) > 0))
);

-- the phones and computers that receive notifications
create table public.site_push (
  endpoint text primary key check (endpoint like 'https://%' and length(endpoint) <= 1000),
  keys jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.site_events enable row level security;
alter table public.site_reviews enable row level security;
alter table public.site_posts enable row level security;
alter table public.site_push enable row level security;
create policy "admin only" on public.site_settings for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_events for select to authenticated using ((select public.is_site_admin()));
create policy "admin only" on public.site_reviews for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_posts for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin only" on public.site_push for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));

revoke all on public.site_settings, public.site_events, public.site_reviews, public.site_posts, public.site_push from anon, authenticated;
grant select, update on public.site_settings to authenticated;
grant select on public.site_events to authenticated;
grant select, insert, update, delete on public.site_reviews, public.site_posts, public.site_push to authenticated;
grant select on public.site_settings, public.site_posts to service_role;
grant select, insert, delete on public.site_events to service_role;
grant select, update on public.site_reviews to service_role;
grant select, delete on public.site_push to service_role;

-- photos of the articles: anyone can see them, only the admin can add or remove them
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 3000000, array['image/webp', 'image/jpeg', 'image/png']);
create policy "site-media admin" on storage.objects for all to authenticated
  using (bucket_id = 'site-media' and (select public.is_site_admin()))
  with check (bucket_id = 'site-media' and (select public.is_site_admin()));

commit;
