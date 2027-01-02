// Shared form submission (Section C-15): route through the Cloudflare
// Pages Function /api/submit, which verifies Turnstile (when configured),
// inserts into Supabase (service role when configured, else anon), and
// emails Andrew via Resend (when configured). If the function is not
// reachable at all (local static preview, 404), fall back to the direct
// Supabase insert the site used before — a real error response from the
// function (e.g. Turnstile failure) is surfaced, never bypassed.
export type SubmitKind = 'add' | 'claim' | 'chamber-walkthrough' | 'accessible-hotels' | 'event' | 'review';
export type SubmitResult = { ok: boolean; error?: string; code?: string; emailed?: boolean; viaFallback?: boolean };

let siteKeyPromise: Promise<string | null> | null = null;
export function turnstileSiteKey(): Promise<string | null> {
  if (!siteKeyPromise) {
    siteKeyPromise = fetch('/api/submit')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && typeof d.turnstileSiteKey === 'string' && d.turnstileSiteKey ? d.turnstileSiteKey : null))
      .catch(() => null);
  }
  return siteKeyPromise;
}

export async function submitForm(
  kind: SubmitKind,
  payload: Record<string, unknown>,
  turnstileToken: string,
  fallback: () => Promise<{ error: { message?: string; code?: string } | null }>,
): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind, payload, turnstileToken: turnstileToken || undefined }),
    });
  } catch {
    const { error } = await fallback();
    return error ? { ok: false, error: error.message, code: error.code, viaFallback: true } : { ok: true, viaFallback: true };
  }
  if (res.status === 404 || res.status === 501) {
    const { error } = await fallback();
    return error ? { ok: false, error: error.message, code: error.code, viaFallback: true } : { ok: true, viaFallback: true };
  }
  const data = await res.json().catch(() => ({} as any));
  if (res.ok && data.ok) return { ok: true, emailed: !!data.emailed };
  return { ok: false, error: data.error || 'Submission failed', code: data.code };
}
