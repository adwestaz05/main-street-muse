export async function onRequest(context) {
  const url = new URL(context.request.url);
  url.pathname = '/edit/%5Bslug%5D/';
  return context.env.ASSETS.fetch(new Request(url, context.request));
}
