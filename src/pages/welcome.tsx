import { useState } from 'react';
import Seo from '../components/Seo';
import Link from 'next/link';
import { LogoLockup, LogoSeal } from '../components/Logo';
import { TOWNS, FEATURED_TOWN_SLUG, FEATURED_SHOP, getTown } from '../lib/towns';
import { Snowfall } from '../components/Seasonal';
import { LineIcon, IconTile } from '../components/Icons';

const GREEN = '#1B2A4A', BRICK = '#9A4E20', CREAM = '#F2F5F8', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";

const FEATURES = [
  { icon: 'map', title: 'A living map of Main Street', text: 'Every shop, café, and tasting room as a photo pin on a 3D map — tap for hours, specials, and directions. GPS shows what is near you right now.' },
  { icon: 'ticket', title: 'Coupon specials, one tap', text: 'Grab a one-time QR coupon for a shop’s special and show it at the counter. No clipping, no apps to juggle, no screenshots reused.' },
  { icon: 'spark', title: 'Plan my day', text: 'Tell us your time, interests, and budget. We build a walkable itinerary around opening hours — coffee in the morning, lunch at midday, history in between.' },
  { icon: 'landmark', title: 'History where you stand', text: 'Bronze markers tell the town’s story on the spot — the oldest building, the market house jail, the hotel where Lincoln spoke.' },
  { icon: 'accessible', title: 'Accessibility first', text: 'Filter for step-free entrances, see accessibility notes before you go, and plan a day that works for everyone in your group.' },
  { icon: 'install', title: 'Installs like an app', text: 'Add it to your home screen in seconds. It opens full-screen and keeps working when small-town signal gets spotty.' },
];

