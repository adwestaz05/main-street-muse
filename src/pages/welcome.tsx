import Link from 'next/link';
import { LogoLockup, LogoMark } from '../components/Logo';
import { TOWNS } from '../lib/towns';

const GREEN = '#1E4A3C', BRICK = '#A3542F', CREAM = '#FAF7F0', GOLD = '#D99A16';
const serif = "Georgia, 'Times New Roman', serif";

const FEATURES = [
  { icon: '🗺️', title: 'A living map of Main Street', text: 'Every shop, café, and tasting room as a photo pin on a 3D map — tap for hours, specials, and directions. GPS shows what is near you right now.' },
  { icon: '🎟️', title: 'Coupon specials, one tap', text: 'Grab a one-time QR coupon for a shop’s special and show it at the counter. No clipping, no apps to juggle, no screenshots reused.' },
  { icon: '✨', title: 'Plan my day', text: 'Tell us your time, interests, and budget. We build a walkable itinerary around opening hours — coffee in the morning, lunch at midday, history in between.' },
  { icon: '🏛️', title: 'History where you stand', text: 'Bronze markers tell the town’s story on the spot — the oldest building, the market house jail, the hotel where Lincoln spoke.' },
  { icon: '♿', title: 'Accessibility first', text: 'Filter for step-free entrances, see accessibility notes before you go, and plan a day that works for everyone in your group.' },
  { icon: '📲', title: 'Installs like an app', text: 'Add it to your home screen in seconds. It opens full-screen and keeps working when small-town signal gets spotty.' },
];

