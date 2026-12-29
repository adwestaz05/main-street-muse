import Link from 'next/link';
import { LogoSeal } from './Logo';

const NAVY = '#1B2A4A', COPPER = '#C0682F', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";

export default function TrustPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#2E3440' }}>
      <header style={{ background: 'linear-gradient(135deg,#101A2E,#1B2A4A)', color: 'white', padding: '34px 20px 30px', textAlign: 'center', borderBottom: `3px solid ${GOLD}` }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><LogoSeal size={64} /></div>
        <h1 style={{ fontFamily: serif, fontSize: 34, margin: '0 0 8px' }}>{title}</h1>
        <p style={{ color: '#B9C7D8', lineHeight: 1.6, maxWidth: 560, margin: '0 auto' }}>{intro}</p>
      </header>
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px 44px', lineHeight: 1.7, fontSize: 16 }}>
        {children}
      </main>
      <footer style={{ background: NAVY, color: '#B9C7D8', padding: '28px 20px', textAlign: 'center', fontSize: 14 }}>
        <p style={{ margin: '0 0 8px' }}>
          <Link href="/welcome" style={{ color: '#FFD9A8' }}>Home</Link> · <Link href="/about" style={{ color: '#FFD9A8' }}>About</Link> ·{' '}
          <Link href="/pricing" style={{ color: '#FFD9A8' }}>Pricing</Link> · <Link href="/contact" style={{ color: '#FFD9A8' }}>Contact</Link> ·{' '}
          <Link href="/privacy" style={{ color: '#FFD9A8' }}>Privacy</Link> · <Link href="/accessible-hotels" style={{ color: '#FFD9A8' }}>Accessible hotels</Link> · <Link href="/terms" style={{ color: '#FFD9A8' }}>Terms</Link>
        </p>
        <p style={{ margin: 0 }}>Main Street Muse — small towns, beautifully easy to explore.</p>
      </footer>
    </div>
  );
}

export const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 23, margin: '28px 0 8px' }}>{children}</h2>
);
export const Copper = COPPER;
