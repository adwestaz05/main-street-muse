import Seo from '../components/Seo';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS } from '../lib/supabase';
import { townFromUrl } from '../lib/towns';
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
type Stop = { biz: Biz; start: number; end: number; walkMin: number };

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
const FALLBACK = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400';

function parseHours(h: string | null): { open: number; close: number } | null {
  if (!h) return null;
  const times = Array.from(h.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/gi)).map((m) => {
    let hr = parseInt(m[1], 10) % 12;
    if (m[3].toLowerCase() === 'pm') hr += 12;
    return hr * 60 + (m[2] ? parseInt(m[2], 10) : 0);
  });
  if (!times.length) return null;
  if (/from/i.test(h) && times.length === 1) return { open: times[0], close: 22 * 60 };
  if (times.length >= 2) return { open: times[0], close: Math.max(...times.slice(1)) };
  return { open: times[0], close: 20 * 60 };
}
function distM(a: Biz, b: Biz) {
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
  const [town] = useState(() => townFromUrl());
  const [bizs, setBizs] = useState<Biz[]>([]);
  const [prompt, setPrompt] = useState('');
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [start, setStart] = useState('10:00');
  const [hoursAvail, setHoursAvail] = useState(4);
  const [budgetDollars, setBudgetDollars] = useState(120);
  const [interests, setInterests] = useState<string[]>(['food', 'coffee', 'shopping']);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);
  const [variant, setVariant] = useState(0);
  const [copied, setCopied] = useState(false);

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

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('businesses').select(BUSINESS_COLUMNS);
      const list = ((data as Biz[]) || []).filter((b: any) =>
        b.approved !== false && (b.town || 'galena') === town.slug && !isService(b));
      const [{ data: photos }, { data: revs }] = await Promise.all([
        supabase.from('business_photos').select('business_id,url,is_primary'),
        supabase.from('business_reviews').select('business_id,stars').eq('approved', true),
      ]);
      const photoBy: Record<string, string> = {};
      (photos || []).filter((p: any) => /^https:\/\//.test(p.url || ''))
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
  }, []);

  // Natural-language prompt -> planner controls.
  function applyPrompt(text: string) {
    const t = text.toLowerCase();
    const notes: string[] = [];
    const ints = new Set<string>();
    if (/coffee|cafe|café|breakfast|brunch|pastry/.test(t)) ints.add('coffee');
    if (/lunch|dinner|eat|food|restaurant|hungry|burger|steak/.test(t)) ints.add('food');
    if (/shop|shopping|gift|antique|candle|browse|souvenir/.test(t)) ints.add('shopping');
    if (/wine|winery|drink|beer|bar|tasting|cocktail/.test(t)) ints.add('wine');
    if (/romantic|date|anniversary/.test(t)) { ints.add('wine'); ints.add('food'); notes.push('romantic'); }
    if (/spa|massage|relax|pamper|wellness|facial/.test(t)) { ints.add('relax'); notes.push('relax & spa'); }
    if (/ghost|tour|haunted|history|fun|experience|show|music/.test(t)) { ints.add('tours'); notes.push('tours & fun'); }
    if (/kids|family|children/.test(t)) { ints.add('food'); ints.add('shopping'); notes.push('family'); }
    if (ints.size) setInterests(Array.from(ints));
    const money = t.match(/\$\s?(\d{2,3})/) || t.match(/under\s+(\d{2,3})/);
    if (money) { setBudgetDollars(Math.min(300, Math.max(25, parseInt(money[1], 10)))); notes.push(`under $${money[1]}`); }
    if (/cheap|thrifty|budget|save|deal|coupon/.test(t)) { setBudgetDollars(60); notes.push('thrifty'); }
    if (/splurge|fancy|treat|best/.test(t)) { setBudgetDollars(250); notes.push('treat yourself'); }
    const hrs = t.match(/(\d+(?:\.\d+)?)\s*(?:hours|hrs|hour)/);
    if (hrs) setHoursAvail(Math.min(10, Math.max(1, parseFloat(hrs[1]))));
    if (/morning/.test(t)) { setStart('09:00'); if (!hrs) setHoursAvail(3); }
    if (/afternoon/.test(t)) { setStart('13:00'); if (!hrs) setHoursAvail(4); }
    if (/evening|tonight|night/.test(t)) { setStart('17:00'); if (!hrs) setHoursAvail(3); }
    if (/accessible|step-free|wheelchair|mobility/.test(t)) { setAccessibleOnly(true); notes.push('step-free'); }
    setHeard(notes.length || ints.size
      ? `That sounds like a beautiful day in ${town.name}. Based on your interests, your budget, and a little local history, here is a walkable plan built around ${[...Array.from(ints), ...notes].join(', ')} — tweak the filters below and it reshapes itself.`
      : 'Tell me a mood, a budget, or a craving — coffee, wine, spa, a ghost tour, romantic, under $100, three hours, step-free — and I will build your day around it.');
    setVariant((v) => v + 1);
  }

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setHeard('Voice input is not supported in this browser yet — typing works great.'); return; }
    const rec = new SR();
    rec.lang = 'en-US'; rec.interimResults = false;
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
    if (b.special && b.coupon_enabled !== false) s += 3;      // coupon / special
    if (b.accessible === true) s += 0.5;
    return s;
  };

  const suggestions = useMemo(() =>
    [...bizs].filter((b) => !accessibleOnly || b.accessible === true)
      .sort((a, b) => scoreBase(b) - scoreBase(a)).slice(0, 8),
  [bizs, accessibleOnly]);

  const stops = useMemo<Stop[]>(() => {
    if (!bizs.length) return [];
    const [sh, sm] = start.split(':').map(Number);
    let clock = sh * 60 + sm;
    const endBy = clock + hoursAvail * 60;
    const wantedCats = new Set(INTERESTS.filter((i) => interests.includes(i.key)).flatMap((i) => i.cats));
    const pool = bizs.filter((b) =>
      (!accessibleOnly || b.accessible === true) &&
      (wantedCats.size === 0 || wantedCats.has(b.category || '') || pinned.includes(b.slug)));
    const score = (b: Biz, atMin: number, spent: number) => {
      let s = scoreBase(b);
      if (pinned.includes(b.slug)) s += 6;
      const est = EST[b.category || ''] ?? 25;
      if (spent + est > budgetDollars) s -= 4;
      else if (budgetDollars <= 70 && est <= 15) s += 1.5;
      const hr = atMin / 60;
      if (b.category === 'Cafe') s += hr < 11 ? 3 : hr > 15 ? -2 : 0.5;
      if (b.category === 'Restaurant') s += (hr >= 11 && hr <= 13.5) || hr >= 17 ? 3.5 : -1;
      if (b.category === 'Winery' || b.category === 'Bar') s += hr >= 14 ? 3 : -1;
      if (b.category === 'Shopping') s += hr >= 10 && hr <= 16.5 ? 2 : -1;
      const hash = b.slug.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      s += ((hash * (variant + 3)) % 10) / 10;
      return s;
    };
    const chosen: Stop[] = [];
    const used = new Set<string>();
    let prev: Biz | null = null;
    let spent = 0;
    while (clock < endBy) {
      const candidates = pool.filter((b) => !used.has(b.slug)).map((b) => {
        const walk = prev ? Math.max(2, Math.round(distM(prev, b) / 80)) : 0;
        const arrive = clock + walk;
        const dur = DUR[b.category || ''] ?? 45;
        const hrs = parseHours(b.hours);
        const openOk = !hrs || (arrive >= hrs.open - 15 && arrive + dur <= hrs.close + 15);
        return { b, walk, arrive, dur, openOk, s: score(b, arrive, spent) - walk * 0.15 };
      }).filter((c) => c.openOk && c.arrive + c.dur <= endBy + 20)
        .sort((a, b) => b.s - a.s);
      if (!candidates.length) break;
      const c = candidates[0];
      chosen.push({ biz: c.b, start: c.arrive, end: c.arrive + c.dur, walkMin: c.walk });
      used.add(c.b.slug);
      spent += EST[c.b.category || ''] ?? 25;
      prev = c.b;
      clock = c.arrive + c.dur;
      if (chosen.length >= 8) break;
    }
    return chosen;
  }, [bizs, start, hoursAvail, interests, accessibleOnly, budgetDollars, pinned, variant]);

  const totalWalk = stops.reduce((a, s) => a + s.walkMin, 0);
  const estSpend = stops.reduce((a, s) => a + (EST[s.biz.category || ''] ?? 25), 0);
  const coupons = stops.filter((s) => s.biz.special && s.biz.coupon_enabled !== false).length;

  async function sharePlan() {
    const text = `My ${town.name} Main Street plan:\n` + stops.map((s) =>
      `${fmt(s.start)} ${s.biz.name}${s.biz.special ? ` — ${s.biz.special}` : ''}`).join('\n') +
      `\nPlanned with Main & Muse`;
    try {
      if (navigator.share) await navigator.share({ title: `My ${town.name} day plan`, text });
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
        path="/plan/" image={town.heroPhoto} />
      {/* Hero */}
      <header style={{ position: 'relative', color: 'white' }}>
        <img src={town.heroPhoto} alt={`Illustrative main-street photo for ${town.name}`}
          style={{ width: '100%', height: 'min(46vh, 380px)', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(16,26,46,0.55), rgba(16,26,46,0.15) 45%, rgba(16,26,46,0.88))` }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: 15 }}>← Map</Link>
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
              placeholder="Romantic afternoon, wine, under $100, step-free…"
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
            {['Slow morning + coffee', 'Romantic afternoon under $100', 'Shopping, 3 hours', 'Step-free lunch + shops'].map((ex) => (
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
          <div style={sliderLabel}><span>Budget for the day</span><span style={{ color: COPPER }}>up to ${budgetDollars}</span></div>
          <input type="range" min={25} max={300} step={5} value={budgetDollars}
            onChange={(e) => setBudgetDollars(parseInt(e.target.value, 10))}
            style={{ width: '100%', accentColor: COPPER }} aria-label="Budget in dollars" />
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
              Ranked by premium tier, ratings, and coupon specials. Tap Pin to lock one into your plan.
            </p>
            <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '6px 2px 14px' }}>
              {suggestions.map((b) => (
                <div key={b.slug} style={{ minWidth: 190, maxWidth: 190, display: 'flex', flexDirection: 'column', background: 'white', border: pinned.includes(b.slug) ? `2px solid ${BRASS}` : '1px solid #D5DEE8', borderRadius: 16, overflow: 'hidden' }}>
                  <div style={{ position: 'relative' }}>
                    <img src={b.photoUrl} alt={b.name} style={{ width: '100%', height: 104, objectFit: 'cover', display: 'block' }} />
                    {(b.tier === 'premium' || b.tier === 'premium_plus') && (
                      <span style={{ position: 'absolute', top: 8, left: 8, background: BRASS, color: '#2E3440', fontWeight: 900, fontSize: 11, padding: '3px 9px', borderRadius: 10 }}>★ PREMIUM</span>
                    )}
                  </div>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: NAVY }}>{b.name}</div>
                    <div style={{ fontSize: 13, color: '#5B6B7F' }}>
                      {b.category}{b.rating ? ` · ★ ${b.rating.toFixed(1)} (${b.reviews})` : ''}{b.accessible === true ? ' · ♿' : ''}
                    </div>
                    {b.special && b.coupon_enabled !== false && (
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
          <p style={{ color: '#5B6B7F' }}>No stops fit those choices — try more time, a later start, or fewer filters. (Shops open around 10 AM.)</p>
        )}
        {stops.length > 0 && (
          <p style={{ color: '#5B6B7F', fontWeight: 600 }}>
            {stops.length} stops · ~{totalWalk} min walking · est. ${estSpend} of ${budgetDollars}
            {coupons ? ` · ${coupons} coupon special${coupons === 1 ? '' : 's'}` : ''}
          </p>
        )}
        <div style={{ position: 'relative', marginTop: 8 }}>
          {stops.length > 1 && (
            <div style={{ position: 'absolute', left: 17, top: 24, bottom: 24, width: 2, background: `linear-gradient(${BRASS}, ${COPPER})`, opacity: 0.55 }} />
          )}
          {stops.map((s, i) => (
            <div key={s.biz.slug}>
              {i > 0 && <div style={{ color: '#64748C', fontSize: 13, padding: '3px 0 3px 46px', fontWeight: 600 }}>{s.walkMin} min walk</div>}
              <div style={{ display: 'flex', gap: 12, alignItems: 'stretch', marginBottom: 10, position: 'relative' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: NAVY, color: BRASS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1, border: `2px solid ${BRASS}` }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, overflow: 'hidden', display: 'flex' }}>
                  <img src={s.biz.photoUrl} alt={s.biz.name} style={{ width: 92, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '12px 14px', flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 17, color: NAVY }}>
                        {s.biz.name}{(s.biz.tier === 'premium' || s.biz.tier === 'premium_plus') ? ' ★' : ''}{s.biz.accessible === true ? ' ♿' : ''}
                      </strong>
                      <span style={{ color: COPPER, fontWeight: 800, whiteSpace: 'nowrap' }}>{fmt(s.start)}–{fmt(s.end)}</span>
                    </div>
                    <div style={{ color: '#5B6B7F', fontSize: 14 }}>
                      {s.biz.category}{s.biz.rating ? ` · ★ ${s.biz.rating.toFixed(1)}` : ''} · est. ${EST[s.biz.category || ''] ?? 25}
                      {s.biz.hours ? ` · ${s.biz.hours}` : ''}
                    </div>
                    {s.biz.special && s.biz.coupon_enabled !== false && (
                      <div style={{ color: COPPER, fontSize: 14, fontWeight: 700, marginTop: 3 }}>{s.biz.special}</div>
                    )}
                    <Link href={`/business/${s.biz.slug}`} style={{ color: NAVY, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                      View page{s.biz.special && s.biz.coupon_enabled !== false ? ' + get coupon' : ''} →
                    </Link>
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
