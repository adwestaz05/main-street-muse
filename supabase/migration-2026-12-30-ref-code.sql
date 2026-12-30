-- Sales-rep ref capture (Jerry Hash JERRYHASH): run once in Supabase SQL editor.
-- Code retries without ref_code until this runs, so order vs deploy is safe.
alter table business_claims add column if not exists ref_code text;
alter table businesses add column if not exists ref_code text;
create index if not exists idx_business_claims_ref_code on business_claims (ref_code);
create index if not exists idx_businesses_ref_code on businesses (ref_code);
