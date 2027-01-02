import Link from 'next/link';
import Seo from '../components/Seo';
import { LogoLockup } from '../components/Logo';

const NAVY = '#1B2A4A', DEEP = '#101A2E', GOLD = '#C9973F', COPPER = '#9A4E20';
const serif = "Georgia, 'Times New Roman', serif";
const btn: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 22px',
  borderRadius: 8, minHeight: 54, boxSizing: 'border-box',
};

export default function NotFound() {
  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#2E3440' }}>
      <Seo title="Page not found — Main & Muse" description="That page wandered off main street. Explore small historic towns, shops, deals, and history — free, no app download." path="/404/" noindex />
      <header style={{ background: `linear-gradient(135deg,${DEEP},${NAVY})`, color: 'white', padding: '48px 20px 40px', textAlign: 'center', borderBottom: `3px solid ${GOLD}` }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}><LogoLockup size={52} dark /></div>
        <p style={{ letterSpacing: 3, fontSize: 12, fontWeight: 800, color: '#FFD9A8', margin: '0 0 10px' }}>404 · OFF THE MAP</p>
        <h1 style={{ fontFamily: serif, fontSize: 'clamp(32px,7vw,46px)', lineHeight: 1.15, margin: '0 auto 12px', maxWidth: 620, textWrap: 'balance' } as React.CSSProperties}>
          This page wandered off main street.
        </h1>
        <p style={{ color: '#D7E1EE', lineHeight: 1.65, maxWidth: 540, margin: '0 auto', fontSize: 17 }}>
          The link may be old, or the shop may have moved. The towns are right where you left them.
        </p>
      </header>
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '34px 20px 50px', textAlign: 'center' }}>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/#towns" style={{ ...btn, background: GOLD, color: DEEP }}>Explore a town</Link>
          <Link href="/map/" style={{ ...btn, background: NAVY, color: 'white' }}>Open the map</Link>
          <Link href="/" style={{ ...btn, background: 'white', color: NAVY, border: `1.5px solid ${NAVY}` }}>Home</Link>
        </div>
        <p style={{ color: '#5B6B7F', lineHeight: 1.65, marginTop: 26 }}>
          Looking for your shop? <Link href="/claim/" style={{ color: COPPER, fontWeight: 800 }}>Claim your listing free</Link>
          {' '}or <Link href="/contact/" style={{ color: COPPER, fontWeight: 800 }}>tell us what you were looking for</Link>.
        </p>
      </main>
    </div>
  );
}
