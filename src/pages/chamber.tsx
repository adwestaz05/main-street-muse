import { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
// Hidden 2027-01-01 (Section A): per-town chamber page is not public yet.
// _redirects sends /chamber/ to /chambers/; this is the in-app fallback.
export default function ChamberHidden() {
  useEffect(() => { window.location.replace('/chambers/'); }, []);
  return (<div style={{ padding: 24, fontFamily: 'Georgia, serif', color: '#1B2A4A' }}>
    <Head><meta name="robots" content="noindex" /></Head>
    <p>Chamber partnerships live at <Link href="/chambers/">/chambers/</Link>.</p>
  </div>);
}
