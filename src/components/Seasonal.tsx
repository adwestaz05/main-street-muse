import React, { useEffect, useState } from 'react';

// Subtle seasonal layer — auto-switches by date, respects reduced motion.
// Winter: gentle snow dots on hero. Spring: soft petal tint badge.
// Summer: warm sun badge. Fall: amber leaf badge. Tasteful, never busy.
export type Season = 'winter' | 'spring' | 'summer' | 'fall';
export function currentSeason(d = new Date()): Season {
  const m = d.getMonth(); // 0-11
  if (m === 11 || m <= 1) return 'winter';
  if (m <= 4) return 'spring';
  if (m <= 7) return 'summer';
  return 'fall';
}
const BADGE: Record<Season, { label: string; bg: string; fg: string }> = {
  winter: { label: '❄ Winter on Main Street', bg: 'rgba(16,26,46,0.72)', fg: '#EAF2FA' },
  spring: { label: '✿ Spring on Main Street', bg: 'rgba(63,85,72,0.85)', fg: '#F2F7F0' },
  summer: { label: '☀ Summer on Main Street', bg: 'rgba(154,78,32,0.9)', fg: '#FFF7EE' },
  fall: { label: '🍂 Fall on Main Street', bg: 'rgba(122,62,24,0.9)', fg: '#FFF4E8' },
};
export function SeasonBadge({ style }: { style?: React.CSSProperties }) {
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => { setSeason(currentSeason()); }, []);
  if (!season) return null;
  const b = BADGE[season];
  return (
    <span style={{ display: 'inline-block', background: b.bg, color: b.fg, padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700, letterSpacing: 0.4, backdropFilter: 'blur(4px)', ...style }}>
      {b.label}
    </span>
  );
}
// Gentle falling snow (winter only), pure CSS, off for reduced-motion.
export function Snowfall() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (currentSeason() !== 'winter') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOn(true);
  }, []);
  if (!on) return null;
  const flakes = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100, size: 2 + (i % 3), delay: (i % 12) * 0.9, dur: 9 + (i % 5) * 2,
  }));
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <style>{`@keyframes msm-snow{0%{transform:translateY(-4vh)}100%{transform:translateY(60vh)}}`}</style>
      {flakes.map((f, i) => (
        <span key={i} style={{ position: 'absolute', top: 0, left: `${f.left}%`, width: f.size, height: f.size, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', animation: `msm-snow ${f.dur}s linear ${f.delay}s infinite` }} />
      ))}
    </div>
  );
}