export default function Welcome() {
  const [playing,setPlaying]=useState(false);
  const live = TOWNS.filter((t) => !t.comingSoon);
  const soon = TOWNS.filter((t) => t.comingSoon);
  return (
    <div style={{ background: CREAM, minHeight: '100vh', color: '#2E3440' }}>
      <Seo title="Main & Muse — small-town visitor guide" description="Main & Muse — small-town visitor guide. Free for visitors, no app download or account. Shops list free; Premium $79.99/month (first 3 months $49.99), Premium Plus $149.99/month (first 3 months $99.99). Hidden gems on main streets around the world." path="/" />
      {/* Hero */}
      <header style={{ position: 'relative', color: 'white' }}>
        <img src="/images/galena-main-street.webp" alt="Illustrative photo of a historic brick main street in morning light"
          style={{ width: '100%', height: 'min(52vh, 520px)', minHeight: 380, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.42), rgba(16,26,46,0.10) 45%, rgba(16,26,46,0.72))' }} />
        <Snowfall />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <LogoLockup size={60} dark />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 58px', maxWidth: 860, margin: '0 auto' }}>
          <p style={{ letterSpacing: 3, fontSize: 12, fontWeight: 800, color: '#FFD9A8', textTransform: 'uppercase', margin: '0 0 10px' }}>Free visitor guide · No app download</p>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(32px, 6vw, 52px)', lineHeight: 1.08, margin: '0 0 12px' }}>
            Hidden gems on main<br />streets around the world.
          </h1>
          <p style={{ fontSize: 'clamp(16px, 2.6vw, 20px)', lineHeight: 1.55, maxWidth: 620, margin: '0 0 22px', color: '#E6EDF4' }}>
            Shops, deals, history and a day planned around you — in Galena, Fredericksburg &amp; Cottonwood, plus a St Andrews, Scotland showcase preview.
          </p>
        </div>
      </header>

      {/* Town selector card — overlaps hero, primary action */}
      <div style={{ maxWidth: 860, margin: '-44px auto 0', padding: '0 20px', position: 'relative', zIndex: 2 }}>
        <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 14px 34px rgba(16,26,46,0.22)', padding: '20px 20px 22px', border: '1px solid #D5DEE8' }}>
          <label htmlFor="town-select" style={{ display: 'block', fontFamily: serif, fontSize: 20, color: GREEN, marginBottom: 10 }}>Where are you headed?</label>
          <select id="town-select" aria-label="Choose a town" defaultValue=""
            onChange={(e) => { if (e.target.value) window.location.href = e.target.value; }}
            style={{ width: '100%', background: CREAM, color: GREEN, border: '1.5px solid #B9C7D8', padding: '15px 16px', borderRadius: 10, fontWeight: 800, fontSize: 17, cursor: 'pointer', marginBottom: 12 }}>
            <option value="">Choose a town…</option>
            {TOWNS.filter((t) => !t.comingSoon).map((t) => (
              <option key={t.slug} value={`/town/${t.slug}`}>{t.name}, {t.state}{t.showcase ? ' — showcase preview' : ''}</option>
            ))}
            {TOWNS.filter((t) => t.comingSoon).map((t) => (
              <option key={t.slug} value="" disabled>{t.name}, {t.state} — coming soon</option>
            ))}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Link href="/map" style={{ background: GOLD, color: '#2E3440', textDecoration: 'none', padding: '15px 10px', borderRadius: 10, fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, minHeight: 54, boxSizing: 'border-box' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>
              Explore the map
            </Link>
            <Link href="/deals" style={{ background: GREEN, color: 'white', textDecoration: 'none', padding: '15px 10px', borderRadius: 10, fontWeight: 800, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, minHeight: 54, boxSizing: 'border-box' }}>
              <LineIcon name="ticket" size={20} />
              Today&rsquo;s deals
            </Link>
          </div>
        </div>
      </div>

      
      {/* Demo video facade — poster + play, loads player only on tap */}
      <section style={{ maxWidth: 860, margin: '22px auto 0', padding: '0 20px' }}>
        <div style={{ position:'relative', borderRadius:12, overflow:'hidden', border:`1px solid ${GOLD}`, background:'#101A2E' }}>
          {playing ? <video src="/video/demo.mp4" poster="/images/museville-main-street.webp" controls autoPlay playsInline style={{width:'100%',display:'block',aspectRatio:'16/9',background:'#101A2E'}} /> : <>
          <img src="/images/museville-main-street.webp" alt="Museville sample showcase town at golden hour (illustrative photo)" style={{width:'100%',height:'min(46vw,420px)',minHeight:240,objectFit:'cover',display:'block',opacity:0.92}} />
          <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,background:'linear-gradient(180deg,rgba(16,26,46,.18),rgba(16,26,46,.62))',padding:20,textAlign:'center'}}>
            <button type="button" onClick={()=>setPlaying(true)} aria-label="Watch the Main and Muse tour video" style={{width:76,height:76,borderRadius:'50%',background:GOLD,color:'#101A2E',border:'none',cursor:'pointer',fontSize:30,paddingLeft:5,boxSizing:'border-box'}}>▶</button>
            <div style={{color:'white',fontFamily:serif,fontSize:'clamp(22px,4vw,32px)'}}>Watch the tour — 4 minutes</div>
            <div style={{color:'#E6EDF4',maxWidth:560,lineHeight:1.5}}>See Museville, the finished picture, and how a town gets there. Hidden gems on main streets around the world.</div>
          </div></>}
        </div>
      </section>

      {/* Talk to the planner — flagship */}
      <section style={{ maxWidth: 860, margin: '22px auto 0', padding: '0 20px' }}>
        <Link href="/plan" style={{ display: 'flex', alignItems: 'center', gap: 16, background: `linear-gradient(135deg,#101A2E,${GREEN})`, color: 'white', textDecoration: 'none', borderRadius: 12, padding: '22px 22px', border: `1px solid ${GOLD}` }}>
          <span style={{ flexShrink: 0, width: 58, height: 58, borderRadius: 12, background: GOLD, color: '#2E3440', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
          </span>
          <span>
            <span style={{ display: 'block', fontFamily: serif, fontSize: 23, lineHeight: 1.2 }}>Talk to Main & Muse</span>
            <span style={{ display: 'block', color: '#D7E1EE', lineHeight: 1.55, marginTop: 4 }}>
              “Romantic afternoon, under $100, step-free.” Say your time, budget, and mood — get a walkable day plan in seconds, then tweak it.
            </span>
          </span>
          <span style={{ marginLeft: 'auto', fontSize: 24, color: '#FFD9A8' }} aria-hidden="true">→</span>
        </Link>
      </section>

      {/* Features */}
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '44px 20px 10px' }}>
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '0 0 6px' }}>Everything a visitor needs, nothing they don’t</h2>
        <p style={{ color: '#4A5568', fontSize: 17, lineHeight: 1.55, maxWidth: 680 }}>
          Built for the way people actually stroll a main street — phone in one hand, coffee in the other.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16, margin: '24px 0 10px' }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 22 }}>
              <IconTile name={f.icon} />
              <h3 style={{ fontFamily: serif, fontSize: 20, color: GREEN, margin: '10px 0 6px' }}>{f.title}</h3>
              <p style={{ color: '#555', lineHeight: 1.6, margin: 0 }}>{f.text}</p>
            </div>
          ))}
        </div>

        {/* Photo strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, margin: '30px 0' }}>
          {[
            ['/images/cafe-counter.webp', 'Cafés and coffee bars (illustrative photo)'],
            ['/images/step-free-entrance.webp', 'Shops with a story (illustrative photo)'],
            ['/images/cottonwood-old-town.webp', 'Golden hour on Main Street (illustrative photo)'],
          ].map(([src, cap]) => (
            <figure key={cap} style={{ margin: 0 }}>
              <img src={src} alt={cap} style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 16, display: 'block' }} />
              <figcaption style={{ color: '#4A5568', fontSize: 14, marginTop: 7, fontStyle: 'italic' }}>{cap}</figcaption>
            </figure>
          ))}
        </div>


        {/* Featured this month */}
        {(() => { const ft = getTown(FEATURED_TOWN_SLUG); return (
        <section style={{ margin: '34px 0 6px' }}>
          <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '0 0 14px' }}>Featured this month</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16 }}>
            <Link href={`/town/${ft.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', background: 'white', border: '1px solid #D5DEE8', height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <img src={ft.heroPhoto} alt={`Illustrative main-street photo for ${ft.name}, ${ft.state}`} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                  <span style={{ position: 'absolute', top: 14, left: 14, background: GOLD, color: '#2E3440', fontWeight: 900, fontSize: 13, padding: '6px 12px', borderRadius: 8 }}>TOWN OF THE MONTH</span>
                </div>
                <div style={{ padding: 22 }}>
                  <div style={{ fontFamily: serif, fontSize: 28, color: GREEN }}>{ft.name}, {ft.state}</div>
                  <p style={{ color: '#555', lineHeight: 1.6 }}>{ft.tagline}</p>
                  <span style={{ fontWeight: 800, color: BRICK }}>Explore {ft.name} →</span>
                </div>
              </div>
            </Link>
            <Link href={`/map?town=${FEATURED_SHOP.townSlug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ borderRadius: 12, overflow: 'hidden', background: 'white', border: '1px solid #D5DEE8', height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <img src={FEATURED_SHOP.photo} alt={FEATURED_SHOP.name} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                  <span style={{ position: 'absolute', top: 14, left: 14, background: BRICK, color: 'white', fontWeight: 900, fontSize: 13, padding: '6px 12px', borderRadius: 8 }}>SHOP OF THE MONTH</span>
                </div>
                <div style={{ padding: 22 }}>
                  <div style={{ fontFamily: serif, fontSize: 28, color: GREEN }}>{FEATURED_SHOP.name}</div>
                  <p style={{ color: '#5B6B7F', fontWeight: 700, margin: '4px 0' }}>{FEATURED_SHOP.category} · {FEATURED_SHOP.townLabel}</p>
                  <p style={{ color: '#555', lineHeight: 1.6 }}>{FEATURED_SHOP.blurb}</p>
                  <p style={{ fontWeight: 800, color: BRICK, display: 'flex', alignItems: 'center', gap: 8 }}><LineIcon name="ticket" size={18} /> {FEATURED_SHOP.special}</p>
                  <span style={{ fontWeight: 800, color: BRICK }}>Find it on the map →</span>
                </div>
              </div>
            </Link>
          </div>
        </section> ); })()}

        {/* Towns */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '26px 0 6px' }}>Now exploring</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16, margin: '16px 0' }}>
          {live.map((t) => (
            <Link key={t.slug} href={`/town/${t.slug}/`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: GREEN, color: 'white', borderRadius: 18, padding: 24 }}>
                <div style={{ fontFamily: serif, fontSize: 28 }}>{t.name}, {t.state}</div>
                {t.showcase && (
                  <span style={{ display: 'inline-block', background: GOLD, color: '#2E3440', fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '4px 10px', borderRadius: 8, marginTop: 8 }}>SHOWCASE PREVIEW</span>
                )}
                <p style={{ color: '#B9C7D8', lineHeight: 1.55 }}>{t.tagline}</p>
                <span style={{ fontWeight: 800, color: GOLD }}>Visit {t.name} →</span>
              </div>
            </Link>
          ))}
          {soon.map((t) => (
            <div key={t.slug} style={{ background: 'white', border: '1.5px dashed #A9BCD2', borderRadius: 18, padding: 24 }}>
              <div style={{ fontFamily: serif, fontSize: 28, color: '#64748C' }}>{t.name}, {t.state}</div>
              <p style={{ color: '#64748C', lineHeight: 1.55 }}>{t.tagline}</p>
              <span style={{ fontWeight: 700, color: BRICK }}>Coming soon</span>
            </div>
          ))}
          <Link href="/museville" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ background: '#101A2E', color: 'white', borderRadius: 18, padding: 24, border: `1px solid ${GOLD}`, height: '100%', boxSizing: 'border-box' }}>
              <div style={{ fontFamily: serif, fontSize: 28 }}>Museville</div>
              <span style={{ display: 'inline-block', background: GOLD, color: '#2E3440', fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '4px 10px', borderRadius: 8, marginTop: 8 }}>SAMPLE SHOWCASE TOWN</span>
              <p style={{ color: '#D7E1EE', lineHeight: 1.55 }}>Our fictional epitome town — chamber + EDC engaged, deals running, Gemstone standard. Hidden gems on main streets around the world.</p>
              <span style={{ fontWeight: 800, color: GOLD }}>See the finished picture →</span>
            </div>
          </Link>
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 24 }}>
            <div style={{ fontFamily: serif, fontSize: 28, color: GREEN }}>Your town next?</div>
            <p style={{ color: '#555', lineHeight: 1.55 }}>
              Main & Muse is expanding town by town. Chambers, tourism boards, and shop owners —
              we’d love to put your main street on the map.
            </p>
            <Link href="/claim" style={{ fontWeight: 800, color: BRICK, textDecoration: 'none' }}>Get in touch →</Link>
          </div>
        </div>

        {/* For businesses */}
        <section style={{ background: '#E4EBF2', border: '1px solid #D5DEE8', borderRadius: 12, padding: '30px 26px', margin: '34px 0' }}>
          <h2 style={{ fontFamily: serif, fontSize: 30, color: GREEN, marginTop: 0 }}>Own a shop on Main Street?</h2>
          <p style={{ color: '#555', fontSize: 17, lineHeight: 1.65, maxWidth: 720 }}>
            A free listing puts your photo pin on the map. A <strong>premium page</strong> is your mini-website —
            story, photos, menu or offerings, reviews, and a coupon special you control — editable by you
            from your phone, no web designer needed. Every redemption is counted, so you can see the
            foot traffic it brings through your door.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <Link href="/example" style={{ background: GREEN, color: 'white', textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 800 }}>
              See an example premium page
            </Link>
            <Link href="/add" style={{ background: 'white', color: GREEN, border: `1.5px solid ${GREEN}`, textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 700 }}>
              Add your business free
            </Link>
            <Link href="/pricing" style={{ background: GOLD, color: '#2E3440', textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 800 }}>
              See plans & pricing
            </Link>
          </div>
        </section>
      </main>

      <footer style={{ background: GREEN, color: '#B9C7D8', padding: '34px 20px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><LogoSeal size={72} /></div>
        <div style={{ fontFamily: serif, fontSize: 22, color: 'white' }}>Main & Muse</div>
        <p style={{ lineHeight: 1.6, maxWidth: 520, margin: '8px auto' }}>
          Hidden gems on main streets around the world — one guide, many main streets.
        </p>
        <p style={{ fontSize: 14 }}>
          <Link href="/map" style={{ color: '#FFD9A8' }}>Map</Link> · <Link href="/plan" style={{ color: '#FFD9A8' }}>Plan my day</Link> ·{' '}
          <Link href="/example" style={{ color: '#FFD9A8' }}>For businesses</Link> · <Link href="/about" style={{ color: '#FFD9A8' }}>About</Link> ·{' '}
          <Link href="/contact" style={{ color: '#FFD9A8' }}>Contact</Link> · <Link href="/privacy" style={{ color: '#FFD9A8' }}>Privacy</Link> ·{' '}
          <Link href="/terms" style={{ color: '#FFD9A8' }}>Terms</Link>
        </p>
        <p style={{ fontSize: 14, margin: '8px 0 0' }}>© 2026 Main & Muse. All rights reserved.</p>
      </footer>
    </div>
  );
}
