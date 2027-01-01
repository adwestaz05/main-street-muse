import { useState } from 'react';
import Seo from '../components/Seo';
import Link from 'next/link';
import { TOWNS, FEATURED_TOWN_SLUG, FEATURED_SHOP, getTown } from '../lib/towns';
import { Snowfall } from '../components/Seasonal';
import { LineIcon, IconTile } from '../components/Icons';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BG = '#F2F5F8', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";
const wrap: React.CSSProperties = { maxWidth: 1080, margin: '0 auto', padding: '0 20px' };
const h2: React.CSSProperties = { fontFamily: serif, fontSize: 32, color: NAVY, margin: '0 0 6px' };
const sub: React.CSSProperties = { color: '#4A5568', fontSize: 17, lineHeight: 1.55, maxWidth: 680, margin: 0 };

const FORK = [
  { href: '#towns', title: "I'm visiting", text: "See shops, deals and what's open today.",
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4-1 2-5z"/></svg> },
  { href: '/pricing', title: 'I own a shop', text: 'List free. Get your own page and coupons.',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10l1-5h14l1 5M4 10v10h16V10M9 20v-6h6v6"/></svg> },
  { href: '/chambers', title: 'I run the town', text: 'Chamber or town team? Bring your main street.',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10m4 11V10m6 11V10m4 11V10M2 10l10-6 10 6z"/></svg> },
];

const REAL_TOWNS = [
  { slug: 'galena', blurb: 'A brick main street that time kept — shops, cafés and history in a short walk.' },
  { slug: 'fredericksburg-tx', blurb: 'German heritage, wine tasting and a main street made for strolling.' },
  { slug: 'cottonwood-az', blurb: 'Old Town charm in the Verde Valley — food, wine and red-rock views.' },
];

const FEATURES = [
  { icon: 'map', title: 'Tap a shop on the map', text: "Every shop and café on one map. Tap for hours, today's special, and how to walk or drive there." },
  { icon: 'ticket', title: 'Grab a coupon', text: "One tap gets a coupon code for a shop's special. Show it at the counter. Shops can see how many coupons were used." },
  { icon: 'spark', title: 'Plan my day', text: 'Say your time, budget and mood — “romantic afternoon, under $100, step-free” — and get a simple day plan built around opening hours.' },
  { icon: 'landmark', title: 'History where you stand', text: "Markers tell the town's story on the spot — the oldest building, the old jail, the hotel where Lincoln spoke." },
  { icon: 'accessible', title: 'Easy for everyone', text: 'Filter for step-free entrances — no steps at the door — and check access notes before you go.' },
  { icon: 'install', title: 'Save it to your phone', text: 'Add it to your home screen in seconds. It opens like an app and keeps working when signal gets spotty.' },
];

export default function Welcome() {
  const [playing, setPlaying] = useState(false);
  const ft = getTown(FEATURED_TOWN_SLUG);
  return (
    <div style={{ background: BG, minHeight: '100vh', color: '#2E3440' }}>
      <Seo title="Main & Muse — small-town visitor guide" description="Main & Muse — small-town visitor guide. Free for visitors, no app download or account. Shops list free; Premium $79.99/month (first 3 months $49.99), Premium Plus $149.99/month (first 3 months $99.99). Hidden gems on main streets around the world." path="/" />

      {/* Hero — plain line first, slogan as kicker */}
      <header style={{ position: 'relative', color: 'white' }}>
        <img src="/images/galena-main-street.webp" alt="Illustrative photo of a historic brick main street in morning light"
          style={{ width: '100%', height: 'min(54vh, 520px)', minHeight: 400, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.55), rgba(16,26,46,0.25) 45%, rgba(16,26,46,0.88))' }} />
        <Snowfall />
        <div style={{ ...wrap, position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 88px' }}>
          <p style={{ display: 'inline-block', letterSpacing: 3, fontSize: 12, fontWeight: 800, color: '#FFD9A8', background: DEEP, textTransform: 'uppercase', margin: '0 0 12px', padding: '7px 12px', borderRadius: 4 }}>Free visitor guide · No download</p>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(32px, 6vw, 52px)', lineHeight: 1.08, margin: '0 0 12px', maxWidth: 760 }}>
            Free guide to small towns.
          </h1>
          <p style={{ fontSize: 'clamp(17px, 2.6vw, 21px)', lineHeight: 1.55, maxWidth: 640, margin: 0, color: '#E6EDF4' }}>
            Pick a town, see what&rsquo;s open, plan your day. No download, no account. Hidden gems on main streets around the world.
          </p>
          <p style={{ margin: '20px 0 0' }}>
            <Link href="#towns" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 18, padding: '16px 28px', borderRadius: 8, minHeight: 56, background: GOLD, color: DEEP, boxSizing: 'border-box' }}>Explore a town →</Link>
          </p>
        </div>
      </header>

      {/* Plain fork — above the fold, overlaps hero */}
      <div style={{ ...wrap, marginTop: -44, position: 'relative', zIndex: 2 }}>
        <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 8, boxShadow: '0 14px 34px rgba(16,26,46,0.20)', padding: 20 }}>
          <h2 style={{ fontFamily: serif, fontSize: 24, color: NAVY, margin: '0 0 4px' }}>Who are you here as?</h2>
          <p style={{ margin: '0 0 14px', color: '#4A5568' }}>Pick one — we&rsquo;ll show you the right door.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 10 }}>
            {FORK.map((f) => (
              <Link key={f.title} href={f.href} style={{ display: 'flex', gap: 14, alignItems: 'center', textDecoration: 'none', color: NAVY, border: '1.5px solid #B9C7D8', borderRadius: 8, padding: 16, minHeight: 72, background: 'white', boxSizing: 'border-box' }}>
                <span style={{ flex: '0 0 48px', width: 48, height: 48, borderRadius: 8, background: NAVY, color: '#FFD9A8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{f.icon}</span>
                <span>
                  <b style={{ fontSize: 18, display: 'block' }}>{f.title}</b>
                  <span style={{ color: '#4A5568', lineHeight: 1.45 }}>{f.text}</span>
                </span>
              </Link>
            ))}
          </div>
          {/* Fun actions up */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
            <Link href="/plan" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, textAlign: 'center', background: GOLD, color: DEEP, boxSizing: 'border-box' }}>
              Plan my day
            </Link>
            <Link href="/deals" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, textAlign: 'center', background: NAVY, color: 'white', boxSizing: 'border-box' }}>
              <LineIcon name="ticket" size={20} /> Grab today&rsquo;s deals
            </Link>
          </div>
          {/* Town dropdown — quick jump, below the fork */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 10, marginTop: 14, alignItems: 'end' }}>
            <div>
              <label htmlFor="town-select" style={{ display: 'block', fontFamily: serif, fontSize: 18, color: NAVY, marginBottom: 8 }}>Where are you headed?</label>
              <select id="town-select" aria-label="Choose a town" defaultValue=""
                onChange={(e) => { if (e.target.value) window.location.href = e.target.value; }}
                style={{ width: '100%', background: BG, color: NAVY, border: '1.5px solid #B9C7D8', padding: '15px 16px', borderRadius: 8, fontWeight: 800, fontSize: 17, cursor: 'pointer', minHeight: 54, boxSizing: 'border-box' }}>
                <option value="">Choose a town…</option>
                {TOWNS.filter((t) => !t.comingSoon).map((t) => (
                  <option key={t.slug} value={`/town/${t.slug}`}>{t.name}, {t.state}{t.showcase ? ' — showcase town' : ''}</option>
                ))}
                {TOWNS.filter((t) => t.comingSoon).map((t) => (
                  <option key={t.slug} value="" disabled>{t.name}, {t.state} — coming soon</option>
                ))}
              </select>
            </div>
            <Link href="/map" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, background: 'white', color: NAVY, border: `1.5px solid ${NAVY}`, boxSizing: 'border-box' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>
              Explore the map
            </Link>
          </div>
        </div>
      </div>

      <main style={wrap}>
        {/* Real towns first */}
        <section id="towns" style={{ paddingTop: 38 }}>
          <h2 style={h2}>Start with a real town</h2>
          <p style={sub}>These towns are live now. Tap one to see its shops, deals and history.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16, margin: '20px 0' }}>
            {REAL_TOWNS.map(({ slug, blurb }) => { const t = getTown(slug); return (
              <Link key={slug} href={`/town/${t.slug}/`} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 8, overflow: 'hidden', textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <img src={t.heroPhoto} alt={`Illustrative main-street photo for ${t.name}, ${t.state}`} style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: 18 }}>
                  <h3 style={{ fontFamily: serif, fontSize: 26, color: NAVY, margin: '0 0 6px' }}>{t.name}, {t.state}</h3>
                  <p style={{ color: '#4A5568', lineHeight: 1.55, margin: '0 0 10px' }}>{blurb}</p>
                  <span style={{ fontWeight: 900, color: COPPER }}>Explore {t.name} →</span>
                </div>
              </Link>
            ); })}
          </div>
          <p style={{ color: '#4A5568', lineHeight: 1.6, margin: 0 }}>
            Also exploring: <Link href="/town/tuba-city-az/" style={{ color: COPPER, fontWeight: 800 }}>Tuba City, AZ</Link> — our field-test town.
          </p>
        </section>

        {/* What you can do */}
        <section style={{ paddingTop: 38 }}>
          <h2 style={h2}>What you can do here</h2>
          <p style={sub}>Like a treasure map for little towns — tap a shop to see when it&rsquo;s open, grab a coupon, and plan your whole day of walking around.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 14, margin: '20px 0' }}>
            {FEATURES.map((f) => (
              <div key={f.title} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 8, padding: 20 }}>
                <IconTile name={f.icon} />
                <h3 style={{ fontFamily: serif, fontSize: 20, color: NAVY, margin: '8px 0 6px' }}>{f.title}</h3>
                <p style={{ color: '#4A5568', lineHeight: 1.6, margin: 0 }}>{f.text}</p>
              </div>
            ))}
          </div>
          {/* Talk to the planner */}
          <Link href="/plan" style={{ display: 'flex', alignItems: 'center', gap: 16, background: `linear-gradient(135deg,${DEEP},${NAVY})`, color: 'white', textDecoration: 'none', borderRadius: 8, padding: 22, border: `1px solid ${GOLD}` }}>
            <span style={{ flexShrink: 0, width: 58, height: 58, borderRadius: 8, background: GOLD, color: DEEP, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
            </span>
            <span>
              <span style={{ display: 'block', fontFamily: serif, fontSize: 23, lineHeight: 1.2 }}>Talk to Main &amp; Muse</span>
              <span style={{ display: 'block', color: '#D7E1EE', lineHeight: 1.55, marginTop: 4 }}>
                “Romantic afternoon, under $100, step-free.” Say your time, budget, and mood — get a simple day plan in seconds, then tweak it.
              </span>
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 24, color: '#FFD9A8' }} aria-hidden="true">→</span>
          </Link>
        </section>

        {/* Featured this month */}
        <section style={{ paddingTop: 38 }}>
          <h2 style={h2}>Featured this month</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16, margin: '16px 0' }}>
            <Link href={`/town/${ft.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ borderRadius: 8, overflow: 'hidden', background: 'white', border: '1px solid #D5DEE8', height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <img src={ft.heroPhoto} alt={`Illustrative main-street photo for ${ft.name}, ${ft.state}`} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                  <span style={{ position: 'absolute', top: 14, left: 14, background: GOLD, color: DEEP, fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '5px 10px', borderRadius: 4 }}>TOWN OF THE MONTH</span>
                </div>
                <div style={{ padding: 22 }}>
                  <div style={{ fontFamily: serif, fontSize: 28, color: NAVY }}>{ft.name}, {ft.state}</div>
                  <p style={{ color: '#4A5568', lineHeight: 1.6 }}>{ft.tagline}</p>
                  <span style={{ fontWeight: 800, color: COPPER }}>Explore {ft.name} →</span>
                </div>
              </div>
            </Link>
            <Link href={`/map?town=${FEATURED_SHOP.townSlug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ borderRadius: 8, overflow: 'hidden', background: 'white', border: '1px solid #D5DEE8', height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <img src={FEATURED_SHOP.photo} alt={FEATURED_SHOP.name} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                  <span style={{ position: 'absolute', top: 14, left: 14, background: COPPER, color: 'white', fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '5px 10px', borderRadius: 4 }}>SHOP OF THE MONTH</span>
                </div>
                <div style={{ padding: 22 }}>
                  <div style={{ fontFamily: serif, fontSize: 28, color: NAVY }}>{FEATURED_SHOP.name}</div>
                  <p style={{ color: '#5B6B7F', fontWeight: 700, margin: '4px 0' }}>{FEATURED_SHOP.category} · {FEATURED_SHOP.townLabel}</p>
                  <p style={{ color: '#4A5568', lineHeight: 1.6 }}>{FEATURED_SHOP.blurb}</p>
                  <p style={{ fontWeight: 800, color: COPPER, display: 'flex', alignItems: 'center', gap: 8 }}><LineIcon name="ticket" size={18} /> {FEATURED_SHOP.special}</p>
                  <span style={{ fontWeight: 800, color: COPPER }}>Find it on the map →</span>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Finished example — Museville after real towns */}
        <section style={{ paddingTop: 38 }}>
          <h2 style={h2}>See a finished example</h2>
          <p style={{ ...sub, marginBottom: 20 }}>After the real towns: our sample town shows what a main street looks like when everyone joins in.</p>
          <div style={{ background: DEEP, color: 'white', border: `1px solid ${GOLD}`, borderRadius: 8, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
            <img src="/images/museville-main-street.webp" alt="Museville sample showcase town at golden hour (illustrative photo)" style={{ width: '100%', height: '100%', minHeight: 220, objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: 22 }}>
              <span style={{ display: 'inline-block', background: GOLD, color: DEEP, fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '4px 10px', borderRadius: 4, marginBottom: 8 }}>SAMPLE TOWN — NOT A REAL PLACE</span>
              <h3 style={{ fontFamily: serif, color: 'white', fontSize: 28, margin: '0 0 8px' }}>Museville</h3>
              <p style={{ color: '#D7E1EE', lineHeight: 1.6 }}>
                Museville is made up, on purpose. The chamber and the town&rsquo;s business team work together, shops run deals every week, and visitors plan their day in one place. Towns that reach that standard earn our Gemstone badge — a gold star for a main street that has it all working.
              </p>
              <p><Link href="/museville" style={{ fontWeight: 900, color: '#FFD9A8' }}>See the finished picture →</Link></p>
              <p style={{ marginBottom: 0 }}><Link href="/town/st-andrews-scotland/" style={{ fontWeight: 900, color: '#FFD9A8' }}>Also showcasing: St Andrews, Scotland →</Link></p>
            </div>
          </div>
        </section>

        {/* Tour video — deliberate home below the example */}
        <section style={{ paddingTop: 38 }}>
          <h2 style={h2}>Watch the tour</h2>
          <p style={{ ...sub, marginBottom: 20 }}>Four minutes: how a visit works, and how a town gets to the finished picture.</p>
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: `1px solid ${GOLD}`, background: DEEP }}>
            {playing ? (
              <video src="/video/demo.mp4" poster="/images/museville-main-street.webp" controls autoPlay playsInline style={{ width: '100%', display: 'block', aspectRatio: '16/9', background: DEEP }} />
            ) : (<>
              <img src="/images/museville-main-street.webp" alt="Museville sample showcase town at golden hour (illustrative photo)" style={{ width: '100%', height: 'min(46vw,420px)', minHeight: 240, objectFit: 'cover', display: 'block', opacity: 0.92 }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, background: 'linear-gradient(180deg,rgba(16,26,46,.18),rgba(16,26,46,.62))', padding: 20, textAlign: 'center' }}>
                <button type="button" onClick={() => setPlaying(true)} aria-label="Watch the Main and Muse tour video" style={{ width: 76, height: 76, borderRadius: '50%', background: GOLD, color: DEEP, border: 'none', cursor: 'pointer', fontSize: 30, paddingLeft: 5, boxSizing: 'border-box' }}>▶</button>
                <div style={{ color: 'white', fontFamily: serif, fontSize: 'clamp(22px,4vw,32px)' }}>Watch the tour — 4 minutes</div>
                <div style={{ color: '#E6EDF4', maxWidth: 560, lineHeight: 1.5 }}>See Museville, the finished picture, and how a town gets there. Hidden gems on main streets around the world.</div>
              </div>
            </>)}
          </div>
        </section>

        {/* For shop owners */}
        <section style={{ padding: '38px 0 44px' }}>
          <h2 style={h2}>Own a shop on Main Street?</h2>
          <p style={sub}>
            A free listing puts your shop on the map. Your own page (our Premium page) adds your story, photos, menu and a coupon you control — edit it from your phone, no web designer needed. You can see how many people used your coupon, so you know it brought folks through the door.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10, marginTop: 18, maxWidth: 860 }}>
            <Link href="/example" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, textAlign: 'center', background: NAVY, color: 'white', boxSizing: 'border-box' }}>See an example shop page</Link>
            <Link href="/add" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, textAlign: 'center', background: 'white', color: NAVY, border: `1.5px solid ${NAVY}`, boxSizing: 'border-box' }}>Add your business free</Link>
            <Link href="/pricing" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 16, padding: '15px 10px', borderRadius: 8, minHeight: 54, textAlign: 'center', background: GOLD, color: DEEP, boxSizing: 'border-box' }}>See plans &amp; pricing</Link>
          </div>
          <p style={{ color: '#4A5568', lineHeight: 1.6, marginTop: 22 }}>
            Your town next? Chambers, tourism boards, and shop owners — <Link href="/chambers" style={{ color: COPPER, fontWeight: 800 }}>bring your main street →</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
