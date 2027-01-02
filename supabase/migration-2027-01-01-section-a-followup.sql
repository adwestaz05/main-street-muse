-- Main & Muse Section A follow-up (2027-01-01, Andrew's decisions)
-- Run ONCE in Supabase SQL Editor. Safe to re-run.
begin;

-- 1) New provenance columns exist but anon lacks column SELECT grants
--    (verified 2027-01-01: access_source/access_checked_at/address -> 401).
--    Grant read on these three public columns only. Owner columns stay denied.
grant select (access_source, access_checked_at, address)
  on public.businesses to anon;

-- 2) Fried Green Tomatoes Monday: shop's own posts say open 7 days /
--    open Mondays at 4pm (Oct + Jul posts, newer than the OpenTable
--    listing that omits Monday). Add Monday at the Sun-Thu dinner hours.
update businesses
   set hours = 'Dinner: Mon-Thu & Sun 4-8:30pm; Fri 4-9pm; Sat 3-9:30pm'
 where slug = 'fried-green-tomatoes';

-- 3) Durty Gurt's winter closure, per shop's own Dec 9, 2026 post:
--    closing Jan 3, reopening Monday Mar 15, regular hours resume.
--    NOTE: remove the winter-break clause after Mar 15, 2027.
update businesses
   set hours = 'Mon-Tue, Thu-Sat 11am-8pm; Sun 11am-4pm; closed Wed. Winter break: closed Jan 3-Mar 14, reopening Mar 15 (per shop)'
 where slug = 'durty-gurts';

-- 4) Galena Candle & Bath Co hours stay blank until owner confirms
--    (already null; asserted here so a re-run can't drift).
update businesses set hours = null where slug = 'galena-candle-and-bath-co';

commit;
-- Verify (expect 0 / 0 / 0):
-- select count(*) from businesses where slug in ('galena-coffee-co','main-street-antiques') and approved;
-- select count(*) from businesses where special is not null and owner_email is null;
-- select count(*) from business_photos where photo_license is null;
