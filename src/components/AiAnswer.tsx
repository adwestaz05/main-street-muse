import type { CSSProperties, ReactNode } from 'react';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F', BG = '#F2F5F8', SLATE = '#33475E';
const serif = "Georgia, 'Times New Roman', serif";

const eyebrow: CSSProperties = { letterSpacing: 3, fontSize: 12, fontWeight: 800, color: COPPER, textTransform: 'uppercase', margin: '0 0 10px', textAlign: 'center' };
const h2: CSSProperties = { fontFamily: serif, color: NAVY, fontSize: 'clamp(28px,4.5vw,38px)', lineHeight: 1.12, margin: '0 auto 12px', textAlign: 'center', maxWidth: 680 };
const lede: CSSProperties = { color: SLATE, lineHeight: 1.65, fontSize: 16.5, maxWidth: 700, margin: '0 auto 26px', textAlign: 'center' };

function Marker({ n }: { n: number }) {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', width: 22, height: 22, borderRadius: '50%', background: COPPER, color: '#fff', fontSize: 12, fontWeight: 800, alignItems: 'center', justifyContent: 'center', verticalAlign: -4, marginRight: 5, flexShrink: 0 }}>{n}</span>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={COPPER} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>{children}</svg>
  );
}

const FACTS: { n: number; icon: ReactNode; label: string; text: string }[] = [
  { n: 1, label: 'Hours', text: 'Open today 7:00 am – 4:00 pm', icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></> },
  { n: 2, label: 'Menu', text: 'Cinnamon roll $4.50 · Coffee $3.25 · Breakfast all day', icon: <><path d="M5 3h14v18H5z" /><path d="M8 8h8M8 12h8M8 16h5" /></> },
  { n: 3, label: "Today's special", text: 'Buy one coffee, get one free', icon: <><path d="M20 12l-8 8-9-9V4h7z" /><circle cx="7.5" cy="7.5" r="1.4" /></> },
  { n: 4, label: 'Access', text: 'Step-free entrance reported by the business · checked this month', icon: <path d="M4 20h16M6 20v-4h4v-4h4V8h4" /> },
];

