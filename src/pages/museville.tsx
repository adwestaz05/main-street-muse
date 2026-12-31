import Seo from '../components/Seo';
import Link from 'next/link';
import { LogoLockup } from '../components/Logo';
import { LineIcon } from '../components/Icons';

// Museville — fictional showcase town (Andrew, 2026-12-31). The epitome /
// end-state a real town works toward: chamber + EDC engaged, shop owners
// claiming pages, deals + coupons running, events full, accessible stays,
// history plaques, monthly reports. EVERYTHING here is sample data and is
// labeled Sample/Showcase throughout. No real businesses, no DB rows.
const NAVY = '#1B2A4A', DEEP = '#101A2E', CREAM = '#F2F5F8', COPPER = '#9A4E20', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";

const BIZ: { name: string; cat: string; tier: string; deal?: string; note: string; stepFree?: boolean }[] = [
  { name: 'The Corner Cup', cat: 'Coffee & Café', tier: 'Premium Plus', deal: 'Free pastry with any latte before 10am', note: 'Sample premium page: menu, story, gallery, coupon QR.', stepFree: true },
  { name: 'Museville Bakehouse', cat: 'Bakery', tier: 'Premium', deal: 'Day-old loaf, half price after 4pm', note: 'Sample: today’s special updated by the owner in 30 seconds.', stepFree: true },
  { name: 'Lantern & Lace', cat: 'Boutique', tier: 'Premium', deal: '10% off one full-price item', note: 'Sample: six-template page, owner-arranged sections.' },
  { name: 'Old Mill Antiques', cat: 'Antiques', tier: 'Premium', note: 'Sample: photo gallery + “new this week” finds.', stepFree: true },
  { name: 'The Gilded Page', cat: 'Bookshop', tier: 'Premium Plus', deal: 'Staff-pick paperback, buy one get one half', note: 'Sample: events (story hour) pinned to the town calendar.', stepFree: true },
  { name: 'Harvest Table', cat: 'Restaurant', tier: 'Premium Plus', deal: 'Two entrées, free shared dessert Tue–Thu', note: 'Sample: menu with dish photos, reservations link.', stepFree: true },
  { name: 'Copperline Tavern', cat: 'Bar & Grill', tier: 'Premium', deal: 'Happy hour 4–6, half-price appetizers', note: 'Sample: live-music nights on the calendar.' },
  { name: 'Sweet Muse Creamery', cat: 'Ice Cream', tier: 'Premium', deal: 'Free topping Fridays', note: 'Sample: seasonal flavor announced as a special.' },
  { name: 'Main Street Mercantile', cat: 'General Store', tier: 'Premium', note: 'Sample: locally-owned badge, gift cards amenity.', stepFree: true },
  { name: 'Willow Creek Gifts', cat: 'Gifts', tier: 'Free', note: 'Sample free listing: hours, map pin, claim invitation.' },
  { name: 'The Clockmaker', cat: 'Jewelry & Repair', tier: 'Premium', note: 'Sample: services list + repair turnaround note.' },
  { name: 'Fern & Flourish', cat: 'Florist', tier: 'Premium', deal: 'Free delivery in town on Fridays', note: 'Sample: wedding/occasion gallery.', stepFree: true },
  { name: 'Museville Hardware', cat: 'Hardware', tier: 'Free', note: 'Sample free listing, veteran-owned badge shown.' },
  { name: 'Paw & Porch', cat: 'Pet Store', tier: 'Premium', note: 'Sample: pet-friendly amenity, service animals welcome.', stepFree: true },
  { name: 'The Velvet Chair Salon', cat: 'Salon', tier: 'Premium', deal: 'First visit: free deep-condition add-on', note: 'Sample: booking link + stylist bios.' },
  { name: 'Trailhead Outfitters', cat: 'Outdoors', tier: 'Premium Plus', note: 'Sample: rental list, trail conditions note.', stepFree: true },
  { name: 'Casa Muse', cat: 'Restaurant', tier: 'Premium', deal: 'Taco Tuesday: three for $9', note: 'Sample: bilingual menu highlights.' },
  { name: 'The Daily Grind Roasters', cat: 'Coffee Roaster', tier: 'Premium', note: 'Sample: wholesale + retail, tastings monthly.' },
  { name: 'Museville Pharmacy', cat: 'Pharmacy', tier: 'Free', note: 'Sample free listing: hours + drive-through note.', stepFree: true },
  { name: 'Golden Hour Gallery', cat: 'Art Gallery', tier: 'Premium', note: 'Sample: current exhibition + artist nights.', stepFree: true },
  { name: 'First Muse Bank', cat: 'Services', tier: 'Free', note: 'Sample service listing: ATM, lobby hours.', stepFree: true },
  { name: 'Museville Visitor Center', cat: 'Visitor Info', tier: 'Premium Plus', note: 'Sample: chamber-run welcome point, QR kit on the door.', stepFree: true },
];

