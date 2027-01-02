import { useEffect } from 'react';
import Seo from '../components/Seo';
import Link from 'next/link';
// Hidden 2027-01-01 (Section A): per-town chamber page is not public yet.
// _redirects sends /chamber/ to /chambers/; this is the in-app fallback.
export default function ChamberHidden() {
  useEffect(() => { window.location.replace('/chambers/'); }, []);
  return (<div style={{ padding: 24, fontFamily: 'Georgia, serif', color: '#1B2A4A' }}>
    <Seo title="For chambers — Main & Muse" description="Main & Muse for chambers and tourism teams." path="/chambers/" noindex />
    <p>Chamber partnerships live at <Link href="/chambers/">/chambers/</Link>.</p>
  </div>);
}
