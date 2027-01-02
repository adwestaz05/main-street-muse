-- Main & Muse Section C submissions (2027-01-01)
-- Run ONCE in Supabase SQL Editor. Safe to re-run.
-- Supports: /add blank town picker + street address (geocoded client-side,
-- null coords when geocoding fails) + private owner_email, photo provenance
-- on upload, and the /api/submit Pages Function (service role preferred,
-- anon fallback). The private contact email lives in owner_email and is
-- never selected by public pages; the legacy public `email` column is no
-- longer read or written by the site.
begin;

-- 1) Columns the new /add form sends (no-ops if Section A already ran)
alter table businesses add column if not exists address text;
alter table businesses add column if not exists owner_email text;
alter table business_photos add column if not exists photo_source text;
alter table business_photos add column if not exists photo_credit text;
alter table business_photos add column if not exists photo_license text;
-- Geocode failure must still submit: coords stay nullable.
alter table businesses alter column lat drop not null;
alter table businesses alter column lng drop not null;

-- 2) Anon INSERT grants on exactly the submitted columns.
--    (Column-level grants are in force on this project — see the Section A
--    follow-up — so new columns need explicit grants or inserts 401.)
grant insert (
  id, slug, name, description, address, lat, lng, category, special,
  hours, phone, owner_email, website, accessibility_notes, listing_type,
  service_area, town, ref_code, approved,
  accessible, family_friendly, vegetarian, vegan, gluten_free, alcohol,
  happy_hour, music, dancing, outdoor_seating, pet_friendly, wifi,
  parking, gift_cards, reservations, locally_owned
) on public.businesses to anon;

grant insert (business_id, url, is_primary, photo_source, photo_credit, photo_license)
  on public.business_photos to anon;

-- 3) Private email stays private: anon may not read owner_email or the
--    legacy email column. (Public pages no longer select either.)
revoke select (owner_email, email) on public.businesses from anon;

-- 4) Storage: business-photos bucket policies.
--    Upload only into the folder of a still-pending (unapproved) business,
--    matching the path the /add form uses: <business-id>/<timestamp>.<ext>.
--    Public read so approved listing photos render via getPublicUrl.
--    (Create the bucket first if missing: Storage -> New bucket ->
--     name "business-photos", Public bucket ON.)
drop policy if exists "Public upload photo for pending business" on storage.objects;
create policy "Public upload photo for pending business"
  on storage.objects for insert to anon
  with check (
    bucket_id = 'business-photos'
    and exists (
      select 1 from public.businesses b
      where b.id::text = (storage.foldername(name))[1]
        and b.approved = false
    )
  );

drop policy if exists "Public read business photos" on storage.objects;
create policy "Public read business photos"
  on storage.objects for select to anon
  using (bucket_id = 'business-photos');

commit;
-- Verify (expect: columns present, no error):
-- select column_name from information_schema.columns
--  where table_name='businesses' and column_name in ('address','owner_email');
-- select policyname from pg_policies
--  where schemaname='storage' and tablename='objects';
