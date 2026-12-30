import type { CSSProperties, ReactNode } from 'react';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F', BG = '#F2F5F8', SLATE = '#33475E';
const serif = "Georgia, 'Times New Roman', serif";

/* Original CSS-generated digital-camo: layered pixel-mosaic gradients in
   light blue-grey, ghosted at ~21% opacity over the silver-blue ground. */
const camo: CSSProperties = {
  position: 'absolute',
  inset: 0,
  opacity: 0.21,
  pointerEvents: 'none',
  backgroundImage: [
    'repeating-conic-gradient(#A9BFD2 0% 25%, transparent 0% 50%)',
    'repeating-conic-gradient(#C7D6E2 0% 25%, transparent 0% 50%)',
    'repeating-conic-gradient(#8FA9C0 0% 25%, transparent 0% 50%)',
    'repeating-conic-gradient(#D7E2EB 0% 25%, transparent 0% 50%)',
  ].join(','),
  backgroundSize: '84px 84px, 56px 56px, 140px 140px, 28px 28px',
  backgroundPosition: '0 0, 28px 42px, 70px 14px, 14px 70px',
};

type Branch = { name: string; accent: string; icon: ReactNode };

const BRANCHES: Branch[] = [
  {
    name: 'Army', accent: NAVY,
    icon: <><circle cx="24" cy="24" r="15" /><path d="M24 15l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z" fill="currentColor" stroke="none" /></>,
  },
  {
    name: 'Navy', accent: COPPER,
    icon: <><circle cx="24" cy="11" r="4" /><path d="M24 15v24M14 21h20M10 30c2 6 7 10 14 10s12-4 14-10M10 30l-2-6m2 6l6-2M38 30l2-6m-2 6l-6-2" /></>,
  },
  {
    name: 'Air Force', accent: '#7A5A14',
    icon: <><path d="M24 8l5 14 13 8-13-2-2 10h-6l-2-10-13 2 13-8z" /><path d="M10 40c5-2 9-3 14-3s9 1 14 3" /></>,
  },
  {
    name: 'Marines', accent: NAVY,
    icon: <><path d="M8 18c7-7 13-8 16-3 3-5 9-4 16 3-6 0-9 2-11 6l-5 12-5-12c-2-4-5-6-11-6z" /><circle cx="24" cy="13" r="2.4" fill="currentColor" stroke="none" /></>,
  },
  {
    name: 'Coast Guard', accent: COPPER,
    icon: <><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="7" /><path d="M13 13l6 6M35 13l-6 6M13 35l6-6M35 35l-6-6" /></>,
  },
  {
    name: 'Space Force', accent: '#7A5A14',
    icon: <><path d="M24 6l4 20-4-4-4 4z" /><path d="M14 38c6 3 14 3 20 0M10 32c8 5 20 5 28 0" /><circle cx="37" cy="12" r="1.8" fill="currentColor" stroke="none" /><circle cx="11" cy="16" r="1.4" fill="currentColor" stroke="none" /></>,
  },
];

const STEPS = [
  { n: '1', title: 'Tell us', body: 'The owner claims the free listing and marks the shop veteran-owned. We confirm it with them directly — light-touch, and we never ask for sensitive documents.' },
  { n: '2', title: 'Wear the badge', body: 'The listing and Premium page show the veteran-owned badge up front, with the owner\u2019s branch honored alongside it.' },
  { n: '3', title: 'Get found', body: 'Visitors planning their day can spot veteran-owned shops as they choose where to eat, shop, and stop.' },
];

