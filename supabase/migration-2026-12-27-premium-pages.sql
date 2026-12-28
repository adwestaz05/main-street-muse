-- Main Street Muse premium pages (run once in Supabase SQL editor, after moderation migration)
create extension if not exists pgcrypto;
alter table businesses add column if not exists tier text not null default 'free' check (tier in ('free','premium'));
alter table businesses add column if not exists story text;
alter table businesses add column if not exists menu_items jsonb not null default '[]'::jsonb;
alter table businesses add column if not exists owner_email text;
alter table businesses add column if not exists edit_token_hash text;

create table if not exists business_claims (
  id uuid primary key default gen_random_uuid(),
  business_slug text not null,
  name text not null, email text not null, phone text, message text,
  status text not null default 'new',
  created_at timestamptz default now()
);
alter table business_claims enable row level security;
drop policy if exists "Public submit claims" on business_claims;
create policy "Public submit claims" on business_claims for insert with check (true);
-- no public select: claims (with emails) are visible only in the Supabase dashboard

-- Owner editing: edit code checked against bcrypt hash inside a security-definer function.
-- Activate a premium shop (pick a code, send it to the owner privately):
--   update businesses set tier='premium', owner_email='owner@example.com',
--     edit_token_hash = crypt('THEIR-EDIT-CODE', gen_salt('bf')) where slug='shop-slug';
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
    menu_items = coalesce(p_fields->'menu_items', menu_items)
  where id = b.id;
  if p_fields->>'photo_url' is not null and p_fields->>'photo_url' like 'https://%' then
    insert into business_photos (business_id, url, is_primary) values (b.id, p_fields->>'photo_url', false);
  end if;
  return true;
end $$;
grant execute on function update_business_page(text, text, jsonb) to anon;

-- Reviews (native, moderated: approved=false until Andrew flips it in dashboard)
create table if not exists business_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  name text not null, stars int not null check (stars between 1 and 5),
  text text not null, approved boolean not null default false,
  created_at timestamptz default now()
);
alter table business_reviews enable row level security;
drop policy if exists "Public read approved reviews" on business_reviews;
drop policy if exists "Public submit reviews" on business_reviews;
create policy "Public read approved reviews" on business_reviews for select using (approved = true);
create policy "Public submit reviews" on business_reviews for insert with check (approved = false);

-- Automatic edit-code generation support (called by /api/approve-claim with service role)
create or replace function set_edit_code(p_slug text, p_code text, p_owner_email text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update businesses set tier = 'premium', owner_email = p_owner_email,
    edit_token_hash = crypt(p_code, gen_salt('bf'))
  where slug = p_slug;
  return found;
end $$;
revoke execute on function set_edit_code(text, text, text) from anon, authenticated;
