import Seo from '../components/Seo';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS } from '../lib/supabase';
import { isPublished, couponOffered, sourcedAccessible, licensedPhoto, CATEGORY_PLACEHOLDER, isPaid } from '../lib/trust';
import { useTown, currencySymbol, townLocale, type HistoricSite } from '../lib/towns';
import { intervalsForDay, tzNowParts } from '../lib/hours';
import OpenNow from '../components/OpenNow';
import { isService } from '../lib/services';
import { TownSelect } from '../components/TownSelect';
import { LogoMark } from '../components/Logo';

// Flagship day planner. Type or speak what you want ("romantic afternoon,
// wine, under $100, step-free"), or drag the time/budget sliders — the
// itinerary rebuilds live from real Main Street data: opening hours,
// coupon specials, premium tier, ratings, accessibility, walk times.
// Runs free in the browser; a hosted LLM can later narrate the same plan.

type Biz = {
  id: string; name: string; slug: string; category: string | null;
  description: string | null; hours: string | null; special: string | null;
  accessible: boolean | null; lat: number; lng: number; tier?: string;
  coupon_enabled?: boolean; photoUrl?: string; rating?: number; reviews?: number;
};
// A stop is a business or a (free) historic site from town.history.
type Stop = {
  key: string; name: string; category: string; lat: number; lng: number;
  est: number; start: number; end: number; walkMin: number;
  biz?: Biz; site?: HistoricSite;
};
const LODGING_CATS = new Set(['Lodging', 'Hotel', 'Inn / Bed & Breakfast', 'Motel', 'Hostel', 'Resort', 'Vacation Rental']);
const MEAL_CATS = new Set(['Restaurant', 'Cafe']); // never back-to-back
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // picker shows Mon..Sun

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F', SILVER = '#E4EBF2';
const serif = "Georgia, 'Times New Roman', serif";
const INTERESTS: { key: string; label: string; cats: string[] }[] = [
  { key: 'food', label: 'Food', cats: ['Restaurant', 'Farmers Market'] },
  { key: 'coffee', label: 'Coffee', cats: ['Cafe', 'Bakery / Dessert', 'Ice Cream / Sweets'] },
  { key: 'shopping', label: 'Shopping', cats: ['Shopping', 'Antiques', 'Boutique / Clothing', 'Bookstore', 'Gallery / Art', 'Grocery / Market', 'Garden / Nursery'] },
  { key: 'wine', label: 'Wine & drinks', cats: ['Winery', 'Bar', 'Brewery / Distillery'] },
  { key: 'relax', label: 'Relax & spa', cats: ['Spa / Wellness', 'Salon / Barber', 'Fitness / Yoga'] },
  { key: 'tours', label: 'Tours & fun', cats: ['Tours & Experiences', 'Ghost Tours', 'Arts & Entertainment', 'Theatre / Plays', 'Cinema', 'Museum', 'Live Music', 'Rentals (bikes, kayaks)'] },
];
const DUR: Record<string, number> = { Cafe: 35, Shopping: 40, Winery: 60, Restaurant: 70, Bar: 60, 'Spa / Wellness': 75, 'Tours & Experiences': 90, 'Arts & Entertainment': 60, 'Bakery / Dessert': 25 };
const EST: Record<string, number> = { Cafe: 12, Shopping: 35, Winery: 25, Restaurant: 32, Bar: 20, 'Spa / Wellness': 65, 'Tours & Experiences': 30, 'Arts & Entertainment': 20, 'Bakery / Dessert': 10 };
const FALLBACK = CATEGORY_PLACEHOLDER;

function distM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const fmt = (min: number) => {
  const h24 = Math.floor(min / 60) % 24, m = Math.round(min % 60);
  const ap = h24 >= 12 ? 'PM' : 'AM', h = h24 % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};

