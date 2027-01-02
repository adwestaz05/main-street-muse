import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useEffect } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import '../styles/globals.css';
import { captureRef } from '../lib/ref';
import { useRouter } from 'next/router';
import { SiteHeader, SiteFooter } from '../components/SiteChrome';

export default function App({ Component, pageProps }: AppProps) {
  const router=useRouter(); const bare=['/map','/example','/admin','/redeem'].includes(router.pathname);
  useEffect(() => {
    captureRef();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is progressive */ });
    }
  }, []);
  return (
    <>
      <Head>
        <title>Main & Muse — Hidden gems on main streets around the world</title>
        <link key="canonical" rel="canonical" href="https://mainandmuse.com/" />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:site_name" property="og:site_name" content="Main & Muse" />
        <meta key="og:title" property="og:title" content="Main & Muse — Hidden gems on main streets around the world" />
        <meta key="og:description" property="og:description" content="Explore small-town main streets: shops, coupon specials, history, accessibility, and a day planner." />
        <meta key="og:url" property="og:url" content="https://mainandmuse.com/" />
        <meta key="og:locale" property="og:locale" content="en_US" />
        <meta key="og:image" property="og:image" content="https://mainandmuse.com/og-default.jpg" />
        <meta key="og:image:width" property="og:image:width" content="1200" />
        <meta key="og:image:height" property="og:image:height" content="630" />
        <meta key="og:image:type" property="og:image:type" content="image/jpeg" />
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta key="twitter:title" name="twitter:title" content="Main & Muse — Hidden gems on main streets around the world" />
        <meta key="twitter:description" name="twitter:description" content="Explore small-town main streets: shops, coupon specials, history, accessibility, and a day planner." />
        <meta key="twitter:image" name="twitter:image" content="https://mainandmuse.com/og-default.jpg" />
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
                    "A free visitor guide to small historic towns around the world: shops, coupon specials, local history, accessibility, and a day planner.",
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
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Main & Muse" />
      </Head>
      {!bare && <SiteHeader/>}<Component {...pageProps} />{!bare && <SiteFooter/>}
    </>
  );
}
