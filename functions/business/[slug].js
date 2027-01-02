// Serve the static Next.js [slug] shell for any business slug; the page
// reads the slug from the URL and loads live data from Supabase.
// Renamed listings 301 here because this function runs before _redirects.
const RENAMED = { 'galena-candle-co': 'galena-candle-and-bath-co' };
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const slug = context.params.slug;
  if (RENAMED[slug]) {
    url.pathname = `/business/${RENAMED[slug]}/`;
    return Response.redirect(url.toString(), 301);
  }
  url.pathname = '/business/%5Bslug%5D/';
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
