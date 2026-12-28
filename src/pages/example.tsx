import Link from 'next/link';

// Fictional example premium page — what a paying shop's mini-website looks like.
const MENU: [string, [string, string, string][]][] = [
  ['Breakfast', [
    ['Main Street Skillet', 'Eggs, smoked bacon, crispy potatoes, cheddar, sourdough toast.', '$14'],
    ['Buttermilk Pancakes', 'Whipped honey butter and warm maple syrup. Add blueberries +$2.', '$11'],
    ['Garden Veggie Omelet', 'Three eggs, peppers, spinach, mushrooms, goat cheese.', '$13'],
  ]],
  ['Lunch', [
    ['Copper Kettle Burger', 'Half-pound local beef, aged cheddar, house pickles, brioche bun.', '$16'],
    ['Chicken Pot Pie', 'Our signature since 1998 — flaky crust, creamy filling, side salad.', '$15'],
    ['Harvest Grain Bowl', 'Quinoa, roasted vegetables, greens, tahini dressing. Vegan.', '$13'],
  ]],
  ['Bakery & Coffee', [
    ['Cinnamon Roll', 'Baked every morning, cream-cheese frosting.', '$6'],
    ['Espresso Drinks', 'Latte, cappuccino, seasonal specials. Oat milk available.', '$4–6'],
    ['Whole Pies to Go', 'Apple, pecan, or seasonal fruit. Order a day ahead.', '$24'],
  ]],
];
const REVIEWS = [
  { name: 'Sarah M.', stars: 5, text: 'Stopped in during a Galena weekend and the pot pie lived up to the hype. Staff treated us like regulars.' },
  { name: 'Tom & Lisa', stars: 5, text: 'Step-free entrance, roomy tables, and the best cinnamon roll on Main Street. We plan our trips around breakfast here.' },
  { name: 'Marcus D.', stars: 4, text: 'Busy on Saturday mornings — worth the short wait. Great coffee, fair prices.' },
];
const GALLERY = [
  'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
  'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=800',
];
const btn: React.CSSProperties = { display: 'inline-block', background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '11px 18px', borderRadius: 24, fontSize: 14, fontWeight: 600 };
const card: React.CSSProperties = { background: 'white', border: '1px solid #D5DEE8', borderRadius: 14, padding: 18, marginBottom: 14 };

export default function Example() {
  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <Link href="/" aria-label="Close and back to map"
        style={{ position: 'fixed', top: 14, right: 14, zIndex: 50, width: 42, height: 42, borderRadius: '50%', background: 'rgba(16,26,46,0.85)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, textDecoration: 'none', boxShadow: '0 3px 10px rgba(0,0,0,0.35)' }}>
        ✕
      </Link>
      <div style={{ position: 'relative' }}>
        <img src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1400" alt="The Copper Kettle Café storefront"
          style={{ width: '100%', height: '46vh', minHeight: 300, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '42px 18px 16px', background: 'linear-gradient(transparent, rgba(10,25,18,0.85))', color: 'white' }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>EXAMPLE PREMIUM PAGE ★</div>
          <h1 style={{ margin: '4px 0', fontSize: 34 }}>The Copper Kettle Café</h1>
          <div>★★★★★ 4.8 · 126 reviews · Café · Galena, IL · <span title="Accessible" aria-label="Accessible">♿</span></div>
        </div>
      </div>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <a href="tel:+18155550134" style={btn}>📞 Call</a>
          <a href="https://www.google.com/maps/dir/?api=1&destination=Galena+Main+Street+IL" target="_blank" rel="noopener noreferrer" style={btn}>🧭 Directions</a>
          <span style={{ ...btn, background: '#C0682F' }}>Today: Free cinnamon roll with any entrée</span>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>About us</h2>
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
          <p><strong>Accessibility:</strong> ♿ Step-free entrance, accessible restroom, wide aisles, large-print menus on request.</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['👪 Family friendly', '🥗 Vegetarian', '🌾 Gluten free', '☕ Free Wi-Fi'].map((t) => (
              <span key={t} style={{ background: '#EAF0F7', borderRadius: 16, padding: '4px 10px', fontSize: 13 }}>{t}</span>
            ))}
          </div>
        </div>

        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Menu</h2>
          {MENU.map(([section, items]) => (
            <div key={section}>
              <h3 style={{ color: '#C0682F', marginBottom: 2 }}>{section}</h3>
              {items.map(([name, desc, price]) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '9px 0', borderTop: '1px solid #E8EEF4' }}>
                  <div><strong>{name}</strong><div style={{ color: '#666', fontSize: 14 }}>{desc}</div></div>
                  <div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{price}</div>
                </div>
              ))}
            </div>
          ))}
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
