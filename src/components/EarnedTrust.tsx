import { LineIcon } from './Icons';
import { LogoMark } from './Logo';

// Earned Trust Row — max 4 square tiles, facts only, said once.
// No veteran tile here (veteran recognition lives in VeteranSection).
const TILES: { icon: string; title: string; text: string }[] = [
  { icon: 'shield', title: 'Payments by Stripe', text: 'Card data never touches our servers.' },
  { icon: 'receipt', title: 'Cards accepted', text: 'Visa · Mastercard · Amex · Discover' },
  { icon: 'phone', title: 'Free for visitors', text: 'No download. No account.' },
  { icon: 'church', title: 'Churches & nonprofits', text: 'Listed free, always.' },
];

export function EarnedTrustRow({ dark = false }: { dark?: boolean }) {
  const navy = '#1B2A4A';
  return (
    <section id="earned-trust" aria-label="How Main and Muse handles payments and listings" className="no-print"
      style={{ maxWidth: 1020, margin: dark ? '22px auto 4px' : '18px auto 6px', padding: dark ? '0 4px' : 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
        <LogoMark size={30} />
        <span style={{
          fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: 17,
          letterSpacing: 0.4, color: dark ? '#E4EBF2' : navy, textWrap: 'balance',
        } as React.CSSProperties}>
          Main <span style={{ color: dark ? '#E8A87C' : '#9A4E20' }}>&amp;</span> Muse, plainly stated
        </span>
      </div>
      <div className="earned-trust-grid">
        {TILES.map((t) => (
          <div key={t.title} style={{
            background: dark ? '#16233C' : 'white',
            border: dark ? '1.5px solid #33496E' : '1.5px solid #B9C7D8',
            borderTop: '4px solid #C9973F', borderRadius: 8,
            padding: '18px 14px 16px', textAlign: 'center', boxSizing: 'border-box',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            <span style={{ color: dark ? '#FFD9A8' : navy, display: 'inline-flex' }}>
              <LineIcon name={t.icon} size={28} />
            </span>
            <strong style={{
              fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 16.5, lineHeight: 1.25,
              color: dark ? 'white' : navy, textWrap: 'balance',
            } as React.CSSProperties}>{t.title}</strong>
            <span style={{ fontSize: 14, lineHeight: 1.5, color: dark ? '#CBD8E6' : '#4A5568' }}>{t.text}</span>
          </div>
        ))}
      </div>
      <style>{`
        .earned-trust-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
        @media (min-width:760px){.earned-trust-grid{grid-template-columns:repeat(4,1fr)}}
      `}</style>
    </section>
  );
}