export default function Plan() {
  const { town } = useTown();
  const sym = currencySymbol(town.currency); // £ in St Andrews, $ in US towns
  const [bizs, setBizs] = useState<Biz[]>([]);
  const [prompt, setPrompt] = useState('');
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [start, setStart] = useState('10:00');
  const [hoursAvail, setHoursAvail] = useState(4);
  const [budgetAmt, setBudgetAmt] = useState(120);
  const [interests, setInterests] = useState<string[]>(['food', 'coffee', 'shopping']);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);
  const [variant, setVariant] = useState(0);
  const [copied, setCopied] = useState(false);
  // Plan day: null = today in the town's timezone (resolved after mount so
  // prerendered HTML never disagrees with the visitor's clock).
  const [planDay, setPlanDay] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const todayInTown = mounted ? tzNowParts(town.timezone).day : null;
  const effectiveDay = planDay ?? todayInTown ?? 6;

  // Deals saved on /deals ("Add to plan") arrive here as pinned stops.
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem('msm-plan-deals') || '[]');
      if (Array.isArray(v)) setPinned(v.filter((s) => typeof s === 'string'));
    } catch { /* private mode */ }
  }, []);
  function togglePin(slug: string) {
    setPinned(pinned.includes(slug) ? pinned.filter((s) => s !== slug) : [...pinned, slug]);
    try {
      const v = JSON.parse(localStorage.getItem('msm-plan-deals') || '[]');
      const cur: string[] = Array.isArray(v) ? v.filter((s) => typeof s === 'string') : [];
      const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug];
      localStorage.setItem('msm-plan-deals', JSON.stringify(next));
    } catch { /* private mode */ }
  }

  // Shared plan links encode the whole setup; read them on load.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const day = q.get('day');
    if (day !== null && /^[0-6]$/.test(day)) setPlanDay(parseInt(day, 10));
    const st = q.get('start');
    if (st && /^([01]\d|2[0-3]):[0-5]\d$/.test(st)) setStart(st);
    const hrs = parseFloat(q.get('hours') || '');
    if (hrs >= 1 && hrs <= 10) setHoursAvail(hrs);
    const bud = parseInt(q.get('budget') || '', 10);
    if (bud >= 25 && bud <= 300) setBudgetAmt(bud);
    const ints = (q.get('interests') || '').split(',').filter((k) => INTERESTS.some((i) => i.key === k));
    if (ints.length) setInterests(ints);
    const pins = (q.get('pins') || '').split(',').filter((x) => /^[a-z0-9-]+$/.test(x));
    if (pins.length) setPinned(pins);
    if (q.get('stepfree') === '1') setAccessibleOnly(true);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('businesses').select(BUSINESS_COLUMNS);
      const list = ((data as Biz[]) || []).filter((b: any) =>
        isPublished(b) && (b.town || 'galena') === town.slug && !isService(b));
      const [{ data: photos }, { data: revs }] = await Promise.all([
        supabase.from('business_photos').select('business_id,url,is_primary,photo_source,photo_credit,photo_license'),
        supabase.from('business_reviews').select('business_id,stars').eq('approved', true),
      ]);
      const photoBy: Record<string, string> = {};
      (photos || []).map((p:any)=>({...p,url:licensedPhoto(p)})).filter((p: any) => p.url)
        .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary))
        .forEach((p: any) => { if (!photoBy[p.business_id]) photoBy[p.business_id] = p.url; });
      const rateBy: Record<string, { sum: number; n: number }> = {};
      (revs || []).forEach((r: any) => {
        rateBy[r.business_id] = rateBy[r.business_id] || { sum: 0, n: 0 };
        rateBy[r.business_id].sum += r.stars; rateBy[r.business_id].n += 1;
      });
      setBizs(list.map((b) => ({
        ...b, photoUrl: photoBy[b.id] || FALLBACK,
        rating: rateBy[b.id] ? rateBy[b.id].sum / rateBy[b.id].n : undefined,
        reviews: rateBy[b.id]?.n || 0,
      })));
    })();
  }, [town.slug]);

  // Natural-language prompt -> planner controls. Word-boundary matching
  // only: 'bar' must not match 'barber', 'eat' must not match 'theatre'.
  function applyPrompt(text: string) {
    const t = text.toLowerCase();
    const has = (...words: string[]) =>
      words.some((w) => new RegExp(`\\b${w}\\b`).test(t));
    const notes: string[] = [];
    const ints = new Set<string>();
    if (has('coffee', 'cafe', 'café', 'cafes', 'breakfast', 'brunch', 'pastry', 'pastries')) ints.add('coffee');
    if (has('lunch', 'dinner', 'eat', 'eats', 'food', 'restaurant', 'restaurants', 'hungry', 'burger', 'burgers', 'steak')) ints.add('food');
    if (has('shop', 'shops', 'shopping', 'gift', 'gifts', 'antique', 'antiques', 'candle', 'candles', 'browse', 'souvenir', 'souvenirs')) ints.add('shopping');
    if (has('wine', 'winery', 'wineries', 'drink', 'drinks', 'beer', 'beers', 'bar', 'bars', 'tasting', 'tastings', 'cocktail', 'cocktails')) ints.add('wine');
    if (has('romantic', 'date', 'anniversary')) { ints.add('wine'); ints.add('food'); notes.push('romantic'); }
    if (has('spa', 'massage', 'relax', 'relaxing', 'pamper', 'wellness', 'facial', 'barber', 'salon')) { ints.add('relax'); notes.push('relax & spa'); }
    if (has('ghost', 'ghosts', 'tour', 'tours', 'haunted', 'history', 'historic', 'fun', 'experience', 'experiences', 'show', 'shows', 'music')) { ints.add('tours'); notes.push('tours & fun'); }
    if (has('kids', 'kid', 'family', 'children')) { ints.add('food'); ints.add('shopping'); notes.push('family'); }
    if (ints.size) setInterests(Array.from(ints));
    const money = t.match(/[$£€]\s?(\d{2,3})/) || t.match(/\bunder\s+(\d{2,3})/);
    if (money) { setBudgetAmt(Math.min(300, Math.max(25, parseInt(money[1], 10)))); notes.push(`under ${sym}${money[1]}`); }
    if (has('cheap', 'thrifty', 'budget', 'save', 'deal', 'deals', 'coupon', 'coupons')) { setBudgetAmt(60); notes.push('thrifty'); }
    if (has('splurge', 'fancy', 'treat', 'best')) { setBudgetAmt(250); notes.push('treat yourself'); }
    const hrs = t.match(/(\d+(?:\.\d+)?)\s*(?:hours|hrs|hour)\b/);
    if (hrs) setHoursAvail(Math.min(10, Math.max(1, parseFloat(hrs[1]))));
    if (has('morning')) { setStart('09:00'); if (!hrs) setHoursAvail(3); }
    if (has('afternoon')) { setStart('13:00'); if (!hrs) setHoursAvail(4); }
    if (has('evening', 'tonight', 'night')) { setStart('17:00'); if (!hrs) setHoursAvail(3); }
    if (has('accessible', 'step-free', 'wheelchair', 'mobility')) { setAccessibleOnly(true); notes.push('step-free'); }
    setHeard(notes.length || ints.size
      ? `That sounds like a beautiful day in ${town.name}. Based on your interests, your budget, and a little local history, here is a walkable plan built around ${[...Array.from(ints), ...notes].join(', ')} — tweak the filters below and it reshapes itself.`
      : `Tell me a mood, a budget, or a craving — coffee, wine, spa, a ghost tour, romantic, under ${sym}100, three hours, step-free — and I will build your day around it.`);
    setVariant((v) => v + 1);
  }

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setHeard('Voice input is not supported in this browser yet — typing works great.'); return; }
    const rec = new SR();
    rec.lang = townLocale(town); rec.interimResults = false;
    setListening(true);
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setPrompt(text); applyPrompt(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); setHeard('Could not hear that — try again or type it.'); };
    rec.start();
  }

  const scoreBase = (b: Biz) => {
    let s = 0;
    if (b.tier === 'premium_plus') s += 4.5;                  // Plus featured placement
    else if (b.tier === 'premium') s += 2.5;                  // tier
    if (b.rating) s += (b.rating - 3.5) * 2 + Math.min(1, (b.reviews || 0) / 20); // rating
    if (couponOffered(b)) s += 3;      // coupon / special
    if (sourcedAccessible(b)) s += 0.5;
    return s;
  };

  const suggestions = useMemo(() =>
    [...bizs].filter((b) => !LODGING_CATS.has(b.category || '') && (!accessibleOnly || sourcedAccessible(b)))
      .sort((a, b) => scoreBase(b) - scoreBase(a)).slice(0, 8),
  [bizs, accessibleOnly]);

  const stops = useMemo<Stop[]>(() => {
    if (!bizs.length) return [];
    const [sh, sm] = start.split(':').map(Number);
    let clock = sh * 60 + sm;
    const endBy = clock + hoursAvail * 60;
    const wantedCats = new Set(INTERESTS.filter((i) => interests.includes(i.key)).flatMap((i) => i.cats));
    type Cand = Omit<Stop, 'start' | 'end' | 'walkMin'> & { dur: number; pinned: boolean };
    const bizCands: Cand[] = bizs
      .filter((b) => !LODGING_CATS.has(b.category || '')
        && (!accessibleOnly || sourcedAccessible(b))
        && (wantedCats.size === 0 || wantedCats.has(b.category || '') || pinned.includes(b.slug)))
      .map((b) => ({
        key: b.slug, name: b.name, category: b.category || 'Stop', lat: b.lat, lng: b.lng,
        est: EST[b.category || ''] ?? 25, dur: DUR[b.category || ''] ?? 45,
        biz: b, pinned: pinned.includes(b.slug),
      }));
    // Historic sites are free stops (accessibility unsourced, so they sit
    // out of step-free-only plans rather than claiming a feature).
    const siteCands: Cand[] = accessibleOnly ? [] : town.history.map((site) => ({
      key: `history:${site.name}`, name: site.name, category: 'Historic site',
      lat: site.lat, lng: site.lng, est: 0, dur: 30, site, pinned: false,
    }));
    const pool = [...bizCands, ...siteCands];
    const chosen: Stop[] = [];
    const used = new Set<string>();
    let prev: Stop | null = null;
    let spent = 0;
    let historicChosen = 0;
    while (clock < endBy && chosen.length < 8) {
      const candidates = pool.filter((c) => !used.has(c.key)).flatMap((c) => {
        if (c.site && historicChosen >= 2) return [];
        // Hard budget cap: a stop that would exceed it is never chosen.
        if (spent + c.est > budgetAmt) return [];
        // No back-to-back meals (Restaurant/Cafe next to Restaurant/Cafe).
        if (prev && MEAL_CATS.has(prev.category) && MEAL_CATS.has(c.category)) return [];
        const walk = prev ? Math.max(2, Math.round(distM(prev, c) / 80)) : 0;
        let arrive = clock + walk;
        let wait = 0;
        if (c.biz) {
          const ivs = intervalsForDay(c.biz.hours, effectiveDay);
          if (ivs !== null) {
            // Respect the plan day's real hours incl. split shifts and
            // closed days; waiting for opening is allowed, arriving
            // after close (or overrunning it) is not.
            const fit = ivs
              .map((iv) => ({ at: Math.max(arrive, iv.open), close: iv.close }))
              .find((f) => f.at + c.dur <= endBy && (f.close === null || f.at + c.dur <= f.close));
            if (!fit) return [];
            wait = fit.at - arrive;
            arrive = fit.at;
          }
        }
        if (arrive + c.dur > endBy) return [];
        let score = c.biz ? scoreBase(c.biz) : 2 + (interests.includes('tours') ? 2.5 : 0);
        if (c.pinned) score += 20;
        if (c.site && historicChosen === 0 && chosen.length > 0) score += 2; // weave one in
        if (budgetAmt <= 70 && c.est <= 15) score += 1.5;
        const hr = arrive / 60;
        if (c.category === 'Cafe') score += hr < 11 ? 3 : hr > 15 ? -2 : 0.5;
        if (c.category === 'Restaurant') score += (hr >= 11 && hr <= 13.5) || hr >= 17 ? 3.5 : -1;
        if (c.category === 'Winery' || c.category === 'Bar') score += hr >= 14 ? 3 : -1;
        if (c.category === 'Shopping') score += hr >= 10 && hr <= 16.5 ? 2 : -1;
        const hash = c.key.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        score += ((hash * (variant + 3)) % 10) / 10;
        return [{ c, walk, arrive, s: score - walk * 0.15 - wait * 0.08 }];
      }).sort((a, b) => b.s - a.s);
      if (!candidates.length) break;
      const { c, walk, arrive } = candidates[0];
      const stop: Stop = {
        key: c.key, name: c.name, category: c.category, lat: c.lat, lng: c.lng,
        est: c.est, biz: c.biz, site: c.site,
        start: arrive, end: arrive + c.dur, walkMin: walk,
      };
      chosen.push(stop);
      used.add(c.key);
      spent += c.est;
      if (c.site) historicChosen += 1;
      prev = stop;
      clock = arrive + c.dur;
    }
    return chosen;
  }, [bizs, town, start, hoursAvail, interests, accessibleOnly, budgetAmt, pinned, variant, effectiveDay]);

  // Pinned-stop honesty: over-budget pins, lodging pins, unplaced pins.
  const pinnedBizs = bizs.filter((b) => pinned.includes(b.slug));
  const pinnedEst = pinnedBizs.filter((b) => !LODGING_CATS.has(b.category || ''))
    .reduce((a, b) => a + (EST[b.category || ''] ?? 25), 0);
  const lodgingPins = pinnedBizs.filter((b) => LODGING_CATS.has(b.category || ''));
  const unplacedPins = pinnedBizs.filter((b) => !LODGING_CATS.has(b.category || '')
    && !stops.some((st) => st.key === b.slug));

  const totalWalk = stops.reduce((a, s) => a + s.walkMin, 0);
  const estSpend = stops.reduce((a, s) => a + s.est, 0);
  const coupons = stops.filter((s) => s.biz && couponOffered(s.biz)).length;

  // Share link encodes the full setup so the recipient sees this plan:
  // town, day, start, hours, budget, interests, pins, step-free.
  function shareUrl() {
    const q = new URLSearchParams({
      town: town.slug, day: String(effectiveDay), start,
      hours: String(hoursAvail), budget: String(budgetAmt),
      interests: interests.join(','),
    });
    if (pinned.length) q.set('pins', pinned.join(','));
    if (accessibleOnly) q.set('stepfree', '1');
    return `${window.location.origin}${window.location.pathname}?${q.toString()}`;
  }
  async function sharePlan() {
    const url = shareUrl();
    const text = `My ${town.name} Main Street plan (${DAY_LABELS[effectiveDay]}):\n` + stops.map((st) =>
      `${fmt(st.start)} ${st.name}${st.biz?.special ? ` — ${st.biz.special}` : ''}${st.site ? ' (historic site, free)' : ''}`).join('\n') +
      `\nPlanned with Main & Muse\n${url}`;
    try {
      if (navigator.share) await navigator.share({ title: `My ${town.name} day plan`, text, url });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch { /* cancelled */ }
  }

  const chip = (active: boolean): React.CSSProperties => ({
    background: active ? NAVY : 'white', color: active ? 'white' : NAVY,
    border: `1.5px solid ${active ? NAVY : '#B9C7D8'}`, padding: '9px 15px', borderRadius: 12,
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
  });
  const sliderLabel: React.CSSProperties = {
    display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800, color: NAVY, margin: '18px 0 6px',
  };

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', color: '#2E3440' }}>
      <Seo title={`Plan my ${town.name} day — Main & Muse`}
        description={`Build a walkable ${town.name}, ${town.state} itinerary around your time, interests, budget, and accessibility needs — coffee, lunch, shops, and history.`}
        path="/plan/" image={`/og/town-${town.slug}.jpg`} />
      {/* Hero */}
      <header style={{ position: 'relative', color: 'white' }}>
        <img src={town.heroPhoto} alt={`Illustrative main-street photo for ${town.name}`}
          style={{ width: '100%', height: 'min(46vh, 380px)', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(16,26,46,0.55), rgba(16,26,46,0.15) 45%, rgba(16,26,46,0.88))` }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link href={`/map/?town=${town.slug}`} style={{ color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: 15 }}>← Map</Link>
          <TownSelect current={town.slug} path="/plan" />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '24px 20px 26px', maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><LogoMark size={54} /></div>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(32px,6vw,48px)', margin: '0 0 6px', lineHeight: 1.1 }}>
            Plan my {town.name} day
          </h1>
          <p style={{ color: SILVER, fontSize: 16, margin: 0 }}>
            Tell us what you are in the mood for — we will walk you down Main Street.
          </p>
        </div>
      </header>

      <main style={{ maxWidth: 760, margin: '0 auto', padding: '22px 18px 60px' }}>
        {/* Prompt — talk to Muse */}
        <div style={{ background: 'white', border: `1.5px solid ${BRASS}`, borderRadius: 12, padding: 20, boxShadow: '0 10px 30px rgba(27,42,74,0.12)', marginTop: -8 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <LogoMark size={42} />
            <div>
              <label style={{ fontFamily: serif, fontSize: 20, color: NAVY, fontWeight: 700, display: 'block' }}>
                Talk to Main & Muse
              </label>
              <p style={{ color: '#3D4A5C', lineHeight: 1.6, margin: '6px 0 0', fontSize: 15 }}>
                {heard || `Tell me what sounds good in ${town.name} — your time, your budget, your mood — and I will suggest a day shaped by local history, your interests, and your food choices.`}
              </p>
            </div>
          </div>

          {/* Filters: 3 across, two equal rows */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 16 }}>
            {INTERESTS.map((i) => (
              <button key={i.key} type="button" style={{ ...chip(interests.includes(i.key)), padding: '11px 6px', fontSize: 13.5, textAlign: 'center' }}
                onClick={() => setInterests(interests.includes(i.key) ? interests.filter((k) => k !== i.key) : [...interests, i.key])}>
                {i.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <input value={prompt} onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') applyPrompt(prompt); }}
              placeholder={`Romantic afternoon, wine, under ${sym}100, step-free…`}
              style={{ flex: 1, padding: '14px 15px', borderRadius: 14, border: '1.5px solid #D5DEE8', fontSize: 16, minWidth: 0 }} />
            <button type="button" onClick={() => applyPrompt(prompt)}
              style={{ background: BRASS, color: '#2E3440', border: 'none', padding: '0 20px', borderRadius: 14, fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
              Plan it
            </button>
          </div>
          <button type="button" onClick={listen} aria-label="Speak your plan"
            style={{ width: '100%', marginTop: 10, background: listening ? COPPER : NAVY, color: 'white', border: 'none', padding: '15px 10px', borderRadius: 14, fontWeight: 800, fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
            {listening ? 'Listening… tap to stop' : 'Tap and tell me your day'}
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
            {['Slow morning + coffee', `Romantic afternoon under ${sym}100`, 'Shopping, 3 hours', 'Step-free lunch + shops'].map((ex) => (
              <button key={ex} type="button" style={{ ...chip(false), fontSize: 13, padding: '9px 10px', textAlign: 'center' }}
                onClick={() => { setPrompt(ex); applyPrompt(ex); }}>
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '6px 18px 18px', marginTop: 16 }}>
          <div style={sliderLabel}><span>Time on Main Street</span><span style={{ color: COPPER }}>{hoursAvail} hours</span></div>
          <input type="range" min={1} max={10} step={0.5} value={hoursAvail}
            onChange={(e) => setHoursAvail(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: NAVY }} aria-label="Hours available" />
          <div style={sliderLabel}><span>Budget for the day</span><span style={{ color: COPPER }}>up to {sym}{budgetAmt}</span></div>
          <input type="range" min={25} max={300} step={5} value={budgetAmt}
            onChange={(e) => setBudgetAmt(parseInt(e.target.value, 10))}
            style={{ width: '100%', accentColor: COPPER }} aria-label={`Budget in ${town.currency === 'GBP' ? 'pounds' : 'dollars'}`} />
          <div style={sliderLabel}>
            <span>Day</span>
            <span style={{ color: COPPER, fontWeight: 700, fontSize: 13 }}>
              {mounted ? `${DAY_LABELS[effectiveDay]}${planDay === null ? ' (today)' : ''} · ${town.name} time` : ''}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }} role="group" aria-label="Day of week">
            {DAY_ORDER.map((d) => (
              <button key={d} type="button" aria-pressed={mounted && effectiveDay === d}
                onClick={() => setPlanDay(d === todayInTown ? null : d)}
                style={{ ...chip(mounted && effectiveDay === d), padding: '9px 0', fontSize: 13, textAlign: 'center', borderRadius: 10 }}>
                {DAY_LABELS[d]}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
            <label style={{ fontSize: 14, fontWeight: 800, color: NAVY }}>
              Start{' '}
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: 10, border: '1.5px solid #D5DEE8', fontSize: 15, marginLeft: 6 }} />
            </label>
            <label style={{ fontSize: 14, fontWeight: 700 }}>
              <input type="checkbox" checked={accessibleOnly} onChange={(e) => setAccessibleOnly(e.target.checked)} /> ♿ Step-free only
            </label>
          </div>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <>
            <h2 style={{ fontFamily: serif, fontSize: 24, color: NAVY, margin: '28px 0 4px' }}>Suggested for you</h2>
            <p style={{ color: '#5B6B7F', fontSize: 14, marginTop: 0 }}>
              Ranked by ratings and coupon specials; paid listings rank higher and are labeled Sponsored. Tap Add to plan to lock one in.
            </p>
            <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '6px 2px 14px' }}>
              {suggestions.map((b) => (
                <div key={b.slug} style={{ minWidth: 190, maxWidth: 190, display: 'flex', flexDirection: 'column', background: 'white', border: pinned.includes(b.slug) ? `2px solid ${BRASS}` : '1px solid #D5DEE8', borderRadius: 16, overflow: 'hidden' }}>
                  <div style={{ position: 'relative' }}>
                    <img src={b.photoUrl} alt={b.name} style={{ width: '100%', height: 104, objectFit: 'cover', display: 'block' }} />
                    {isPaid(b.tier) && (
                      <span style={{ position: 'absolute', top: 8, left: 8, background: BRASS, color: '#2E3440', fontWeight: 900, fontSize: 11, padding: '3px 9px', borderRadius: 8 }}>Sponsored</span>
                    )}
                  </div>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: NAVY }}>{b.name}</div>
                    <div style={{ fontSize: 13, color: '#5B6B7F' }}>
                      {b.category}{b.rating ? ` · ★ ${b.rating.toFixed(1)} (${b.reviews})` : ''}{sourcedAccessible(b) ? ' · ♿' : ''}
                    </div>
                    <div style={{ marginTop: 5 }}><OpenNow hours={b.hours} timezone={town.timezone} /></div>
                    {couponOffered(b) && (
                      <div style={{ fontSize: 13, color: COPPER, fontWeight: 700, marginTop: 4 }}>{b.special}</div>
                    )}
                    <div style={{ height: 9 }} />
                    <button type="button"
                      onClick={() => togglePin(b.slug)}
                      style={{ marginTop: 'auto', background: pinned.includes(b.slug) ? BRASS : NAVY, color: pinned.includes(b.slug) ? '#2E3440' : 'white', border: 'none', padding: '8px 13px', borderRadius: 16, fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
                      {pinned.includes(b.slug) ? 'Pinned' : 'Add to plan'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Itinerary */}
        <h2 style={{ fontFamily: serif, fontSize: 26, color: NAVY, margin: '22px 0 4px' }}>Your itinerary</h2>
        {bizs.length === 0 && <p style={{ color: '#5B6B7F' }}>Loading Main Street…</p>}
        {bizs.length > 0 && stops.length === 0 && (
          <p style={{ color: '#5B6B7F' }}>No stops fit those choices on {DAY_LABELS[effectiveDay]} — try another day, more time, a later start, or fewer filters. (Shops open around 10 AM.)</p>
        )}
        {stops.length > 0 && (
          <p style={{ color: '#5B6B7F', fontWeight: 600 }}>
            {DAY_LABELS[effectiveDay]} · {stops.length} stops · ~{totalWalk} min walking · est. {sym}{estSpend} of {sym}{budgetAmt} budget
            {coupons ? ` · ${coupons} coupon special${coupons === 1 ? '' : 's'}` : ''}
          </p>
        )}
        {pinnedEst > budgetAmt && (
          <p style={{ color: COPPER, fontWeight: 700, fontSize: 14 }}>
            Your pinned stops alone come to about {sym}{pinnedEst} — over your {sym}{budgetAmt} budget —
            so this plan keeps only the ones that fit. Raise the budget to include them all.
          </p>
        )}
        {lodgingPins.length > 0 && (
          <p style={{ color: '#5B6B7F', fontSize: 14 }}>
            Left out: {lodgingPins.map((b) => b.name).join(', ')} — lodging is where you sleep, not a day stop.
          </p>
        )}
        {bizs.length > 0 && unplacedPins.length > 0 && pinnedEst <= budgetAmt && (
          <p style={{ color: '#5B6B7F', fontSize: 14 }}>
            Couldn&rsquo;t fit on {DAY_LABELS[effectiveDay]}: {unplacedPins.map((b) =>
              intervalsForDay(b.hours, effectiveDay)?.length === 0 ? `${b.name} (closed ${DAY_LABELS[effectiveDay]})` : b.name,
            ).join(', ')} — try another day, more time, or a different start.
          </p>
        )}
        <div style={{ position: 'relative', marginTop: 8 }}>
          {stops.length > 1 && (
            <div style={{ position: 'absolute', left: 17, top: 24, bottom: 24, width: 2, background: `linear-gradient(${BRASS}, ${COPPER})`, opacity: 0.55 }} />
          )}
          {stops.map((s, i) => (
            <div key={s.key}>
              {i > 0 && <div style={{ color: '#64748C', fontSize: 13, padding: '3px 0 3px 46px', fontWeight: 600 }}>{s.walkMin} min walk</div>}
              <div style={{ display: 'flex', gap: 12, alignItems: 'stretch', marginBottom: 10, position: 'relative' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: NAVY, color: BRASS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1, border: `2px solid ${BRASS}` }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, overflow: 'hidden', display: 'flex' }}>
                  <img src={s.biz ? s.biz.photoUrl : (s.site?.photo || FALLBACK)} alt={s.name} style={{ width: 92, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '12px 14px', flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 17, color: NAVY }}>
                        {s.name}{s.biz && sourcedAccessible(s.biz) ? ' ♿' : ''}
                        {s.biz && isPaid(s.biz.tier) && (
                          <span style={{ background: BRASS, color: '#2E3440', fontWeight: 900, fontSize: 11, padding: '2px 8px', borderRadius: 8, marginLeft: 8, verticalAlign: 'middle' }}>Sponsored</span>
                        )}
                        {s.site && (
                          <span style={{ background: SILVER, color: NAVY, fontWeight: 900, fontSize: 11, padding: '2px 8px', borderRadius: 8, marginLeft: 8, verticalAlign: 'middle' }}>Historic site · Free</span>
                        )}
                      </strong>
                      <span style={{ color: COPPER, fontWeight: 800, whiteSpace: 'nowrap' }}>{fmt(s.start)}–{fmt(s.end)}</span>
                    </div>
                    <div style={{ color: '#5B6B7F', fontSize: 14 }}>
                      {s.category}
                      {s.biz?.rating ? ` · ★ ${s.biz.rating.toFixed(1)}` : ''}
                      {s.site ? ` · ${s.site.year} · ${s.site.address}` : ` · est. ${sym}${s.est}`}
                      {s.biz?.hours ? ` · ${s.biz.hours}` : ''}
                    </div>
                    {s.biz && <div style={{ marginTop: 5 }}><OpenNow hours={s.biz.hours} timezone={town.timezone} /></div>}
                    {s.site && <div style={{ color: '#3D4A5C', fontSize: 14, marginTop: 3 }}>{s.site.blurb}</div>}
                    {s.biz && couponOffered(s.biz) && (
                      <div style={{ color: COPPER, fontSize: 14, fontWeight: 700, marginTop: 3 }}>{s.biz.special}</div>
                    )}
                    {s.biz && (
                      <Link href={`/business/${s.biz.slug}`} style={{ color: NAVY, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                        View page{couponOffered(s.biz) ? ' + get coupon' : ''} →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {stops.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
            <button type="button" onClick={() => setVariant(variant + 1)}
              style={{ background: 'white', color: NAVY, border: `1.5px solid ${NAVY}`, padding: '13px 20px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
              Another plan
            </button>
            <button type="button" onClick={sharePlan}
              style={{ background: NAVY, color: 'white', border: 'none', padding: '13px 20px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
              {copied ? 'Copied ✓' : 'Share my plan'}
            </button>
          </div>
        )}
        <p style={{ color: '#94A6BA', fontSize: 12, marginTop: 22 }}>
          Estimates are per person and hours can change — tap a stop to confirm before you go.
          Coupons are one per visitor, redeemed in store.
        </p>
      </main>
    </div>
  );
}
