// Generates public/sitemap.xml + robots.txt for canonical https://mainandmuse.com
// Towns parsed from src/lib/towns.ts; businesses fetched from Supabase REST (anon key, public).
const fs = require('fs'); const path = require('path');
const BASE = 'https://mainandmuse.com';
const root = path.join(__dirname, '..');
async function main() {
  const townsSrc = fs.readFileSync(path.join(root, 'src/lib/towns.ts'), 'utf8');
  const towns = [...townsSrc.matchAll(/^\s{4}slug: '([a-z0-9-]+)',$/gm)].map(m => m[1]);
  const supa = fs.readFileSync(path.join(root, 'src/lib/supabase.ts'), 'utf8');
  const url = (supa.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0];
  const key = (supa.match(/eyJ[A-Za-z0-9._-]+/) || [])[0];
  let biz = [];
  if (url && key) {
    try {
      const r = await fetch(`${url}/rest/v1/businesses?select=slug,approved&approved=neq.false&limit=5000`,
        { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      if (r.ok) biz = (await r.json()).map(b => b.slug).filter(Boolean);
    } catch (e) { console.warn('sitemap: business fetch failed, static only', e.message); }
  }
  const paths = ['/', '/map/', '/deals/', '/plan/', '/pricing/', '/chambers/', '/services/', '/churches/', '/example/', '/about/', '/contact/', '/privacy/', '/terms/', '/coupon-guide/', '/accessible-hotels/', '/museville/',
    ...towns.map(t => `/town/${t}/`), ...towns.map(t => `/deals/${t}/`), ...biz.map(s => `/business/${s}/`)];
  const lastmod = new Date().toISOString().slice(0, 10); // build date
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    [...new Set(paths)].map(p => `  <url><loc>${BASE}${p}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n';
  fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
  // Explicit Allow groups for AI search / answer-engine crawlers (a bot that
  // matches its own group ignores the * group, so disallows repeat per group).
  const disallows = 'Allow: /\nDisallow: /admin/\nDisallow: /edit/\nDisallow: /redeem/\n';
  // Brave Search has no documented differentiated UA and follows Googlebot
  // rules, so Googlebot is listed explicitly; Bravebot is the UA seen in
  // logs, listed too so the allow is explicit either way. DuckDuckBot is
  // DuckDuckGo's search crawler (DuckAssistBot is its AI-answer fetcher).
  const aiBots = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'Googlebot', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Meta-ExternalAgent', 'Amazonbot', 'YouBot', 'DuckDuckBot', 'DuckAssistBot', 'Bravebot', 'cohere-ai', 'MistralAI-User', 'Bingbot'];
  fs.writeFileSync(path.join(root, 'public/robots.txt'),
    `User-agent: *\n${disallows}\n` +
    aiBots.map(b => `User-agent: ${b}\n${disallows}`).join('\n') +
    `\nSitemap: ${BASE}/sitemap.xml\n`);
  console.log(`sitemap: ${paths.length} urls (${towns.length} towns, ${biz.length} businesses)`);
}
main();