const EVENTS = [
  ['SAT', 'Farmers Market on the Square', '8am–12pm · Sample event'],
  ['FRI', 'First Friday Art Walk', '5–8pm · Sample event'],
  ['SAT', 'Story Hour at The Gilded Page', '10am · Sample event'],
  ['SUN', 'Heritage Walking Tour', '2pm · Sample event'],
  ['THU', 'Live Music at Copperline', '7pm · Sample event'],
  ['SAT', 'Museville Founders Day Parade', 'Annual · Sample event'],
];

const STAYS = [
  { name: 'The Arch Hotel (sample)', tier: 'Tier A — Measured', note: 'Sample: roll-in shower, 36in doorways, step-free entry. Source + date shown; confirm before booking.' },
  { name: 'Porchlight Inn (sample)', tier: 'Tier B — Features stated', note: 'Sample: ground-floor accessible room, grab bars stated by the inn. Confirm before booking.' },
  { name: 'Willow Bend Cottages (sample)', tier: 'Tier C — Advertised', note: 'Sample: advertised accessible cottage; details unconfirmed. Call ahead.' },
];

const PLAQUES = [
  ['1887', 'Old Mill (sample plaque)', 'Sample history marker: the mill that powered Museville’s first main street.'],
  ['1903', 'Museville Depot (sample plaque)', 'Sample history marker: rail arrival turned a farm crossing into a town.'],
  ['1925', 'The Arch Theatre (sample plaque)', 'Sample history marker: restored marquee, still showing films on weekends.'],
  ['1948', 'Veterans Memorial Square (sample plaque)', 'Sample history marker: six branch tiles honor local service.'],
];

const GEMSTONE = [
  ['Chamber + EDC engaged', 'A named chamber/EDC partner links the guide, stocks QR kits, and co-promotes events.'],
  ['60%+ of storefronts listed', 'Most shops claimed or verified — free listings included — with current hours.'],
  ['Deals running weekly', 'At least five live specials/coupons in any given week, owner-updated.'],
  ['Events calendar current', 'Four+ weeks of sourced events ahead, refreshed weekly.'],
  ['Accessibility reported honestly', 'Step-free and access facts carry source + date; call-ahead, never a guarantee.'],
  ['Reports read, not guessed', 'Monthly chamber + Premium reports reviewed; renewal talks start with numbers.'],
];

// Town progress tracker (sample). Weights sum to 100; the sample
// "your town" scores below sum to 62. Museville, as the finished
// showcase, is 100. Real towns would be scored on their own counted
// numbers only — never on these sample figures.
const TRACKER: { item: string; detail: string; status: 'Done' | 'Next' | 'Not yet'; owner: string; earned: number; of: number }[] = [
  { item: 'Chamber + EDC engaged', detail: 'Named partner on both sides; guide linked from chamber and EDC sites.', status: 'Done', owner: 'Chamber + EDC', earned: 15, of: 15 },
  { item: 'Shops claimed', detail: 'Sample: 39% of storefronts claimed. Gemstone target: 60% or more, hours current.', status: 'Next', owner: 'Shop owners · chamber invites', earned: 13, of: 20 },
  { item: 'Premium pages live', detail: 'Sample: 6 Premium pages live. Target: 15, each with story, photos, and specials.', status: 'Next', owner: 'Shop owners + Main & Muse', earned: 6, of: 15 },
  { item: 'Deals running weekly', detail: 'Sample: 3 live deals this week. Target: 5 or more, owner-updated every week.', status: 'Next', owner: 'Shop owners', earned: 6, of: 10 },
  { item: 'Events calendar current', detail: 'Four or more weeks of sourced events ahead, refreshed weekly.', status: 'Done', owner: 'Chamber / visitor center', earned: 10, of: 10 },
  { item: 'Accessibility checked', detail: 'Access facts verified with source + date shown; call ahead, never a guarantee.', status: 'Next', owner: 'Main & Muse + shop owners', earned: 4, of: 10 },
  { item: 'QR kits in windows', detail: 'Sample: kits in 24 of 30 target windows, plus hotels and the visitor center.', status: 'Next', owner: 'Chamber + shop owners', earned: 8, of: 10 },
  { item: 'Monthly reports read', detail: 'First chamber + EDC report review still to schedule; decisions start with numbers.', status: 'Not yet', owner: 'Chamber + EDC boards', earned: 0, of: 10 },
];