export function VeteranSection() {
  return (
    <section aria-labelledby="veteran-heading" style={{ margin: '44px 0 8px' }}>
      <div style={{ position: 'relative', overflow: 'hidden', background: '#EDF1F5', border: '1px solid #D8E0EA', borderBottom: `3px solid ${BRASS}`, borderRadius: 16, padding: '38px 22px 32px', textAlign: 'center' }}>
        <div aria-hidden="true" style={camo} />
        <div style={{ position: 'relative' }}>
          <p style={{ letterSpacing: 3, fontSize: 12, fontWeight: 800, color: COPPER, textTransform: 'uppercase', margin: '0 0 10px' }}>
            Veteran-owned on Main Street
          </p>
          <h2 id="veteran-heading" style={{ fontFamily: serif, color: NAVY, fontSize: 'clamp(28px,4.5vw,38px)', lineHeight: 1.12, margin: '0 auto 12px', maxWidth: 680 }}>
            Service, recognized where you shop
          </h2>
          <p style={{ color: SLATE, lineHeight: 1.65, fontSize: 16.5, maxWidth: 680, margin: '0 auto' }}>
            Veteran-owned shops carry a clear badge in the town guide — so visitors who want to support them can find
            them at a glance, and owners get credit for the service behind the counter. Recognition, front and center.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14, maxWidth: 618, margin: '30px auto 0' }}>
            {BRANCHES.map((b) => (
              <figure
                key={b.name}
                style={{
                  margin: 0, aspectRatio: '1 / 1', display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', gap: 12, padding: '14px 6px', textAlign: 'center',
                  background: 'rgba(255,255,255,.92)', border: `2px solid ${NAVY}`, borderTop: `6px solid ${b.accent}`,
                  borderRadius: 12, boxShadow: '0 3px 12px rgba(27,42,74,.08)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 'min(64px,60%)', aspectRatio: '1 / 1', borderRadius: 12, background: BG, border: `1.5px solid ${b.accent}`, color: b.accent }}>
                  <svg viewBox="0 0 48 48" width="70%" height="70%" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{b.icon}</svg>
                </span>
                <figcaption style={{ fontFamily: serif, color: NAVY, fontSize: 'clamp(13.5px,2.6vw,17px)', fontWeight: 700, lineHeight: 1.15 }}>
                  {b.name}
                </figcaption>
              </figure>
            ))}
          </div>

          <p style={{ color: '#43536B', fontSize: 13, lineHeight: 1.6, maxWidth: 620, margin: '16px auto 0' }}>
            Every branch welcome. Badges are original Main &amp; Muse artwork — not official military seals or
            insignia, and no endorsement is implied.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, marginTop: 22 }}>
        {STEPS.map((s) => (
          <div key={s.n} style={{ background: '#fff', borderTop: `3px solid ${COPPER}`, borderRadius: '0 0 12px 12px', padding: 20, boxShadow: '0 3px 14px rgba(27,42,74,.08)', textAlign: 'center' }}>
            <div style={{ fontFamily: serif, color: COPPER, fontSize: 26 }}>{s.n}</div>
            <h3 style={{ fontFamily: serif, color: NAVY, margin: '6px 0 8px', fontSize: 19 }}>{s.title}</h3>
            <p style={{ margin: 0, lineHeight: 1.6, color: SLATE, fontSize: 15 }}>{s.body}</p>
          </div>
        ))}
      </div>

      <div style={{ maxWidth: 560, margin: '22px auto 0', background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 18px rgba(27,42,74,.11)', textAlign: 'left' }} aria-label="Sample listing card">
        <div style={{ position: 'relative', overflow: 'hidden', background: '#E4EBF2', padding: '24px 22px 20px' }}>
          <div aria-hidden="true" style={camo} />
          <div style={{ position: 'relative' }}>
            <p style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: COPPER, fontWeight: 800, margin: '0 0 6px' }}>Sample listing</p>
            <h3 style={{ fontFamily: serif, color: NAVY, fontSize: 25, margin: '0 0 4px' }}>Main Street Café</h3>
            <p style={{ color: '#43536B', margin: 0 }}>Café · Galena, IL</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 14, background: NAVY, color: '#fff', fontWeight: 700, fontSize: 14, padding: '9px 14px', borderRadius: 999 }}>
              <svg viewBox="0 0 48 48" width="19" height="19" fill="none" stroke="#FFD9A8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="24" cy="24" r="15" />
                <path d="M24 15l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z" fill="#FFD9A8" stroke="none" />
              </svg>
              Veteran-owned
            </span>
          </div>
        </div>
        <div style={{ padding: '18px 22px 20px', lineHeight: 1.6, color: SLATE }}>
          <p style={{ margin: '0 0 8px' }}>The badge sits with the shop&rsquo;s name — not buried in fine print — alongside its story, hours, and today&rsquo;s special.</p>
          <p style={{ margin: 0 }}><strong style={{ color: NAVY }}>Open today</strong> · Step-free entrance reported by the business</p>
        </div>
      </div>

      <p style={{ textAlign: 'center', color: SLATE, lineHeight: 1.65, maxWidth: 640, margin: '20px auto 0', fontSize: 15 }}>
        For your chamber, it is one more reason a visitor chooses a local shop — and one more member story worth
        telling. <span style={{ color: DEEP, fontWeight: 700 }}>Service, recognized where you shop.</span>
      </p>
    </section>
  );
}
