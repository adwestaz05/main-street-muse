-- Owner coupon controls (run once in Supabase SQL Editor, after coupons migration)
-- Premium owners control from their edit page: coupon on/off, expiry days, max redemptions.
alter table businesses add column if not exists coupon_enabled boolean not null default true;
alter table businesses add column if not exists coupon_expires_days int not null default 7
  check (coupon_expires_days between 1 and 90);
alter table businesses add column if not exists coupon_max_redemptions int
  check (coupon_max_redemptions is null or coupon_max_redemptions > 0);

create or replace function issue_coupon(p_slug text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare b businesses%rowtype; v_code text; v_exp timestamptz; i int; v_redeemed bigint;
begin
  select * into b from businesses where slug = p_slug and approved = true;
  if not found or b.special is null or btrim(b.special) = '' then
    return jsonb_build_object('error', 'no_special');
  end if;
  if b.coupon_enabled = false then
    return jsonb_build_object('error', 'coupon_off');
  end if;
  if b.coupon_max_redemptions is not null then
    select count(*) into v_redeemed from coupon_redemptions
    where business_id = b.id and redeemed_at is not null;
    if v_redeemed >= b.coupon_max_redemptions then
      return jsonb_build_object('error', 'sold_out');
    end if;
  end if;
  for i in 1..10 loop
    v_code := 'MSM-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    begin
      insert into coupon_redemptions (business_id, code, special_snapshot, expires_at)
      values (b.id, v_code, b.special, now() + make_interval(days => b.coupon_expires_days))
      returning expires_at into v_exp;
      return jsonb_build_object('code', v_code, 'special', b.special,
        'business', b.name, 'expires_at', v_exp);
    exception when unique_violation then
      continue;
    end;
  end loop;
  return jsonb_build_object('error', 'try_again');
end $$;
grant execute on function issue_coupon(text) to anon;

-- Owner edit RPC: same as premium migration, plus coupon controls
create or replace function update_business_page(p_slug text, p_token text, p_fields jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare b businesses%rowtype;
begin
  select * into b from businesses where slug = p_slug;
  if not found or b.tier <> 'premium' or b.edit_token_hash is null
     or crypt(p_token, b.edit_token_hash) <> b.edit_token_hash then
    return false;
  end if;
  update businesses set
    description = coalesce(p_fields->>'description', description),
    story = coalesce(p_fields->>'story', story),
    special = coalesce(p_fields->>'special', special),
    hours = coalesce(p_fields->>'hours', hours),
    phone = coalesce(p_fields->>'phone', phone),
    email = coalesce(p_fields->>'email', email),
    website = coalesce(p_fields->>'website', website),
    accessibility_notes = coalesce(p_fields->>'accessibility_notes', accessibility_notes),
    accessible = coalesce((p_fields->>'accessible')::boolean, accessible),
    menu_items = coalesce(p_fields->'menu_items', menu_items),
    coupon_enabled = coalesce((p_fields->>'coupon_enabled')::boolean, coupon_enabled),
    coupon_expires_days = coalesce(
      least(90, greatest(1, nullif(p_fields->>'coupon_expires_days','')::int)), coupon_expires_days),
    coupon_max_redemptions = case when p_fields ? 'coupon_max_redemptions'
      then nullif(p_fields->>'coupon_max_redemptions','')::int
      else coupon_max_redemptions end
  where id = b.id;
  if p_fields->>'photo_url' is not null and p_fields->>'photo_url' like 'https://%' then
    insert into business_photos (business_id, url, is_primary) values (b.id, p_fields->>'photo_url', false);
  end if;
  return true;
end $$;
grant execute on function update_business_page(text, text, jsonb) to anon;
