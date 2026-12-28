// Main Street Muse logo: three storefronts under the muse star.
// Colors: deep green #1E4A3C, cream #F4EFE6, brick #A3542F, gold #D99A16.
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Main Street Muse logo"
      style={{ borderRadius: size * 0.22, flexShrink: 0 }}>
      <rect width="100" height="100" rx="22" fill="#1E4A3C" />
      <polygon fill="#D99A16" points="50,6 53.5,15 63,15.4 55.6,21.4 58.2,30.6 50,25.4 41.8,30.6 44.4,21.4 37,15.4 46.5,15" />
      <rect x="10" y="46" width="24" height="38" fill="#F4EFE6" />
      <rect x="37" y="34" width="26" height="50" fill="#FFD9A8" />
      <rect x="66" y="52" width="24" height="32" fill="#F4EFE6" />
      <polygon fill="#A3542F" points="8,60 36,60 34,68 10,68" />
      <polygon fill="#A3542F" points="35,50 65,50 63,58 37,58" />
      <polygon fill="#A3542F" points="64,64 92,64 90,72 66,72" />
      <rect x="19" y="70" width="6" height="14" fill="#1E4A3C" />
      <rect x="47" y="66" width="6" height="18" fill="#1E4A3C" />
      <rect x="75" y="72" width="6" height="12" fill="#1E4A3C" />
      <rect x="14" y="50" width="4" height="7" fill="#1E4A3C" />
      <rect x="26" y="50" width="4" height="7" fill="#1E4A3C" />
      <rect x="41" y="38" width="4" height="8" fill="#1E4A3C" />
      <rect x="55" y="38" width="4" height="8" fill="#1E4A3C" />
      <rect x="70" y="56" width="4" height="6" fill="#1E4A3C" />
      <rect x="82" y="56" width="4" height="6" fill="#1E4A3C" />
      <rect x="5" y="84" width="90" height="3.5" fill="#D99A16" />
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
          fontSize: size * 0.52, color: dark ? '#F4EFE6' : '#1E4A3C', letterSpacing: 0.2,
        }}>
          Main Street <span style={{ color: '#A3542F' }}>Muse</span>
        </span>
        {subtitle && (
          <span style={{ display: 'block', fontSize: size * 0.3, color: dark ? '#d8cfba' : '#7a6a55', marginTop: 2 }}>
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
