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
        <meta property="og:site_name" content="Main & Muse" />
        <meta property="og:title" content="Main & Muse — Your guide to America's main streets" />
        <meta name="description" content="Explore small-town main streets: shops, coupon specials, history, accessibility, and a day planner." />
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
