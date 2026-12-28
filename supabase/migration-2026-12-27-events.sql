-- Town event calendar + towns/services columns (run once in Supabase SQL Editor)
alter table businesses add column if not exists town text not null default 'galena';
create index if not exists businesses_town_idx on businesses (town);
alter table businesses add column if not exists listing_type text not null default 'storefront'
  check (listing_type in ('storefront','service'));
alter table businesses add column if not exists service_area text;
alter table businesses alter column lat drop not null;
alter table businesses alter column lng drop not null;

create table if not exists town_events (
  id uuid primary key default gen_random_uuid(),
  town text not null default 'galena',
  title text not null,
  event_date date not null,
  event_time text,
  location text,
  description text,
  link text,
  submitted_by text,
  approved boolean not null default false,
  created_at timestamptz default now()
);
alter table town_events enable row level security;
drop policy if exists "Public read approved events" on town_events;
drop policy if exists "Public submit events" on town_events;
create policy "Public read approved events" on town_events
  for select using (approved = true);
create policy "Public submit events" on town_events
  for insert with check (approved = false);
