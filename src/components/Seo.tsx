import Head from 'next/head';

// Per-page SEO head. Every tag carries the same key as the _app defaults so
// Next.js replaces (never duplicates) title/description/canonical/OG —
// without keys the homepage canonical from _app would leak onto every page.
export const SITE_URL = 'https://mainandmuse.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/icons/icon-512.png`;

export default function Seo({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  /** Canonical path with trailing slash, e.g. '/pricing/'. */
  path: string;
  image?: string;
}) {
  const url = `${SITE_URL}${path}`;
  const img = image || DEFAULT_OG_IMAGE;
  return (
    <Head>
      <title>{title}</title>
      <meta key="description" name="description" content={description} />
      <link key="canonical" rel="canonical" href={url} />
      <meta key="og:type" property="og:type" content="website" />
      <meta key="og:site_name" property="og:site_name" content="Main & Muse" />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={img} />
      <meta key="twitter:card" name="twitter:card" content="summary" />
      <meta key="twitter:title" name="twitter:title" content={title} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={img} />
    </Head>
  );
}
