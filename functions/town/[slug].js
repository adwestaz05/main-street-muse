// Town pages are prerendered per town (getStaticPaths in
// src/pages/town/[slug].tsx), so each /town/<slug>/ has its own static HTML
// with its own title/canonical/OG. Serve that file as-is; unknown slugs get
// the site's real 404 instead of a shell carrying homepage meta.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
    return Response.redirect(url.toString(), 301);
  }
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
