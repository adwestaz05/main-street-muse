// Main Street Muse logo system (classy register, approved 2026-12-27):
//  - LogoMark: "The Arch" — art-deco gold arch framing one lit shop, muse star.
//    Everyday symbol: app icon, headers, map.
//  - LogoSeal: "Monogram Seal" — serif MSM in a double gold ring.
//    Formal version: pricing sheet, footer, print/chamber material.
// Palette: navy #1B2A4A / deep navy #101A2E, silver blue #E4EBF2,
// copper #C0682F, brass #C9973F, warm window light #FFD9A8.
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Main Street Muse logo"
      style={{ borderRadius: size * 0.22, flexShrink: 0 }}>
      <rect width="100" height="100" rx="22" fill="#101A2E" />
      <path d="M22 86 V44 A28 28 0 0 1 78 44 V86" fill="none" stroke="#C9973F" strokeWidth="2.4" />
      <path d="M30 86 V48 A20 20 0 0 1 70 48 V86" fill="none" stroke="#C9973F" strokeWidth="1.1" opacity="0.6" />
      <rect x="36" y="58" width="28" height="28" fill="none" stroke="#E4EBF2" strokeWidth="2.2" />
      <path d="M34 58 L66 58 L62 50 L38 50Z" fill="none" stroke="#C0682F" strokeWidth="2.2" />
      <rect x="46" y="70" width="8" height="16" fill="#FFD9A8" />
      <polygon fill="#C9973F" points="50,24 51.4,28.2 55.8,28.4 52.3,31 53.5,35.3 50,32.8 46.5,35.3 47.7,31 44.2,28.4 48.6,28.2" />
      <line x1="16" y1="86" x2="84" y2="86" stroke="#C9973F" strokeWidth="2.4" />
    </svg>
  );
}

export function LogoSeal({ size = 72, dark = true }: { size?: number; dark?: boolean }) {
  const ink = dark ? '#E4EBF2' : '#1B2A4A';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Main Street Muse seal"
      style={{ flexShrink: 0 }}>
      {dark && <circle cx="50" cy="50" r="49" fill="#101A2E" />}
      <circle cx="50" cy="50" r="44" fill="none" stroke="#C9973F" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#C9973F" strokeWidth="0.8" opacity="0.6" />
      <text x="50" y="58" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="25" letterSpacing="3" fill={ink}>MSM</text>
      <line x1="34" y1="66" x2="66" y2="66" stroke="#C0682F" strokeWidth="1.6" />
      <polygon fill="#C9973F" points="50,24 51.2,27.6 55,27.8 52,30 53,33.6 50,31.5 47,33.6 48,30 45,27.8 48.8,27.6" />
    </svg>
  );
}

export function LogoLockup({ size = 40, dark = false, subtitle }: { size?: number; dark?: boolean; subtitle?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} />
      <span style={{ lineHeight: 1.1 }}>
        <span style={{
          display: 'block', fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700,
          fontSize: size * 0.5, color: dark ? '#E4EBF2' : '#1B2A4A', letterSpacing: 0.6,
        }}>
          Main Street <span style={{ color: dark ? '#E8A87C' : '#9A4E20' }}>Muse</span>
        </span>
        {subtitle && (
          <span style={{ display: 'block', fontSize: size * 0.3, color: dark ? '#B9C7D8' : '#5B6B7F', marginTop: 2 }}>
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