const TILES: { icon: ReactNode; title: string; body: string }[] = [
  {
    title: 'Facts, not fluff',
    body: 'Hours, menu, prices, specials, and access details in plain, structured lines — easy for people to scan and machines to quote.',
    icon: <><path d="M5 3h14v18H5z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  },
  {
    title: 'Machine-readable, too',
    body: 'The same facts are published in structured form (JSON-LD) alongside the visible page, so search engines and AI assistants can read them without guessing.',
    icon: <><path d="M8 6l-5 6 5 6M16 6l5 6-5 6" /></>,
  },
  {
    title: 'Kept current',
    body: 'The owner updates a special in about thirty seconds, between customers. Fresh facts beat a beautiful page that is a year out of date.',
    icon: <><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v4h-4" /></>,
  },
];

function PanelHead({ title }: { title: string }) {
  return (
    <div style={{ background: NAVY, color: '#fff', padding: '13px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <strong style={{ fontFamily: serif, fontSize: 18 }}>{title}</strong>
      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#FFD9A8', textTransform: 'uppercase' }}>Sample</span>
    </div>
  );
}

const panel: CSSProperties = { background: '#fff', border: '1px solid #D8E0EA', borderRadius: 16, overflow: 'hidden', boxShadow: '0 3px 16px rgba(27,42,74,.11)', display: 'flex', flexDirection: 'column', textAlign: 'left' };
const smallLabel: CSSProperties = { display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: COPPER, marginBottom: 6 };

export function AiAnswerSection() {
  return (
    <section aria-labelledby="ai-answer-heading" style={{ margin: '44px 0 8px' }}>
      <p style={eyebrow}>AI-answer visibility</p>
      <h2 id="ai-answer-heading" style={h2}>Be the shop the answer names.</h2>
      <p style={lede}>
        A visitor asks their phone where to go, and the answer picks a name. When a member shop&rsquo;s hours, menu,
        and today&rsquo;s special are written clearly enough to quote, that name can be theirs — and the visit, and the
        spending, stays on Main Street.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: 18, alignItems: 'stretch' }}>
        <article style={panel} aria-label="Sample AI answer">
          <PanelHead title="The visitor asks" />
          <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
            <div style={{ background: BG, borderLeft: `4px solid ${BRASS}`, padding: '13px 16px', borderRadius: 8, fontSize: 16.5, lineHeight: 1.55, color: '#2E3440' }}>
              <span style={smallLabel}>Visitor</span>
              &ldquo;Where can we get coffee and a cinnamon roll near Main Street — open now, with a step-free entrance?&rdquo;
            </div>
            <div style={{ border: '1px solid #D8E0EA', borderRadius: 12, padding: 16, lineHeight: 1.6, color: '#2E3440' }}>
              <span style={smallLabel}>AI answer · sample</span>
              <p style={{ margin: '0 0 10px' }}>
                <strong>Main Street Café</strong> fits: <Marker n={1} />open today until 4:00&nbsp;pm,{' '}
                <Marker n={2} />cinnamon rolls on the menu, and <Marker n={3} />a buy-one-get-one coffee special today.
              </p>
              <p style={{ margin: 0 }}>
                <Marker n={4} />A step-free entrance is reported by the business. It&rsquo;s at 214 Main Street, a short
                walk from the town center.
              </p>
            </div>
            <p style={{ fontSize: 13, color: '#5B6B7F', textAlign: 'center', margin: 'auto 0 0', lineHeight: 1.55 }}>
              Every numbered fact came from the page beside it — nothing invented, nothing stale.
            </p>
          </div>
        </article>

        <article style={panel} aria-label="Sample premium page facts">
          <PanelHead title="The page behind the answer" />
          <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
            <h3 style={{ fontFamily: serif, color: NAVY, fontSize: 25, margin: 0, lineHeight: 1.15 }}>Main Street Café</h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
              {FACTS.map((f) => (
                <li key={f.n} style={{ display: 'flex', gap: 11, alignItems: 'flex-start', background: '#F8FAFC', border: '1px solid #E1E8F0', borderRadius: 10, padding: '11px 13px', lineHeight: 1.5, color: '#2E3440' }}>
                  <Icon>{f.icon}</Icon>
                  <span><Marker n={f.n} /><strong style={{ color: NAVY }}>{f.label}:</strong> {f.text}</span>
                </li>
              ))}
            </ul>
            <p style={{ fontSize: 13, color: '#5B6B7F', textAlign: 'center', margin: 'auto 0 0', lineHeight: 1.55 }}>
              214 Main Street · Sample listing · Updated by the owner · Facts dated, never guessed
            </p>
          </div>
        </article>
      </div>

      <p style={{ textAlign: 'center', color: COPPER, fontWeight: 800, margin: '16px 0 26px', lineHeight: 1.6 }}>
        Clear facts in&nbsp; →&nbsp; a confident answer out&nbsp; →&nbsp; a visitor at the door
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, maxWidth: 860, margin: '0 auto' }}>
        {TILES.map((t) => (
          <div key={t.title} style={{ background: '#fff', borderTop: `4px solid ${BRASS}`, borderRadius: 12, padding: '22px 18px', textAlign: 'center', boxShadow: '0 2px 12px rgba(27,42,74,.08)', aspectRatio: '1 / 1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={COPPER} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginBottom: 8 }}>{t.icon}</svg>
            <h3 style={{ fontFamily: serif, color: NAVY, margin: '0 0 8px', fontSize: 20 }}>{t.title}</h3>
            <p style={{ margin: 0, color: SLATE, lineHeight: 1.6, fontSize: 15 }}>{t.body}</p>
          </div>
        ))}
      </div>

      <div style={{ background: DEEP, color: '#fff', borderRadius: 16, padding: '30px 24px', textAlign: 'center', marginTop: 26 }}>
        <h3 style={{ fontFamily: serif, fontSize: 26, margin: '0 0 10px' }}>What we won&rsquo;t promise</h3>
        <p style={{ maxWidth: 740, margin: '0 auto 12px', color: '#FFD9A8', fontWeight: 800, fontSize: 17 }}>
          No ranking guarantees. No magic files. No snake oil.
        </p>
        <p style={{ maxWidth: 740, margin: '0 auto', color: '#E8EDF3', lineHeight: 1.65 }}>
          AI assistants choose their own sources, and anyone who guarantees they&rsquo;ll pick your shop is selling
          something. What we do is the honest work underneath: clear facts, kept current, published in structured,
          machine-readable form on a page built to be read and cited. That is the best legitimate shot at being the
          answer — and it helps every visitor who finds the shop any other way, too.
        </p>
      </div>
    </section>
  );
}
