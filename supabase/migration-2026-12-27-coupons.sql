-- Main Street Muse coupon redemption (run once in Supabase SQL Editor)
-- Visitor gets a one-time code + QR for a shop's special; staff scans the QR
-- (or types the code at /redeem) to redeem exactly once. Counts = foot-traffic proof.
create table if not exists coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  code text not null unique,
  special_snapshot text,
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  redeemed_at timestamptz
);
alter table coupon_redemptions enable row level security;
-- no public policies: all access goes through the security-definer RPCs below

create or replace function issue_coupon(p_slug text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare b businesses%rowtype; v_code text; v_exp timestamptz; i int;
begin
  select * into b from businesses where slug = p_slug and approved = true;
  if not found or b.special is null or btrim(b.special) = '' then
    return jsonb_build_object('error', 'no_special');
  end if;
  for i in 1..10 loop
    v_code := 'MSM-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    begin
      insert into coupon_redemptions (business_id, code, special_snapshot)
      values (b.id, v_code, b.special) returning expires_at into v_exp;
      return jsonb_build_object('code', v_code, 'special', b.special,
        'business', b.name, 'expires_at', v_exp);
    exception when unique_violation then
      continue;
    end;
  end loop;
  return jsonb_build_object('error', 'try_again');
end $$;
grant execute on function issue_coupon(text) to anon;

create or replace function check_coupon(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c coupon_redemptions%rowtype; v_name text;
begin
  select * into c from coupon_redemptions where code = upper(btrim(p_code));
  if not found then return jsonb_build_object('status', 'invalid'); end if;
  select name into v_name from businesses where id = c.business_id;
  return jsonb_build_object(
    'status', case when c.redeemed_at is not null then 'redeemed'
                   when c.expires_at < now() then 'expired' else 'valid' end,
    'business', v_name, 'special', c.special_snapshot,
    'expires_at', c.expires_at, 'redeemed_at', c.redeemed_at);
end $$;
grant execute on function check_coupon(text) to anon;

create or replace function redeem_coupon(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c coupon_redemptions%rowtype; v_name text;
begin
  update coupon_redemptions set redeemed_at = now()
  where code = upper(btrim(p_code)) and redeemed_at is null and expires_at >= now()
  returning * into c;
  if found then
    select name into v_name from businesses where id = c.business_id;
    return jsonb_build_object('status', 'redeemed_now', 'business', v_name,
      'special', c.special_snapshot, 'redeemed_at', c.redeemed_at);
  end if;
  -- not redeemable: report why (already used / expired / unknown)
  return check_coupon(p_code);
end $$;
grant execute on function redeem_coupon(text) to anon;

-- Aggregate counts only (no codes): foot-traffic proof for shops/chamber
create or replace function coupon_stats()
returns table (business text, slug text, issued bigint, redeemed bigint)
language sql security definer set search_path = public as $$
  select b.name, b.slug, count(c.id), count(c.redeemed_at)
  from businesses b left join coupon_redemptions c on c.business_id = b.id
  where b.approved = true
  group by b.name, b.slug order by count(c.redeemed_at) desc, b.name;
$$;
grant execute on function coupon_stats() to anon;
