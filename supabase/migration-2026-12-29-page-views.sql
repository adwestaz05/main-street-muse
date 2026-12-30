-- Main & Muse — page-view tracking (aggregate only, no PII, no cookies)
-- Run once in Supabase SQL Editor. Until this runs, the site's view
-- inserts fail silently and pages are unaffected.
--
-- What gets recorded per view: page_type (business|deals|town), slug,
-- town, optional sanitized ?source= tag, timestamp. Nothing about the
-- visitor. Anon can INSERT only — no select, update, or delete — so the
-- raw rows are readable only by you (dashboard / service role). Reports
-- read monthly totals through page_view_counts(), which returns counts
-- only, never rows.

create table if not exists public.page_views (
  id         bigint generated always as identity primary key,
  page_type  text not null check (page_type in ('business', 'deals', 'town')),
  slug       text not null check (char_length(slug) between 1 and 120),
  town       text check (town is null or char_length(town) <= 60),
  source     text check (source is null or source ~ '^[a-z0-9_-]{1,40}$'),
  created_at timestamptz not null default now()
);

create index if not exists page_views_town_created_idx
  on public.page_views (town, created_at);
create index if not exists page_views_type_slug_created_idx
  on public.page_views (page_type, slug, created_at);

alter table public.page_views enable row level security;

-- Insert-only for the public anon key. Deliberately NO select policy.
drop policy if exists "Anon insert page views" on public.page_views;
create policy "Anon insert page views"
  on public.page_views for insert
  to anon, authenticated
  with check (true);

-- Monthly aggregate counts for one town (used by the monthly report
-- generator with the anon key). SECURITY DEFINER so it can count rows
-- anon cannot read; returns totals per page only.
create or replace function public.page_view_counts(p_town text, p_month text)
returns table (page_type text, slug text, views bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if p_month !~ '^[0-9]{4}-[0-9]{2}$' then
    return;
  end if;
  return query
    select pv.page_type, pv.slug, count(*)::bigint
    from public.page_views pv
    where pv.town = p_town
      and pv.created_at >= (p_month || '-01')::timestamptz
      and pv.created_at <  ((p_month || '-01')::date + interval '1 month')::timestamptz
    group by pv.page_type, pv.slug
    order by count(*) desc;
end;
$$;

revoke all on function public.page_view_counts(text, text) from public;
grant execute on function public.page_view_counts(text, text) to anon, authenticated;

-- Quick check after running (should return 0 rows, not an error):
-- select * from public.page_view_counts('galena', to_char(now(), 'YYYY-MM'));
