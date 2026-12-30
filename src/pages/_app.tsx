import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useEffect } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import '../styles/globals.css';
import { captureRef } from '../lib/ref';

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    captureRef();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is progressive */ });
    }
  }, []);
  return (
    <>
      <Head>
        <title>Main & Muse — Your guide to America's main streets</title>
        <link key="canonical" rel="canonical" href="https://mainandmuse.com/" />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:site_name" property="og:site_name" content="Main & Muse" />
        <meta key="og:title" property="og:title" content="Main & Muse — Your guide to America's main streets" />
        <meta key="og:description" property="og:description" content="Explore small-town main streets: shops, coupon specials, history, accessibility, and a day planner." />
        <meta key="og:url" property="og:url" content="https://mainandmuse.com/" />
        <meta key="og:image" property="og:image" content="https://mainandmuse.com/icons/icon-512.png" />
        <meta key="description" name="description" content="Explore small-town main streets: shops, coupon specials, history, accessibility, and a day planner." />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': 'https://mainandmuse.com/#organization',
                  name: 'Main & Muse',
                  url: 'https://mainandmuse.com/',
                  logo: 'https://mainandmuse.com/icons/icon-512.png',
                  email: 'contact@mainandmuse.com',
                  sameAs: ['https://www.facebook.com/profile.php?id=1613973495124805'],
                  description:
                    "A free visitor guide to America's small towns: shops, coupon specials, local history, accessibility, and a day planner.",
                },
                {
                  '@type': 'WebSite',
                  '@id': 'https://mainandmuse.com/#website',
                  name: 'Main & Muse',
                  url: 'https://mainandmuse.com/',
                  publisher: { '@id': 'https://mainandmuse.com/#organization' },
                },
              ],
            }),
          }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#1B2A4A" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Main & Muse" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
