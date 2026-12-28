-- Multi-town support (run once in Supabase SQL Editor)
-- Existing businesses become Galena; new towns seed with their own slug.
alter table businesses add column if not exists town text not null default 'galena';
create index if not exists businesses_town_idx on businesses (town);
