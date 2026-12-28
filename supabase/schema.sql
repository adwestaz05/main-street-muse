-- Main Street Muse schema

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  lat double precision not null,
  lng double precision not null,
  category text,
  special text,
  accessible boolean,
  accessibility_notes text,
  hours text,
  phone text,
  email text,
  website text,
  approved boolean not null default false,
  family_friendly boolean,
  vegetarian boolean,
  gluten_free boolean,
  alcohol boolean,
  happy_hour boolean,
  music boolean,
  dancing boolean,
  created_at timestamptz default now()
);

create table if not exists business_photos (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  url text not null,
  is_primary boolean default false
);

alter table businesses enable row level security;
alter table business_photos enable row level security;

create policy "Public read approved businesses" on businesses for select using (approved = true);
create policy "Public read approved photos" on business_photos for select using (exists (select 1 from businesses b where b.id = business_id and b.approved = true));
create policy "Public submit unapproved businesses" on businesses for insert with check (approved = false);
create policy "Public add photo to pending business" on business_photos for insert with check (exists (select 1 from businesses b where b.id = business_id and b.approved = false));
