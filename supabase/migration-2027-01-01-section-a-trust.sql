-- Main & Muse Section A TRUST (2027-01-01 audit)
-- Run ONCE in Supabase SQL Editor. Backups are created first; nothing is
-- hard-deleted except unlicensed photo rows + test/unclaimed coupons
-- (both backed up). Businesses are unpublished, never deleted.
begin;

-- 0) Backups (skip if already created by an earlier run)
create table if not exists backup_20270101_businesses as table businesses;
create table if not exists backup_20270101_business_photos as table business_photos;
create table if not exists backup_20270101_coupon_redemptions as table coupon_redemptions;

-- 1) New provenance columns
alter table businesses add column if not exists access_source text;
alter table businesses add column if not exists access_checked_at date;
alter table businesses add column if not exists address text;
alter table business_photos add column if not exists photo_source text;
alter table business_photos add column if not exists photo_credit text;
alter table business_photos add column if not exists photo_license text;

-- 2) Coupons: default OFF; only claimed owners may enable
alter table businesses alter column coupon_enabled set default false;
update businesses set coupon_enabled = false
 where owner_email is null or edit_token_hash is null;

-- 3) Remove the five seeded specials
update businesses set special = null, special_photo_url = null, coupon_enabled = false
 where slug in ('galena-cellars','fried-green-tomatoes','galena-candle-co',
                'galena-coffee-co','main-street-antiques');

-- Clear test / unclaimed coupons (backed up above)
delete from coupon_redemptions c using businesses b
 where b.id = c.business_id
   and (b.owner_email is null or b.edit_token_hash is null
        or b.slug in ('galena-cellars','fried-green-tomatoes','galena-candle-co',
                      'galena-coffee-co','main-street-antiques'));

-- 4) Unpublish unverified Galena rows; rename Candle (old slug 301s in _redirects)
update businesses set approved = false, coupon_enabled = false, special = null
 where slug in ('galena-coffee-co','main-street-antiques');
update businesses set name = 'Galena Candle & Bath Co', slug = 'galena-candle-and-bath-co',
  address = '114 N Main St, Galena, IL', phone = '815-777-3060',
  website = 'https://www.galenacandle.com', hours = null,
  lat = 42.416354, lng = -90.428280
 where slug = 'galena-candle-co';

-- 5) Galena corrections from official sources, checked 2027-01-01
--    (Census geocoder pins; hours left null where unverified)
update businesses set address='235 N Main St, Galena, IL', phone='815-776-9990',
 website='https://www.durtygurtsburgerjoynt.com',
 hours='Mon-Tue, Thu-Sat 11am-8pm; Sun 11am-4pm; closed Wed',
 lat=42.416944, lng=-90.426522 where slug='durty-gurts';
update businesses set address='213 N Main St, Galena, IL', phone='815-777-3938',
 website='https://www.friedgreen.com',
 hours='Dinner: Tue-Thu & Sun 4-8:30pm; Fri 4-9pm; Sat 3-9:30pm',
 description='Upscale Italian, steak and seafood dinner house on Main Street — hand-cut steaks, fresh scallops, homemade lasagna.',
 lat=42.416834, lng=-90.426779 where slug='fried-green-tomatoes';
update businesses set address='111 N Main St, Galena, IL', phone='815-777-3330',
 website='https://galenacellars.com',
 hours='Tasting room: Sun 10am-5pm; Mon-Tue & Thu 11am-5pm; Wed closed; Fri 12-8pm; Sat 10am-8pm (bar Sat 2-9pm)',
 lat=42.416240, lng=-90.428239 where slug='galena-cellars';
update businesses set address='311 S Main St, Galena, IL', phone='815-777-9625',
 website='https://galenagarlic.com',
 hours='Mon-Fri 10am-5pm; Sat 10am-6pm; Sun 10am-5pm',
 lat=42.414249, lng=-90.430304 where slug='galena-garlic-co';
