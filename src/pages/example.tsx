import Seo from '../components/Seo';
import { useState } from 'react';
import Link from 'next/link';
import { THEMES, ACCENTS, getTheme } from '../lib/themes';
import { AMENITIES, AmenityIcon } from '../lib/amenities';

// Fictional example premium page — what a paying shop's mini-website looks like.
const MENU: [string, [string, string, string, string?][]][] = [
  ['Breakfast', [
    ['Main Street Skillet', 'Eggs, smoked bacon, crispy potatoes, cheddar, sourdough toast.', '$14', 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400'],
    ['Buttermilk Pancakes', 'Whipped honey butter and warm maple syrup. Add blueberries +$2.', '$11', 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400'],
    ['Garden Veggie Omelet', 'Three eggs, peppers, spinach, mushrooms, goat cheese.', '$13', 'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=400'],
  ]],
  ['Lunch', [
    ['Copper Kettle Burger', 'Half-pound local beef, aged cheddar, house pickles, brioche bun.', '$16', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'],
    ['Chicken Pot Pie', 'Our signature since 1998 — flaky crust, creamy filling, side salad.', '$15', 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400'],
    ['Harvest Grain Bowl', 'Quinoa, roasted vegetables, greens, tahini dressing. Vegan.', '$13', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'],
  ]],
  ['Bakery & Coffee', [
    ['Cinnamon Roll', 'Baked every morning, cream-cheese frosting.', '$6', 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=400'],
    ['Espresso Drinks', 'Latte, cappuccino, seasonal specials. Oat milk available.', '$4–6', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400'],
    ['Whole Pies to Go', 'Apple, pecan, or seasonal fruit. Order a day ahead.', '$24', 'https://images.unsplash.com/photo-1621743478914-cc8a86d7e7b5?w=400'],
  ]],
];
const REVIEWS = [
  { name: 'Sarah M.', stars: 5, text: 'Stopped in during a Galena weekend and the pot pie lived up to the hype. Staff treated us like regulars.' },
  { name: 'Tom & Lisa', stars: 5, text: 'Step-free entrance, roomy tables, and the best cinnamon roll on Main Street. We plan our trips around breakfast here.' },
  { name: 'Marcus D.', stars: 4, text: 'Busy on Saturday mornings — worth the short wait. Great coffee, fair prices.' },
];
const GALLERY = [
  '/images/cafe-counter.webp',
  '/images/fredericksburg-cafe.webp',
  '/images/step-free-entrance.webp',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
  'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=800',
];
export default function Example() {
  const [themeId, setThemeId] = useState('arch');
  const [accent, setAccent] = useState<string | null>(null);
  const [font, setFont] = useState<string | null>(null);
  const theme = getTheme(themeId, accent, font);
  const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: theme.primary, color: 'white', textDecoration: 'none', padding: '11px 18px', borderRadius: Math.min(theme.radius, 12), fontSize: 14, fontWeight: 700, minHeight: 44, boxSizing: 'border-box' };
  const card: React.CSSProperties = { background: theme.card, border: '1px solid #D5DEE8', borderRadius: Math.min(theme.radius, 12), padding: 18, marginBottom: 14, color: theme.ink };
  return (
    <div style={{ background: theme.bg, minHeight: '100vh', color: theme.ink }}>
      <Seo title="Example Premium Page — Main & Muse" description="See what a Premium Page mini-website looks like for a small-town shop: menu, specials, photos, reviews, and six designs to make it yours." path="/example/" />
      <Link href="/map/" aria-label="Close and back to map"
        style={{ position: 'fixed', top: 14, right: 14, zIndex: 50, width: 42, height: 42, borderRadius: '50%', background: 'rgba(16,26,46,0.85)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, textDecoration: 'none', boxShadow: '0 3px 10px rgba(0,0,0,0.35)' }}>
        ✕
      </Link>
      <div style={{ position: 'relative' }}>
        <img src="/images/step-free-entrance.webp" alt="Illustrative photo of a step-free café entrance (example page)"
          style={{ width: '100%', height: '46vh', minHeight: 300, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '42px 18px 16px', background: 'linear-gradient(transparent, rgba(10,25,18,0.85))', color: 'white' }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>EXAMPLE PREMIUM PAGE ★</div>
          <h1 style={{ margin: '4px 0', fontSize: 34, fontFamily: theme.headlineFont }}>The Copper Kettle Café</h1>
          <div>★★★★★ 4.8 · 126 reviews · Café · Galena, IL · <span title="Accessible" aria-label="Accessible">♿</span></div>
        </div>
      </div>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <a href="tel:+18155550134" style={btn}>Call</a>
          <a href="sms:+18155550134" style={btn}>Text</a>
          <a href="https://www.google.com/maps/dir/?api=1&destination=Galena+Main+Street+IL" target="_blank" rel="noopener noreferrer" style={btn}>Directions</a>
          <span style={{ ...btn, background: theme.accent, color: theme.dark && !accent ? '#241A33' : 'white', gap: 8, paddingLeft: 6 }}>
            <img src="https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=200" alt="" style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: '50%' }} />
            Today: Free cinnamon roll with any entrée
          </span>
        </div>

        <section aria-label="Design customizer" style={{ ...card, borderTop: `4px solid ${theme.accent}` }}>
          <h2 style={{ margin: '0 0 4px', fontFamily: theme.headlineFont, color: theme.primary }}>Make it yours — try the 6 designs</h2>
          <p style={{ color: theme.muted, lineHeight: 1.6, margin: '0 0 14px', fontSize: 14 }}>
            Premium shops pick a design, an accent color, and a headline style. We help same-category shops in a town avoid matching designs.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(118px,1fr))', gap: 8 }}>
            {THEMES.map((t) => (
              <button key={t.id} type="button" onClick={() => setThemeId(t.id)} aria-pressed={themeId === t.id}
                style={{ textAlign: 'left', background: themeId === t.id ? t.primary : 'white', color: themeId === t.id ? 'white' : t.primary, border: `1.5px solid ${t.primary}`, borderRadius: 12, padding: '10px 12px', cursor: 'pointer', fontFamily: 'inherit' }}>
                <span style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                  <span style={{ width: 16, height: 16, borderRadius: '50%', background: t.primary, border: '2px solid white' }} />
                  <span style={{ width: 16, height: 16, borderRadius: '50%', background: t.accent, border: '2px solid white' }} />
                </span>
                <strong style={{ display: 'block', fontSize: 14 }}>{t.name}</strong>
                <span style={{ fontSize: 11.5, opacity: 0.85, lineHeight: 1.35, display: 'block', marginTop: 2 }}>{t.blurb}</span>
                <span style={{ fontSize: 11, opacity: 0.75, lineHeight: 1.35, display: 'block', marginTop: 4 }}><strong>Best for:</strong> {t.bestFor}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginTop: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: theme.primary }}>Accent</span>
            {ACCENTS.map((a) => (
              <button key={a} type="button" aria-label={`Accent ${a}`} onClick={() => setAccent(a)}
                style={{ width: 34, height: 34, borderRadius: '50%', background: a, border: accent === a ? `3px solid ${theme.primary}` : '2px solid white', boxShadow: '0 2px 6px rgba(0,0,0,0.25)', cursor: 'pointer' }} />
            ))}
            <span style={{ fontSize: 13, fontWeight: 800, color: theme.primary, marginLeft: 6 }}>Headlines</span>
            {['serif', 'sans'].map((f) => (
              <button key={f} type="button" onClick={() => setFont(f)}
                style={{ background: font === f ? theme.primary : 'white', color: font === f ? 'white' : theme.primary, border: `1.5px solid ${theme.primary}`, borderRadius: 12, padding: '8px 16px', fontWeight: 700, cursor: 'pointer', fontFamily: f === 'serif' ? "Georgia, serif" : 'system-ui, sans-serif' }}>
                {f === 'serif' ? 'Serif' : 'Sans'}
              </button>
            ))}
          </div>
        </section>

        <div style={card}>
          <h2 style={{ marginTop: 0, fontFamily: theme.headlineFont, color: theme.primary, textAlign: theme.align, borderBottom: theme.heroStyle === 'masthead' ? `3px double ${theme.accent}` : 'none', paddingBottom: theme.heroStyle === 'masthead' ? 8 : 0 }}>About us</h2>
          <p style={{ lineHeight: 1.65, color: '#3d3d3d' }}>
            The Copper Kettle has been pouring coffee on Main Street since 1998, when June and Walter Hartley
            turned a former hardware store into the café they always wished Galena had. Everything is still made
            the slow way: pies rolled by hand each morning, soups from whatever the farmers market brought that
            week, and a chicken pot pie that has outlasted three menus and one very opinionated food critic.
            Today their daughter Maya runs the kitchen, the regulars still claim the window tables by 7 a.m.,
            and first-time visitors are treated like neighbors who just took a while to find the place. Come for
            breakfast, stay for pie, and ask us anything about Galena — we have opinions and we are happy to share them.
          </p>
          <p><strong>Hours:</strong> Mon–Sat 7am–3pm · Sun 8am–2pm</p>
          <p><strong>Accessibility (example):</strong> ♿ Step-free entrance, accessible restroom, wide aisles, large-print menus on request — on a real page this shows only with source and checked date.</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {AMENITIES.filter((a) => ['accessible', 'family_friendly', 'vegetarian', 'gluten_free', 'wifi', 'pet_friendly', 'locally_owned'].includes(a.key)).map((a) => (
              <span key={a.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: theme.bg, color: theme.primary, border: `1px solid ${theme.accent}`, borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>
                <AmenityIcon amenityKey={a.key} /> {a.label}
              </span>
            ))}
          </div>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Menu</h2>
          {MENU.map(([section, items]) => (
            <div key={section}>
              <h3 style={{ color: '#9A4E20', marginBottom: 2 }}>{section}</h3>
              <div aria-label={`${section} photos`} style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 8, WebkitOverflowScrolling: 'touch' }}>
                {items.filter((i) => i[3]).map(([name, , price, photo]) => (
                  <figure key={name} style={{ margin: 0, flex: '0 0 auto', scrollSnapAlign: 'start', width: 150 }}>
                    <img src={photo} alt={name} loading="lazy" style={{ width: 150, height: 110, objectFit: 'cover', borderRadius: 10, display: 'block' }} />
                    <figcaption style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>{name} · {price}</figcaption>
                  </figure>
                ))}
              </div>
              {items.map(([name, desc, price, photo]) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '9px 0', borderTop: '1px solid #E8EEF4' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    {photo && <img src={photo} alt="" loading="lazy" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10, flex: '0 0 auto' }} />}
                    <div><strong>{name}</strong><div style={{ color: '#666', fontSize: 14 }}>{desc}</div></div>
                  </div>
                  <div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{price}</div>
                </div>
              ))}
            </div>
          ))}
          <p style={{ color: '#666', fontSize: 13.5, lineHeight: 1.55 }}>Owners add a photo to any menu item, and arrange page sections in any order — menu first, story first, special first — with simple up/down arrows.</p>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Photos</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 8 }}>
            {GALLERY.map((u) => <img key={u} src={u} alt="Inside The Copper Kettle Café" style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10 }} />)}
          </div>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Reviews ★ 4.8</h2>
          {REVIEWS.map((r) => (
            <div key={r.name} style={{ padding: '10px 0', borderTop: '1px solid #E8EEF4' }}>
              <div>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)} <strong>{r.name}</strong></div>
              <p style={{ color: '#444', margin: '4px 0', lineHeight: 1.55 }}>{r.text}</p>
            </div>
          ))}
          <p style={{ color: '#888', fontSize: 13 }}>Example reviews shown for illustration.</p>
        </div>

        <div style={{ ...card, background: '#1B2A4A', color: 'white', textAlign: 'center' }}>
          <h2 style={{ marginTop: 0 }}>Your shop could look like this</h2>
          <p style={{ lineHeight: 1.55 }}>Premium pages are your website, menu, photo gallery, specials, and reviews — editable by you, no web designer needed.</p>
          <Link href="/claim" style={{ ...btn, background: 'white', color: '#1B2A4A' }}>Claim your premium page</Link>
        </div>
        <p style={{ color: '#999', fontSize: 12, textAlign: 'center' }}>The Copper Kettle Café is a fictional example created to show the premium page.</p>
      </div>
    </div>
  );
}
