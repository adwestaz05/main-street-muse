import Head from 'next/head';

// Per-page SEO head. Every tag carries the same key as the _app defaults so
// Next.js replaces (never duplicates) title/description/canonical/OG —
// without keys the homepage canonical from _app would leak onto every page.
export const SITE_URL = 'https://mainandmuse.com';
// 1200x630 share image (scripts/make-og.py); per-town variants live at
// /og/town-<slug>.jpg.
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;

export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl}`;
}

// noindex for form/utility/empty pages. follow stays on so crawlers still
// reach the real pages linked from them.
export function NoIndex() {
  return (
    <Head>
      <meta key="robots" name="robots" content="noindex,follow" />
    </Head>
  );
}

export default function Seo({
  title,
  description,
  path,
  image,
  noindex,
  locale,
}: {
  title: string;
  description: string;
  /** Canonical path with trailing slash, e.g. '/pricing/'. */
  path: string;
  image?: string;
  noindex?: boolean;
  /** og:locale, e.g. 'en_GB' for St Andrews. Defaults to en_US. */
  locale?: string;
}) {
  const url = `${SITE_URL}${path}`;
  const img = absoluteUrl(image || DEFAULT_OG_IMAGE);
  // Our generated share images are exactly 1200x630; licensed business
  // photos / hero webps have unknown dimensions, so only claim size for
  // the og assets.
  const isOgAsset = /\/(og-default\.jpg|og\/town-[a-z0-9-]+\.jpg)$/.test(img);
  return (
    <Head>
      <title>{title}</title>
      <meta key="description" name="description" content={description} />
      <link key="canonical" rel="canonical" href={url} />
      {noindex && <meta key="robots" name="robots" content="noindex,follow" />}
      <meta key="og:type" property="og:type" content="website" />
      <meta key="og:site_name" property="og:site_name" content="Main & Muse" />
      <meta key="og:locale" property="og:locale" content={locale || 'en_US'} />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={img} />
      {isOgAsset && <meta key="og:image:width" property="og:image:width" content="1200" />}
      {isOgAsset && <meta key="og:image:height" property="og:image:height" content="630" />}
      {isOgAsset && <meta key="og:image:type" property="og:image:type" content="image/jpeg" />}
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={title} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={img} />
    </Head>
  );
}