update businesses set address='118 N Main St, Galena, IL', phone='815-776-0504',
 website='https://www.galenaroasterscoffeeshop.com',
 hours='Mon-Thu & Sun 6:30am-4pm; Fri-Sat 6:30am-6pm',
 lat=42.416368, lng=-90.428246 where slug='galena-roasters';
update businesses set address='309 S Main St, Galena, IL', phone='815-776-0723',
 website='https://www.kaladiscoffee.com',
 hours='Mon-Thu 7:30am-5pm; Fri 7:30am-6pm; Sat 7:30am-7pm; Sun 8am-5pm',
 lat=42.414255, lng=-90.430302 where slug='kaladis-coffee';
update businesses set address='201 N Main St, Galena, IL', phone='815-777-0393',
 website='https://logcabingalena.com', hours='Wed-Sun from 4pm; closed Mon-Tue',
 lat=42.416774, lng=-90.426919 where slug='log-cabin-steakhouse';

-- 6) Clear unsourced accessibility + amenity facts (no source on record)
update businesses set accessible = null, accessibility_notes = null,
  family_friendly=false, vegetarian=false, vegan=false, gluten_free=false,
  alcohol=false, happy_hour=false, music=false, dancing=false,
  outdoor_seating=false, pet_friendly=false, wifi=false, parking=false,
  gift_cards=false, reservations=false, locally_owned=false
 where access_source is null;

-- 7) Remove unlicensed named-business photos (backed up above).
--    UI shows branded category placeholder until source+license recorded.
delete from business_photos where photo_source is null or photo_license is null;

-- 8) issue_coupon: claimed + owner-enabled only
create or replace function issue_coupon(p_slug text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare b businesses%rowtype; v_code text; v_exp timestamptz; i int; v_redeemed bigint;
begin
  select * into b from businesses where slug = p_slug and approved = true;
  if not found or b.special is null or btrim(b.special) = '' then
    return jsonb_build_object('error','no_special');
  end if;
  if b.owner_email is null or b.edit_token_hash is null or b.coupon_enabled is not true then
    return jsonb_build_object('error','coupon_off');
  end if;
  if b.coupon_max_redemptions is not null then
    select count(*) into v_redeemed from coupon_redemptions
     where business_id=b.id and redeemed_at is not null;
    if v_redeemed >= b.coupon_max_redemptions then
      return jsonb_build_object('error','sold_out');
    end if;
  end if;
  for i in 1..10 loop
    v_code := 'MSM-' || upper(substr(md5(gen_random_uuid()::text),1,6));
    begin
      insert into coupon_redemptions (business_id, code, special_snapshot, expires_at)
      values (b.id, v_code, b.special, now() + make_interval(days => coalesce(b.coupon_expires_days,7)))
      returning expires_at into v_exp;
      return jsonb_build_object('code',v_code,'special',b.special,'business',b.name,'expires_at',v_exp);
    exception when unique_violation then continue;
    end;
  end loop;
  return jsonb_build_object('error','try_again');
end $$;
grant execute on function issue_coupon(text) to anon;

-- 9) coupon_stats: town-filtered + private (service_role only)
drop function if exists coupon_stats();
create or replace function coupon_stats(p_town text default null)
returns table (business text, slug text, town text, issued bigint, redeemed bigint)
language sql security definer set search_path = public as $$
  select b.name, b.slug, b.town, count(c.id), count(c.redeemed_at)
  from businesses b left join coupon_redemptions c on c.business_id = b.id
  where b.approved = true and (p_town is null or b.town = p_town)
  group by b.name, b.slug, b.town
  order by count(c.redeemed_at) desc, b.name;
$$;
revoke execute on function coupon_stats(text) from public, anon, authenticated;
grant execute on function coupon_stats(text) to service_role;

commit;
-- Verify (run after, expect 0 / 0 / 0):
-- select count(*) from businesses where slug in ('galena-coffee-co','main-street-antiques') and approved;
-- select count(*) from businesses where special is not null and owner_email is null;
-- select count(*) from business_photos where photo_license is null;
