// Main Street Muse logo: a lamplit main street at dusk — silver-blue
// storefronts, one warm copper-awning shop glowing, brass muse star above.
// Palette: navy #1B2A4A, silver blue #B9C7D8 / #E4EBF2, charcoal #2E3440,
// copper #C0682F, brass #C9973F, warm window light #FFD9A8.
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Main Street Muse logo"
      style={{ borderRadius: size * 0.22, flexShrink: 0 }}>
      <defs>
        <linearGradient id="msm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#24365E" />
          <stop offset="100%" stopColor="#1B2A4A" />
        </linearGradient>
        <radialGradient id="msm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD9A8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFD9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill="url(#msm-sky)" />
      {/* muse star */}
      <polygon fill="#C9973F" points="50,5 52.6,12.4 60.4,12.7 54.3,17.5 56.4,25 50,20.7 43.6,25 45.7,17.5 39.6,12.7 47.4,12.4" />
      {/* side storefronts, silver blue */}
      <rect x="8" y="44" width="23" height="40" fill="#B9C7D8" />
      <rect x="69" y="44" width="23" height="40" fill="#B9C7D8" />
      <rect x="8" y="44" width="23" height="5" fill="#8FA6BE" />
      <rect x="69" y="44" width="23" height="5" fill="#8FA6BE" />
      {/* center shop, warm cream */}
      <rect x="33" y="34" width="34" height="50" fill="#F3E9D7" />
      <rect x="33" y="34" width="34" height="6" fill="#C0682F" />
      {/* awnings */}
      <polygon fill="#5B6B7F" points="6,60 33,60 31,67 8,67" />
      <polygon fill="#C0682F" points="31,54 69,54 66,62 34,62" />
      <polygon fill="#5B6B7F" points="67,60 94,60 92,67 69,67" />
      {/* lit windows */}
      <rect x="13" y="70" width="13" height="10" fill="#FFD9A8" />
      <rect x="74" y="70" width="13" height="10" fill="#FFD9A8" />
      <rect x="38" y="66" width="9" height="12" fill="#FFD9A8" />
      <rect x="53" y="66" width="9" height="12" fill="#FFD9A8" />
      <rect x="14" y="52" width="4" height="6" fill="#2E3440" />
      <rect x="22" y="52" width="4" height="6" fill="#2E3440" />
      <rect x="74" y="52" width="4" height="6" fill="#2E3440" />
      <rect x="82" y="52" width="4" height="6" fill="#2E3440" />
      <rect x="41" y="43" width="5" height="7" fill="#2E3440" />
      <rect x="54" y="43" width="5" height="7" fill="#2E3440" />
      {/* door */}
      <rect x="46.5" y="70" width="7" height="14" fill="#1B2A4A" />
      {/* streetlamp glow */}
      <circle cx="50" cy="30" r="13" fill="url(#msm-glow)" opacity="0.55" />
      {/* street */}
      <rect x="5" y="84" width="90" height="3.5" rx="1.75" fill="#C9973F" />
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
          fontSize: size * 0.52, color: dark ? '#E4EBF2' : '#1B2A4A', letterSpacing: 0.2,
        }}>
          Main Street <span style={{ color: '#C0682F' }}>Muse</span>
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
