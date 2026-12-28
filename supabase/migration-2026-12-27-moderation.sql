-- Main Street Muse moderation + schema-drift fix (run once in Supabase SQL editor)
-- Adds approval gate: public submissions land unapproved and stay off the map
-- until Andrew flips approved=true in the Supabase table editor.
alter table businesses add column if not exists phone text;
alter table businesses add column if not exists email text;
alter table businesses add column if not exists website text;
alter table businesses add column if not exists approved boolean not null default false;
update businesses set approved = true where approved = false; -- grandfather existing listings

drop policy if exists "Public read businesses" on businesses;
drop policy if exists "Public insert businesses" on businesses;
create policy "Public read approved businesses" on businesses for select using (approved = true);
create policy "Public submit unapproved businesses" on businesses for insert with check (approved = false);

drop policy if exists "Public read photos" on business_photos;
drop policy if exists "Public insert photos" on business_photos;
create policy "Public read approved photos" on business_photos for select
  using (exists (select 1 from businesses b where b.id = business_id and b.approved = true));
create policy "Public add photo to pending business" on business_photos for insert
  with check (exists (select 1 from businesses b where b.id = business_id and b.approved = false));
