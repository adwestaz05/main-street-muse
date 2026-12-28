// Serve the static Next.js [slug] shell for any business slug; the page
// reads the slug from the URL and loads live data from Supabase.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  url.pathname = '/business/%5Bslug%5D/';
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
