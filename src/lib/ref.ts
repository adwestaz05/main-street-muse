// Sales-rep ref capture: first-touch ?ref=CODE, kept 90 days in localStorage.
// Stored with claim/add submissions as ref_code (see supabase/migration-2026-12-30-ref-code.sql).
const KEY = 'fw_ref';
const MAX_AGE_MS = 90 * 864e5;

export function captureRef(): void {
  try {
    const now = Date.now();
    let cur: { code: string; ts: number } | null = null;
    try { cur = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* ignore */ }
    if (cur && now - cur.ts > MAX_AGE_MS) { cur = null; localStorage.removeItem(KEY); }
    const r = (new URLSearchParams(window.location.search).get('ref') || '').trim().toUpperCase();
    if (r && /^[A-Z0-9-]{2,40}$/.test(r) && !cur) {
      localStorage.setItem(KEY, JSON.stringify({ code: r, ts: now }));
    }
  } catch { /* capture must never break a page */ }
}

export function getRef(): string | null {
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!cur || Date.now() - cur.ts > MAX_AGE_MS) return null;
    return /^[A-Z0-9-]{2,40}$/.test(cur.code) ? cur.code : null;
  } catch { return null; }
}
