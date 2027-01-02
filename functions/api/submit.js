// POST /api/submit  { kind, payload, turnstileToken }
// GET  /api/submit  -> { ok, turnstileSiteKey, turnstileConfigured, emailConfigured }
//
// Section C-15: every public submission (add / claim / chamber
// walkthrough / accessible-hotels / town event / business review) routes through here so
// Andrew gets an email for each one and bots face Turnstile.
// Env (Cloudflare Pages > Settings > Variables and secrets):
//   TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY   (optional; no keys = no check)
//   RESEND_API_KEY, MAIL_FROM                  (optional; no keys = no email)
//   SUBMISSION_NOTIFY_EMAIL                    (optional; default contact@mainandmuse.com)
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY    (preferred insert identity)
//   SUPABASE_ANON_KEY                          (optional; public anon key is the fallback)
// Nothing here is required: with no env set the function still inserts
// with the public anon key (same as the old direct browser insert) and
// simply skips Turnstile + email. See docs/STRIPE-AND-FORMS-SETUP.md.
const PUBLIC_SUPABASE_URL = 'https://emaiclyptntlpgdpolzu.supabase.co';
// Public anon key — already shipped in the browser bundle (src/lib/supabase.ts).
const PUBLIC_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtYWljbHlwdG50bHBnZHBvbHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNTE4MDEsImV4cCI6MjExMzcyNzgwMX0.ULHAAguTJwfqgDzO_5Z3bivTu6Yp0FnS4blrGmAF4vc';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AMENITY_KEYS = ['accessible', 'family_friendly', 'vegetarian', 'vegan', 'gluten_free', 'alcohol', 'happy_hour', 'music', 'dancing', 'outdoor_seating', 'pet_friendly', 'wifi', 'parking', 'gift_cards', 'reservations', 'locally_owned'];

// Allowlisted columns per kind — never insert arbitrary client fields.
const KINDS = {
  add: {
    table: 'businesses',
    label: 'New business listing',
    fields: ['id', 'slug', 'name', 'description', 'address', 'lat', 'lng', 'category', 'special', 'hours', 'phone', 'owner_email', 'website', 'accessibility_notes', 'listing_type', 'service_area', 'town', 'ref_code', ...AMENITY_KEYS],
    force: { approved: false },
    required: ['name', 'slug', 'town', 'owner_email'],
  },
  claim: {
    table: 'business_claims',
    label: 'Listing claim',
    fields: ['business_slug', 'name', 'email', 'phone', 'message', 'ref_code'],
    required: ['business_slug', 'name', 'email'],
  },
  'chamber-walkthrough': {
    table: 'business_claims',
    label: 'Chamber walkthrough request',
    fields: ['business_slug', 'name', 'email', 'phone', 'message', 'ref_code'],
    required: ['name', 'email'],
  },
  'accessible-hotels': {
    table: 'business_claims',
    label: 'Accessible-hotels submission',
    fields: ['business_slug', 'name', 'email', 'phone', 'message'],
    required: ['name', 'email'],
  },
  review: {
    table: 'business_reviews',
    label: 'New business review',
    fields: ['business_id', 'name', 'stars', 'text'],
    force: { approved: false },
    required: ['business_id', 'name', 'stars', 'text'],
  },
  event: {
    table: 'town_events',
    label: 'Town event submission',
    fields: ['title', 'event_date', 'event_time', 'location', 'description', 'submitted_by', 'town'],
    force: { approved: false },
    required: ['title', 'town'],
  },
};

function pick(payload, fields) {
  const out = {};
  for (const f of fields) if (payload[f] !== undefined) out[f] = payload[f];
  return out;
}

export async function onRequestGet(context) {
  const { env } = context;
  return json({
    ok: true,
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null,
    turnstileConfigured: !!env.TURNSTILE_SECRET_KEY,
    emailConfigured: !!(env.RESEND_API_KEY && env.MAIL_FROM),
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const body = await request.json().catch(() => ({}));
  const kind = KINDS[body.kind];
  if (!kind) return json({ error: 'Unknown submission kind' }, 400);
  const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};

  // Turnstile: enforced only when the secret is configured.
  if (env.TURNSTILE_SECRET_KEY) {
    if (!body.turnstileToken) return json({ error: 'Please complete the human check and try again.' }, 400);
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: body.turnstileToken,
        remoteip: request.headers.get('cf-connecting-ip') || '',
      }),
    }).catch(() => null);
    const verdict = verify ? await verify.json().catch(() => ({})) : {};
    if (!verdict.success) return json({ error: 'Human check failed — please try again.' }, 400);
  }

  const row = { ...pick(payload, kind.fields), ...(kind.force || {}) };
  for (const f of kind.required) {
    if (row[f] === undefined || row[f] === null || String(row[f]).trim() === '') {
      return json({ error: `Missing required field: ${f}` }, 400);
    }
  }
  if (body.kind === 'review') {
    row.stars = Number(row.stars);
    if (!Number.isInteger(row.stars) || row.stars < 1 || row.stars > 5) return json({ error: 'Please choose a star rating from 1 to 5.' }, 400);
    row.name = String(row.name).trim().slice(0, 80);
    row.text = String(row.text).trim().slice(0, 2000);
    if (!row.name || !row.text) return json({ error: 'Please add your name and review.' }, 400);
  }
  const submitterEmail = row.owner_email || row.email || '';
  if (submitterEmail && !EMAIL_RE.test(submitterEmail)) return json({ error: 'That email address looks invalid.' }, 400);
  if (row.town && !/^[a-z0-9-]{2,60}$/.test(row.town)) return json({ error: 'Unknown town.' }, 400);

  const supabaseUrl = env.SUPABASE_URL || PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || PUBLIC_ANON_KEY;
  // apikey header only: works with sb_secret_ keys, legacy service_role
  // JWTs, and the anon key (same pattern as approve-claim.js).
  const insert = await fetch(`${supabaseUrl}/rest/v1/${kind.table}`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(row),
  }).catch(() => null);
  if (!insert) return json({ error: 'Could not reach the database — please try again.' }, 502);
  if (!insert.ok) {
    const detail = await insert.text().catch(() => '');
    let code;
    try { code = JSON.parse(detail).code; } catch { /* plain text */ }
    return json({ error: 'Could not save your submission.', code, detail: detail.slice(0, 300) }, insert.status === 409 ? 409 : 502);
  }

  // Email Andrew. A mail failure never loses the saved submission.
  let emailed = false;
  if (env.RESEND_API_KEY && env.MAIL_FROM) {
    const lines = Object.entries({ ...(payload.business_name ? { business: payload.business_name } : {}), ...(payload.business_slug ? { business_slug: payload.business_slug } : {}), ...row })
      .filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== false)
      .map(([k, v]) => `${k}: ${v}`);
    const mail = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [env.SUBMISSION_NOTIFY_EMAIL || 'contact@mainandmuse.com'],
        ...(EMAIL_RE.test(submitterEmail) ? { reply_to: submitterEmail } : {}),
        subject: `[Main & Muse] ${kind.label}: ${payload.business_name || row.name || row.title || row.business_slug || ''}${row.town ? ` (${row.town})` : ''}`,
        text: `${kind.label} received on mainandmuse.com.\n\n${lines.join('\n')}\n\nReview it in Supabase (${kind.table}) — new listings/events stay unapproved until you flip approved=true.`,
      }),
    }).catch(() => null);
    emailed = !!(mail && mail.ok);
  }

  return json({ ok: true, kind: body.kind, emailed });
}