export default function Welcome() {
  const live = TOWNS.filter((t) => !t.comingSoon);
  const soon = TOWNS.filter((t) => t.comingSoon);
  return (
    <div style={{ background: CREAM, minHeight: '100vh', color: '#2b2620' }}>
      {/* Hero */}
      <header style={{ position: 'relative', color: 'white' }}>
        <img src="https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1600" alt="A welcoming small-town café storefront"
          style={{ width: '100%', height: 'min(78vh, 640px)', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,40,32,0.42), rgba(20,40,32,0.10) 45%, rgba(20,40,32,0.72))' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <LogoLockup size={44} dark />
          <Link href="/" style={{ background: 'white', color: GREEN, textDecoration: 'none', padding: '10px 18px', borderRadius: 24, fontWeight: 700, fontSize: 15 }}>
            Open the map →
          </Link>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '28px 20px 34px', maxWidth: 860, margin: '0 auto' }}>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(34px, 7vw, 58px)', lineHeight: 1.08, margin: '0 0 12px' }}>
            Small towns, beautifully<br />easy to explore.
          </h1>
          <p style={{ fontSize: 'clamp(16px, 2.6vw, 20px)', lineHeight: 1.55, maxWidth: 620, margin: '0 0 22px', color: '#f0e9d8' }}>
            Main Street Muse turns a historic downtown into your pocket guide — shops, coupon
            specials, local history, and a day planned around your time, budget, and accessibility needs.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/" style={{ background: GOLD, color: '#2b2620', textDecoration: 'none', padding: '14px 24px', borderRadius: 28, fontWeight: 800, fontSize: 16 }}>
              🗺️ Explore Galena, IL
            </Link>
            <Link href="/plan" style={{ background: 'rgba(255,255,255,0.14)', color: 'white', border: '1.5px solid white', textDecoration: 'none', padding: '14px 24px', borderRadius: 28, fontWeight: 700, fontSize: 16 }}>
              ✨ Plan my day
            </Link>
          </div>
        </div>
      </header>

      {/* Features */}
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '44px 20px 10px' }}>
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '0 0 6px' }}>Everything a visitor needs, nothing they don’t</h2>
        <p style={{ color: '#6b5f4d', fontSize: 17, lineHeight: 1.55, maxWidth: 680 }}>
          Built for the way people actually stroll a main street — phone in one hand, coffee in the other.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16, margin: '24px 0 10px' }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: 'white', border: '1px solid #e7e0d2', borderRadius: 18, padding: 22 }}>
              <div style={{ fontSize: 32 }}>{f.icon}</div>
              <h3 style={{ fontFamily: serif, fontSize: 20, color: GREEN, margin: '10px 0 6px' }}>{f.title}</h3>
              <p style={{ color: '#555', lineHeight: 1.6, margin: 0 }}>{f.text}</p>
            </div>
          ))}
        </div>

        {/* Photo strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, margin: '30px 0' }}>
          {[
            ['https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800', 'Cafés and coffee bars'],
            ['https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=800', 'Shops with a story'],
            ['https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', 'Dinner on Main Street'],
          ].map(([src, cap]) => (
            <figure key={cap} style={{ margin: 0 }}>
              <img src={src} alt={cap} style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 16, display: 'block' }} />
              <figcaption style={{ color: '#6b5f4d', fontSize: 14, marginTop: 7, fontStyle: 'italic' }}>{cap}</figcaption>
            </figure>
          ))}
        </div>

        {/* Towns */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '26px 0 6px' }}>Now exploring</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16, margin: '16px 0' }}>
          {live.map((t) => (
            <Link key={t.slug} href={`/?town=${t.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: GREEN, color: 'white', borderRadius: 18, padding: 24 }}>
                <div style={{ fontFamily: serif, fontSize: 28 }}>{t.name}, {t.state}</div>
                <p style={{ color: '#d8cfba', lineHeight: 1.55 }}>{t.tagline}</p>
                <span style={{ fontWeight: 800, color: GOLD }}>Visit {t.name} →</span>
              </div>
            </Link>
          ))}
          {soon.map((t) => (
            <div key={t.slug} style={{ background: 'white', border: '1.5px dashed #cbbfa5', borderRadius: 18, padding: 24 }}>
              <div style={{ fontFamily: serif, fontSize: 28, color: '#8a7a5f' }}>{t.name}, {t.state}</div>
              <p style={{ color: '#8a7a5f', lineHeight: 1.55 }}>{t.tagline}</p>
              <span style={{ fontWeight: 700, color: BRICK }}>Coming soon</span>
            </div>
          ))}
          <div style={{ background: 'white', border: '1px solid #e7e0d2', borderRadius: 18, padding: 24 }}>
            <div style={{ fontFamily: serif, fontSize: 28, color: GREEN }}>Your town next?</div>
            <p style={{ color: '#555', lineHeight: 1.55 }}>
              Main Street Muse is expanding town by town. Chambers, tourism boards, and shop owners —
              we’d love to put your main street on the map.
            </p>
            <Link href="/claim" style={{ fontWeight: 800, color: BRICK, textDecoration: 'none' }}>Get in touch →</Link>
          </div>
        </div>

        {/* For businesses */}
        <section style={{ background: '#F4EFE6', border: '1px solid #e7e0d2', borderRadius: 22, padding: '30px 26px', margin: '34px 0' }}>
          <h2 style={{ fontFamily: serif, fontSize: 30, color: GREEN, marginTop: 0 }}>Own a shop on Main Street?</h2>
          <p style={{ color: '#555', fontSize: 17, lineHeight: 1.65, maxWidth: 720 }}>
            A free listing puts your photo pin on the map. A <strong>premium page</strong> is your mini-website —
            story, photos, menu or offerings, reviews, and a coupon special you control — editable by you
            from your phone, no web designer needed. Every redemption is counted, so you can see the
            foot traffic it brings through your door.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <Link href="/example" style={{ background: GREEN, color: 'white', textDecoration: 'none', padding: '13px 22px', borderRadius: 26, fontWeight: 800 }}>
              See an example premium page
            </Link>
            <Link href="/add" style={{ background: 'white', color: GREEN, border: `1.5px solid ${GREEN}`, textDecoration: 'none', padding: '13px 22px', borderRadius: 26, fontWeight: 700 }}>
              Add your business free
            </Link>
            <Link href="/pricing" style={{ background: GOLD, color: '#2b2620', textDecoration: 'none', padding: '13px 22px', borderRadius: 26, fontWeight: 800 }}>
              See plans & pricing
            </Link>
          </div>
        </section>
      </main>

      <footer style={{ background: GREEN, color: '#d8cfba', padding: '34px 20px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><LogoMark size={52} /></div>
        <div style={{ fontFamily: serif, fontSize: 22, color: 'white' }}>Main Street Muse</div>
        <p style={{ lineHeight: 1.6, maxWidth: 520, margin: '8px auto' }}>
          Small towns, beautifully easy to explore. Launching in Galena, Illinois — more main streets soon.
        </p>
        <p style={{ fontSize: 14 }}>
          <Link href="/" style={{ color: GOLD }}>Map</Link> · <Link href="/plan" style={{ color: GOLD }}>Plan my day</Link> ·{' '}
          <Link href="/example" style={{ color: GOLD }}>For businesses</Link>
        </p>
      </footer>
    </div>
  );
}
