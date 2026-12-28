-- Service providers + multi-town (run once in Supabase SQL Editor)
-- Trades without storefronts: listing_type='service', service_area text,
-- lat/lng optional. Existing businesses become Galena storefronts.
alter table businesses add column if not exists town text not null default 'galena';
create index if not exists businesses_town_idx on businesses (town);
alter table businesses add column if not exists listing_type text not null default 'storefront'
  check (listing_type in ('storefront','service'));
alter table businesses add column if not exists service_area text;
alter table businesses alter column lat drop not null;
alter table businesses alter column lng drop not null;
