import { supabase } from './supabase';

// Aggregate page-view tracking: business pages, deals board, town pages.
// No PII, no cookies, no fingerprinting — one row per page view with only
// page_type, slug, town, and an optional sanitized ?source=/?utm_source=
// tag (e.g. source=qr-window, source=chamber). Counts feed the monthly
// chamber/Premium report via the page_view_counts RPC (aggregate only;
// the page_views table itself is insert-only for anon, no select).
//
// Fails silent by design: until Andrew runs view-tracking.sql in Supabase
// the insert errors and is ignored — the page never notices.

export type PageViewType = 'business' | 'deals' | 'town';

// One view per page per load, even if an effect re-runs.
const sent = new Set<string>();

function sourceTag(): string | null {
  try {
    const q = new URLSearchParams(window.location.search);
    const raw = (q.get('source') || q.get('utm_source') || '').toLowerCase();
    return /^[a-z0-9_-]{1,40}$/.test(raw) ? raw : null;
  } catch { return null; }
}

export function trackPageView(pageType: PageViewType, slug: string, town?: string | null): void {
  try {
    if (typeof window === 'undefined' || !slug) return;
    // Don't count our own previews/demos or automated browsers.
    const q = new URLSearchParams(window.location.search);
    if (q.has('preview') || (navigator as any).webdriver) return;
    const key = `${pageType}:${slug}`;
    if (sent.has(key)) return;
    sent.add(key);
    // Fire-and-forget; errors (incl. table not created yet) are swallowed.
    supabase.from('page_views')
      .insert({ page_type: pageType, slug, town: town || null, source: sourceTag() })
      .then(() => { /* aggregate only — nothing to do with the result */ }, () => { /* silent */ });
  } catch { /* silent — tracking must never break a page */ }
}