function ProgressTile({ town, pct, note }: { town: string; pct: number; note: string }) {
  return (
    <div style={{ background: 'white', border: `1.5px solid ${NAVY}`, borderRadius: 0, padding: '22px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1.4, textTransform: 'uppercase', color: COPPER }}>{town} · Sample</div>
      <div style={{ fontFamily: serif, fontSize: 52, lineHeight: 1.1, color: NAVY, margin: '6px 0 2px' }}>{pct}%</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#5B6B7F', marginBottom: 14 }}>of the way to Gemstone</div>
      <div role="progressbar" aria-label={`${town} progress toward the Gemstone Town standard (sample)`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} style={{ background: '#E6EDF4', border: `1px solid ${NAVY}`, borderRadius: 0, height: 20, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? GOLD : COPPER }} />
      </div>
      <p style={{ color: '#4A5568', lineHeight: 1.55, margin: '14px auto 0', fontSize: 15, maxWidth: 380 }}>{note}</p>
    </div>
  );
}

function SampleTag() {
  return <span style={{ display: 'inline-block', background: GOLD, color: DEEP, fontWeight: 900, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', padding: '4px 9px', borderRadius: 8 }}>Sample · Showcase</span>;
}

export default function Museville() {
  return (
    <div style={{ background: CREAM, minHeight: '100vh', color: '#2E3440' }}>
      <Seo title="Museville — Sample Showcase Town | Main & Muse" description="Museville is Main & Muse's fictional sample showcase town: the finished picture every small historic town works toward. Hidden gems on main streets around the world." path="/museville/" />
      <header style={{ position: 'relative', color: 'white' }}>
        <img src="/images/museville-main-street.webp" alt="Illustrative photo of Museville's main street at golden hour — brick storefronts, string lights, clock tower (sample town imagery)" style={{ width: '100%', height: 'min(52vh,520px)', minHeight: 380, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.45), rgba(16,26,46,0.12) 45%, rgba(16,26,46,0.78))' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '18px 20px' }}><LogoLockup size={56} dark /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 34px', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <SampleTag />
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(36px,7vw,58px)', margin: '12px 0 8px', lineHeight: 1.05 }}>Museville</h1>
          <p style={{ fontSize: 'clamp(16px,2.6vw,20px)', color: '#E6EDF4', margin: '0 auto', maxWidth: 640, lineHeight: 1.55 }}>
            Our sample showcase town — the finished picture. Hidden gems on main streets around the world, and this is what one looks like when everything is working.
          </p>
        </div>
      </header>

      <main style={{ maxWidth: 980, margin: '0 auto', padding: '30px 20px 50px' }}>
        <div role="note" style={{ background: '#FFF7E8', border: `1.5px solid ${GOLD}`, borderRadius: 12, padding: '16px 18px', lineHeight: 1.6, marginBottom: 26 }}>
          <strong>Museville is fictional.</strong> Every business, deal, event, stay, plaque, and number on this page is a labeled sample showing the end-state a real town builds toward with Main &amp; Muse. Nothing here can be visited, booked, or redeemed.
        </div>

        <section aria-label="Sample town at a glance" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 34 }}>
          {[['22', 'sample businesses'], ['9', 'live sample deals'], ['6', 'sample events listed'], ['3', 'accessible stays (sample)'], ['4', 'history plaques (sample)'], ['1', 'Gemstone standard']].map(([n, l]) => (
            <div key={l} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontFamily: serif, fontSize: 30, color: NAVY }}>{n}</div>
              <div style={{ fontSize: 13, color: '#5B6B7F', fontWeight: 700 }}>{l}</div>
            </div>
          ))}
        </section>

        <h2 style={{ fontFamily: serif, fontSize: 30, color: NAVY, textAlign: 'center', margin: '0 0 8px' }}>Chamber + EDC, pulling together</h2>
        <p style={{ textAlign: 'center', color: '#4A5568', lineHeight: 1.65, maxWidth: 720, margin: '0 auto 20px' }}>
          In sample Museville, the Chamber of Commerce and the Economic Development Corporation (EDC) co-own the welcome:
          QR codes in shop windows and hotel lobbies, the guide linked from both websites, events sourced weekly, and a
          monthly report both boards actually read. Shop owners claim free listings; Premium pages carry the story, menu,
          specials, and coupons. That partnership — not any single feature — is the standard.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 14, marginBottom: 38 }}>
          {[
            ['handshake', 'Chamber (sample)', 'Member shops onboarded in batches; $50 finder fee after a referred shop’s first full-price Premium month.'],
            ['chart', 'EDC (sample)', 'Visitor data with drill-down: scans, deal redemptions, event interest — true reports, not guesses.'],
            ['shop', 'Shop owners (sample)', 'Free listing to start; Premium when the page, coupon, and report earn it. Owners update in about 30 seconds.'],
          ].map(([icon, t, x]) => (
            <div key={t} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: 20, textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', color: COPPER }}><LineIcon name={icon} size={28} /></div>
              <h3 style={{ fontFamily: serif, color: NAVY, margin: '10px 0 6px' }}>{t}</h3>
              <p style={{ color: '#4A5568', lineHeight: 1.6, margin: 0 }}>{x}</p>
            </div>
          ))}
        </div>

        <h2 style={{ fontFamily: serif, fontSize: 30, color: NAVY, textAlign: 'center', margin: '0 0 6px' }}>Main Street, fully listed</h2>
        <p style={{ textAlign: 'center', color: '#4A5568', margin: '0 auto 20px', maxWidth: 680, lineHeight: 1.6 }}>22 sample businesses across the categories a visitor needs. Premium and Premium Plus pages, live deals, and one-tap coupons — all sample.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 14, marginBottom: 38 }}>
          {BIZ.map((b) => (
            <article key={b.name} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', color: COPPER }}>{b.cat}</span>
                <span style={{ fontSize: 11, fontWeight: 900, background: b.tier === 'Free' ? '#E6EDF4' : NAVY, color: b.tier === 'Free' ? NAVY : '#FFD9A8', padding: '3px 8px', borderRadius: 8 }}>{b.tier} · Sample</span>
              </div>
              <h3 style={{ fontFamily: serif, color: NAVY, margin: 0, fontSize: 20 }}>{b.name}</h3>
              <p style={{ color: '#4A5568', lineHeight: 1.55, margin: 0, fontSize: 15 }}>{b.note}</p>
              {b.deal && <p style={{ margin: '4px 0 0', background: '#FFF7E8', border: `1px solid ${GOLD}`, borderRadius: 8, padding: '8px 10px', fontSize: 14, lineHeight: 1.45 }}><strong>Sample deal:</strong> {b.deal} · one-time QR coupon</p>}
              {b.stepFree && <p style={{ margin: 0, fontSize: 13, color: '#5B6B7F' }}>♿ Step-free entrance reported (sample) · checked date shown in a real town · call ahead</p>}
            </article>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: 16, marginBottom: 38 }}>
          <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: 20 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, margin: '0 0 14px', fontSize: 24 }}>Events calendar (sample)</h2>
            {EVENTS.map(([d, t, x]) => (
              <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '9px 0', borderTop: '1px solid #E6EDF4' }}>
                <span style={{ background: COPPER, color: 'white', fontWeight: 900, fontSize: 12, borderRadius: 8, padding: '7px 9px', minWidth: 44, textAlign: 'center' }}>{d}</span>
                <span><strong style={{ color: NAVY }}>{t}</strong><br /><span style={{ color: '#5B6B7F', fontSize: 14 }}>{x}</span></span>
              </div>
            ))}
          </section>
          <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: 20 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, margin: '0 0 14px', fontSize: 24 }}>Accessible stays (sample)</h2>
            {STAYS.map((s) => (
              <div key={s.name} style={{ padding: '9px 0', borderTop: '1px solid #E6EDF4' }}>
                <strong style={{ color: NAVY }}>{s.name}</strong>
                <div style={{ fontSize: 12, fontWeight: 900, color: COPPER, textTransform: 'uppercase', letterSpacing: 0.8 }}>{s.tier}</div>
                <p style={{ color: '#4A5568', lineHeight: 1.55, margin: '4px 0 0', fontSize: 15 }}>{s.note} Service animals welcome by law.</p>
              </div>
            ))}
          </section>
        </div>

        <h2 style={{ fontFamily: serif, fontSize: 30, color: NAVY, textAlign: 'center', margin: '0 0 18px' }}>History where you stand (sample plaques)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, marginBottom: 38 }}>
          {PLAQUES.map(([y, t, x]) => (
            <div key={t} style={{ background: DEEP, color: '#E6EDF4', borderRadius: 12, padding: 18, border: `1px solid ${GOLD}` }}>
              <div style={{ fontFamily: serif, fontSize: 26, color: '#FFD9A8' }}>{y}</div>
              <h3 style={{ fontFamily: serif, margin: '6px 0', color: 'white' }}>{t}</h3>
              <p style={{ lineHeight: 1.55, margin: 0, fontSize: 15 }}>{x}</p>
            </div>
          ))}
        </div>

        <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: 22, marginBottom: 38 }}>
          <div style={{ textAlign: 'center' }}><SampleTag /></div>
          <h2 style={{ fontFamily: serif, color: NAVY, textAlign: 'center', margin: '10px 0 6px', fontSize: 28 }}>Monthly report, Museville (sample numbers)</h2>
          <p style={{ textAlign: 'center', color: '#4A5568', lineHeight: 1.6, maxWidth: 680, margin: '0 auto 18px' }}>
            Illustrative only — a real town’s report shows its own counted scans, views, and redemptions, with drill-down by shop and day. No invented numbers are ever presented as real.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, textAlign: 'center' }}>
            {[['1,240', 'guide scans (sample)'], ['386', 'deal views (sample)'], ['97', 'coupons redeemed (sample)'], ['22', 'shops listed (sample)']].map(([n, l]) => (
              <div key={l} style={{ background: CREAM, borderRadius: 12, padding: 16 }}>
                <div style={{ fontFamily: serif, fontSize: 28, color: NAVY }}>{n}</div>
                <div style={{ fontSize: 13, color: '#5B6B7F', fontWeight: 700 }}>{l}</div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ background: `linear-gradient(135deg, ${DEEP}, ${NAVY})`, color: 'white', borderRadius: 12, padding: '28px 22px', marginBottom: 34, border: `1px solid ${GOLD}` }}>
          <div style={{ textAlign: 'center', color: '#FFD9A8' }}><LineIcon name="star" size={34} /></div>
          <h2 style={{ fontFamily: serif, textAlign: 'center', margin: '10px 0 8px', fontSize: 32 }}>The Gemstone Town standard</h2>
          <p style={{ textAlign: 'center', color: '#D7E1EE', lineHeight: 1.65, maxWidth: 700, margin: '0 auto 20px' }}>
            Museville holds the badge every Main &amp; Muse town works toward. A real town earns <strong>Gemstone Town</strong> status
            when all six are true — measured, not vibes:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12 }}>
            {GEMSTONE.map(([t, x], i) => (
              <div key={t} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,217,168,0.4)', borderRadius: 12, padding: 16 }}>
                <strong style={{ color: '#FFD9A8' }}>{i + 1}. {t}</strong>
                <p style={{ color: '#E6EDF4', lineHeight: 1.55, margin: '6px 0 0', fontSize: 15 }}>{x}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Town progress tracker (sample)" style={{ marginBottom: 38 }}>
          <div style={{ textAlign: 'center' }}><SampleTag /></div>
          <h2 style={{ fontFamily: serif, fontSize: 30, color: NAVY, textAlign: 'center', margin: '10px 0 8px' }}>Town progress tracker</h2>
          <p style={{ textAlign: 'center', color: '#4A5568', lineHeight: 1.65, maxWidth: 700, margin: '0 auto 20px' }}>
            Every real town gets a tracker like this: one honest percent toward the Museville / Gemstone
            standard, and the checklist underneath it — what is done, what is next, and who owns each step.
            Both towns below are samples.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 14, marginBottom: 14 }}>
            <ProgressTile town="Museville" pct={100} note="The finished picture: every checklist item below is done, all season long. This is the standard a real town works toward." />
            <ProgressTile town="Your town" pct={62} note="A sample town partway there: partners engaged and events current, with shops, deals, and reports still to finish." />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 14 }}>
            {TRACKER.map((t) => (
              <div key={t.item} style={{ background: 'white', border: '1px solid #D5DEE8', borderTop: `4px solid ${t.status === 'Done' ? GOLD : t.status === 'Next' ? COPPER : '#B9C6D4'}`, borderRadius: 0, padding: '18px 18px 16px', textAlign: 'center' }}>
                <span style={{ display: 'inline-block', background: t.status === 'Done' ? NAVY : t.status === 'Next' ? GOLD : '#E6EDF4', color: t.status === 'Done' ? '#FFD9A8' : DEEP, fontWeight: 900, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', padding: '5px 10px', borderRadius: 0 }}>
                  {t.status === 'Done' ? '✓ Done' : t.status === 'Next' ? '→ Next' : '○ Not yet'}
                </span>
                <h3 style={{ fontFamily: serif, color: NAVY, margin: '10px 0 6px', fontSize: 19 }}>{t.item}</h3>
                <p style={{ color: '#4A5568', lineHeight: 1.55, margin: '0 auto 10px', fontSize: 15, maxWidth: 360 }}>{t.detail}</p>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#5B6B7F' }}>Owner: {t.owner}</div>
                <div style={{ fontFamily: serif, fontSize: 17, color: COPPER, marginTop: 4 }}>{t.earned} of {t.of} points (sample)</div>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: '#5B6B7F', fontSize: 14, lineHeight: 1.6, maxWidth: 680, margin: '16px auto 0' }}>
            Sample scoring only — the eight items above add up to the sample town’s 62%. A real town’s tracker
            counts its own claimed shops, live deals, QR kits, and reports, and Museville stays at 100% as the showcase.
          </p>
        </section>

        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: serif, fontSize: 24, color: NAVY, margin: '0 0 8px' }}>Your town could look like Museville.</p>
          <p style={{ color: '#4A5568', lineHeight: 1.6, maxWidth: 620, margin: '0 auto 18px' }}>Hidden gems on main streets around the world — starting with yours. Chambers and EDCs: see the partner offer, or claim a free listing for your shop.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/chambers" style={{ background: NAVY, color: 'white', textDecoration: 'none', fontWeight: 900, padding: '15px 22px', borderRadius: 10, minHeight: 52, display: 'inline-flex', alignItems: 'center' }}>For chambers &amp; EDCs</Link>
            <Link href="/claim" style={{ background: GOLD, color: DEEP, textDecoration: 'none', fontWeight: 900, padding: '15px 22px', borderRadius: 10, minHeight: 52, display: 'inline-flex', alignItems: 'center' }}>Claim a free listing</Link>
            <Link href="/welcome" style={{ background: 'white', color: NAVY, border: `1.5px solid ${NAVY}`, textDecoration: 'none', fontWeight: 900, padding: '15px 22px', borderRadius: 10, minHeight: 52, display: 'inline-flex', alignItems: 'center' }}>Explore real towns</Link>
          </div>
          <p style={{ color: '#5B6B7F', fontSize: 14, marginTop: 22 }}>Museville is a fictional sample showcase town. Photos are illustrative. Main &amp; Muse — your guide to America’s main streets.</p>
        </div>
      </main>
    </div>
  );
}
