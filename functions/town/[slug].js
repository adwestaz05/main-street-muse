// Serve the static Next.js [slug] shell for any town slug.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  url.pathname = '/town/%5Bslug%5D/';
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
