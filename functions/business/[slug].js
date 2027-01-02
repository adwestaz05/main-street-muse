// Business pages are prerendered at build time for every slug that exists
// then (getStaticPaths in src/pages/business/[slug].tsx) with unique
// title/canonical/OG/JSON-LD in the HTML. Serve that file when it exists;
// only slugs created after the build fall back to the /business-shell/ page,
// which loads live data from Supabase client-side until the next deploy.
// Renamed listings 301 here because this function runs before _redirects.
const RENAMED = { 'galena-candle-co': 'galena-candle-and-bath-co' };
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const slug = context.params.slug;
  if (RENAMED[slug]) {
    url.pathname = `/business/${RENAMED[slug]}/`;
    return Response.redirect(url.toString(), 301);
  }
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
    return Response.redirect(url.toString(), 301);
  }
  const prerendered = await context.env.ASSETS.fetch(new Request(url, context.request));
  if (prerendered.status === 200) return prerendered;
  url.pathname = '/business-shell/';
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
