// POST /api/approve-claim  { slug, ownerEmail }  header: x-admin-token
// Generates the owner's edit code automatically, activates premium, and
// emails the code if Resend is configured. Env needed in Cloudflare Pages:
//   ADMIN_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//   optional: RESEND_API_KEY, MAIL_FROM
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}
function makeCode() {
  const words = ['maple','river','brick','copper','harbor','willow','summit','meadow','lantern','prairie'];
  const pick = () => words[crypto.getRandomValues(new Uint32Array(1))[0] % words.length];
  const num = 1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
  return `${pick()}-${pick()}-${num}`;
}
export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.ADMIN_TOKEN || request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return json({ error: 'unauthorized' }, 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Supabase service env not configured' }, 500);
  const { slug, ownerEmail } = await request.json().catch(() => ({}));
  if (!slug || !ownerEmail) return json({ error: 'slug and ownerEmail required' }, 400);

  const code = makeCode();
  // apikey header only: works with both sb_secret_ keys and legacy service_role JWTs
  const headers = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    'content-type': 'application/json',
  };
  // set_edit_code(slug, code, owner_email): hashes with pgcrypto, sets tier=premium.
  const rpc = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/set_edit_code`, {
    method: 'POST', headers, body: JSON.stringify({ p_slug: slug, p_code: code, p_owner_email: ownerEmail }),
  });
  if (!rpc.ok) return json({ error: 'Could not activate — has the premium migration run?', detail: await rpc.text() }, 502);
  const ok = await rpc.json();
  if (ok !== true) return json({ error: 'Business not found' }, 404);

  let emailed = false;
  if (env.RESEND_API_KEY && env.MAIL_FROM) {
    const mail = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM, to: [ownerEmail],
        subject: 'Your Main Street Muse premium page is live',
        text: `Welcome to Main Street Muse premium!\n\nYour page: https://main-street-muse.pages.dev/business/${slug}\nEdit it anytime: https://main-street-muse.pages.dev/edit/${slug}\nYour owner edit code: ${code}\n\nKeep the code private — anyone with it can edit your page.`,
      }),
    });
    emailed = mail.ok;
  }
  return json({ ok: true, slug, editCode: code, emailed });
}
