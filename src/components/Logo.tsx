// Main & Muse logo system (lantern, Andrew-approved 2027-01-02, Design Director gated):
//  - LogoMark: "The Historic Lantern" — copper-domed wall lantern, brass bracket,
//    muse star in cream glass, on navy. Everyday symbol: app icon, headers, map.
//  - LogoSeal: lantern in brass-ringed navy circle. Formal/profile version.
// Palette: navy #1B2A4A, copper #C0682F, brass #C9973F, cream #FFF8EC.
function LanternGlyph() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M34 96 V196" fill="none" stroke="#C9973F" strokeWidth="11" />
      <circle cx="34" cy="88" r="8" fill="#C9973F" />
      <path d="M34 168 C34 200 58 214 100 212" fill="none" stroke="#C9973F" strokeWidth="11" />
      <path d="M118 44 V34" stroke="#1B2A4A" strokeWidth="6" />
      <circle cx="118" cy="26" r="9" fill="#C9973F" stroke="#1B2A4A" strokeWidth="4" />
      <path d="M70 84 C76 56 94 42 118 42 C142 42 160 56 166 84 Z" fill="#C0682F" stroke="#1B2A4A" strokeWidth="5" />
      <path d="M118 42 L118 84 M96 50 L88 84 M140 50 L148 84" fill="none" stroke="#1B2A4A" strokeWidth="4" />
      <rect x="62" y="82" width="112" height="13" rx="4" fill="#C9973F" stroke="#1B2A4A" strokeWidth="4" />
      <path d="M74 95 H162 L150 170 H86 Z" fill="#FFF8EC" stroke="#1B2A4A" strokeWidth="6" />
      <path d="M96 95 L101 170 M140 95 L135 170" fill="none" stroke="#1B2A4A" strokeWidth="5" />
      <path d="M118 112 C121 124 124 128 136 131 C124 134 121 138 118 150 C115 138 112 134 100 131 C112 128 115 124 118 112 Z" fill="#C9973F" />
      <path d="M82 170 H154 L145 186 H91 Z" fill="#C9973F" stroke="#1B2A4A" strokeWidth="4" />
      <path d="M118 186 V198" stroke="#1B2A4A" strokeWidth="7" />
      <circle cx="118" cy="205" r="8" fill="#C9973F" stroke="#1B2A4A" strokeWidth="4" />
    </g>
  );
}

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label="Main & Muse lantern logo"
      style={{ borderRadius: size * 0.18, flexShrink: 0 }}>
      <rect width="240" height="240" rx="44" fill="#1B2A4A" />
      <g transform="translate(36,18) scale(0.86)"><LanternGlyph /></g>
    </svg>
  );
}

export function LogoSeal({ size = 72 }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label="Main & Muse lantern seal"
      style={{ flexShrink: 0 }}>
      <circle cx="120" cy="120" r="116" fill="#1B2A4A" />
      <circle cx="120" cy="120" r="110" fill="none" stroke="#C9973F" strokeWidth="7" />
      <g transform="translate(40,22) scale(0.82)"><LanternGlyph /></g>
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
          Main <span style={{ color: dark ? '#E8A87C' : '#9A4E20' }}>&amp;</span> Muse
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
