import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { townFromUrl } from '../lib/towns';
import { isService } from '../lib/services';
import { TownSelect } from '../components/TownSelect';

// Smart day planner: builds a timed, walkable itinerary from live Main Street
// data (hours, specials/coupons, accessibility, distance). Runs free in the
// browser — no AI API key or per-plan cost. A hosted LLM can later re-rank /
// narrate these same candidates via an /api/plan function if desired.

type Biz = {
  id: string; name: string; slug: string; category: string | null;
  description: string | null; hours: string | null; special: string | null;
  accessible: boolean | null; lat: number; lng: number; tier?: string;
  coupon_enabled?: boolean;
};
type Stop = { biz: Biz; start: number; end: number; walkMin: number; why: string };

const INTERESTS: { key: string; label: string; cats: string[] }[] = [
  { key: 'food', label: '🍽️ Food', cats: ['Restaurant'] },
  { key: 'coffee', label: '☕ Coffee', cats: ['Cafe'] },
  { key: 'shopping', label: '🛍️ Shopping', cats: ['Shopping'] },
  { key: 'wine', label: '🍷 Wine & drinks', cats: ['Winery', 'Bar'] },
];
const DUR: Record<string, number> = { Cafe: 35, Shopping: 40, Winery: 60, Restaurant: 70, Bar: 60 };
const COST: Record<string, number> = { Cafe: 1, Shopping: 2, Winery: 2, Restaurant: 2, Bar: 2 };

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
  const [start, setStart] = useState('10:00');
  const [hoursAvail, setHoursAvail] = useState(4);
  const [interests, setInterests] = useState<string[]>(['food', 'coffee', 'shopping']);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [budget, setBudget] = useState(2);
  const [variant, setVariant] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    supabase.from('businesses').select('*').then(({ data }) => {
      setBizs(((data as Biz[]) || []).filter((b: any) => b.approved !== false && (b.town || 'galena') === town.slug && !isService(b)));
    });
  }, []);

  const stops = useMemo<Stop[]>(() => {
    if (!bizs.length) return [];
    const [sh, sm] = start.split(':').map(Number);
    let clock = sh * 60 + sm;
    const endBy = clock + hoursAvail * 60;
    const wantedCats = new Set(INTERESTS.filter((i) => interests.includes(i.key)).flatMap((i) => i.cats));
    const pool = bizs.filter((b) =>
      (!accessibleOnly || b.accessible === true) &&
      (wantedCats.size === 0 || wantedCats.has(b.category || '')));
    const score = (b: Biz, atMin: number) => {
      let s = 0;
      if (b.special && b.coupon_enabled !== false) s += 3;          // coupon deal
      if (b.tier === 'premium') s += 1.5;
      if (b.accessible === true) s += 0.5;
      const cost = COST[b.category || ''] ?? 2;
      if (budget === 1) s += cost === 1 ? 2 : -1.5;
      if (budget === 3) s += cost >= 2 ? 1 : 0;
      const hr = atMin / 60;
      if (b.category === 'Cafe') s += hr < 11 ? 3 : hr > 15 ? -2 : 0.5;
      if (b.category === 'Restaurant') s += (hr >= 11 && hr <= 13.5) || hr >= 17 ? 3.5 : -1;
      if (b.category === 'Winery' || b.category === 'Bar') s += hr >= 14 ? 3 : -1;
      if (b.category === 'Shopping') s += hr >= 10 && hr <= 16.5 ? 2 : -1;
      // deterministic shuffle per variant so "another plan" differs
      const hash = b.slug.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      s += ((hash * (variant + 3)) % 10) / 10;
      return s;
    };
    const chosen: Stop[] = [];
    const used = new Set<string>();
    let prev: Biz | null = null;
    while (clock < endBy) {
      const candidates = pool.filter((b) => !used.has(b.slug)).map((b) => {
        const walk = prev ? Math.max(2, Math.round(distM(prev, b) / 80)) : 0;
        const arrive = clock + walk;
        const dur = DUR[b.category || ''] ?? 45;
        const hrs = parseHours(b.hours);
        const openOk = !hrs || (arrive >= hrs.open - 15 && arrive + dur <= hrs.close + 15);
        return { b, walk, arrive, dur, openOk, s: score(b, arrive) - walk * 0.15 };
      }).filter((c) => c.openOk && c.arrive + c.dur <= endBy + 20)
        .sort((a, b) => b.s - a.s);
      if (!candidates.length) break;
      const c = candidates[0];
      const why = [
        c.b.special && c.b.coupon_enabled !== false ? `🎟️ Coupon: ${c.b.special}` : '',
        c.b.accessible === true ? '♿ Accessible' : '',
        c.b.hours ? `Hours: ${c.b.hours}` : '',
      ].filter(Boolean).join(' · ');
      chosen.push({ biz: c.b, start: c.arrive, end: c.arrive + c.dur, walkMin: c.walk, why });
      used.add(c.b.slug);
      prev = c.b;
      clock = c.arrive + c.dur;
      if (chosen.length >= 8) break;
    }
    return chosen;
  }, [bizs, start, hoursAvail, interests, accessibleOnly, budget, variant]);

  const totalWalk = stops.reduce((a, s) => a + s.walkMin, 0);
  const coupons = stops.filter((s) => s.biz.special && s.biz.coupon_enabled !== false).length;

  async function sharePlan() {
    const text = `My ${town.name} Main Street plan:\n` + stops.map((s) =>
      `${fmt(s.start)} ${s.biz.name}${s.biz.special ? ` — ${s.biz.special}` : ''}`).join('\n') +
      `\nPlanned with Main Street Muse`;
    try {
      if (navigator.share) await navigator.share({ title: `My ${town.name} day plan`, text });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch { /* cancelled */ }
  }

  const chip = (active: boolean): React.CSSProperties => ({
    background: active ? '#1B2A4A' : 'white', color: active ? 'white' : '#1B2A4A',
    border: '1px solid #1B2A4A', padding: '8px 13px', borderRadius: 20,
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  });
  const label: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 700, margin: '16px 0 8px' };

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: 16 }}>
        <Link href="/" style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        <h1 style={{ fontSize: 30, margin: '10px 0 4px' }}>✨ Plan my {town.name} day</h1>
        <div style={{ margin: '8px 0' }}><TownSelect current={town.slug} path="/plan" /></div>
        <p style={{ color: '#555', lineHeight: 1.55, marginTop: 0 }}>
          Tell us your time, interests, and budget — we build a walkable Main Street
          itinerary around opening hours, coupon specials, and accessibility.
        </p>

        <span style={label}>Start time</span>
        <input type="time" value={start} onChange={(e) => setStart(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: '1px solid #ccc', fontSize: 16 }} />
        <span style={label}>How much time do you have?</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[2, 4, 6, 8].map((h) => (
            <button key={h} type="button" style={chip(hoursAvail === h)} onClick={() => setHoursAvail(h)}>{h} hours</button>
          ))}
        </div>
        <span style={label}>Interests</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {INTERESTS.map((i) => (
            <button key={i.key} type="button" style={chip(interests.includes(i.key))}
              onClick={() => setInterests(interests.includes(i.key) ? interests.filter((k) => k !== i.key) : [...interests, i.key])}>
              {i.label}
            </button>
          ))}
        </div>
        <span style={label}>Budget</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {[[1, '$ Thrifty'], [2, '$$ Comfortable'], [3, '$$$ Treat myself']].map(([v, t]) => (
            <button key={v} type="button" style={chip(budget === v)} onClick={() => setBudget(v as number)}>{t}</button>
          ))}
        </div>
        <label style={{ display: 'block', marginTop: 16, fontSize: 15 }}>
          <input type="checkbox" checked={accessibleOnly} onChange={(e) => setAccessibleOnly(e.target.checked)} /> ♿ Accessible stops only
        </label>

        <h2 style={{ fontSize: 22, marginTop: 28 }}>Your itinerary</h2>
        {bizs.length === 0 && <p style={{ color: '#555' }}>Loading Main Street…</p>}
        {bizs.length > 0 && stops.length === 0 && (
          <p style={{ color: '#555' }}>No stops fit those choices — try more time, a later start, or fewer filters. (Shops open around 10 AM.)</p>
        )}
        {stops.length > 0 && (
          <p style={{ color: '#555' }}>
            {stops.length} stops · ~{totalWalk} min total walking{coupons ? ` · 🎟️ ${coupons} coupon special${coupons === 1 ? '' : 's'}` : ''}
          </p>
        )}
        {stops.map((s, i) => (
          <div key={s.biz.slug}>
            {i > 0 && <div style={{ color: '#888', fontSize: 13, padding: '2px 0 2px 18px' }}>🚶 {s.walkMin} min walk</div>}
            <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 14, padding: 14, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <strong style={{ fontSize: 17 }}>{i + 1}. {s.biz.name}</strong>
                <span style={{ color: '#1B2A4A', fontWeight: 700, whiteSpace: 'nowrap' }}>{fmt(s.start)}–{fmt(s.end)}</span>
              </div>
              <div style={{ color: '#666', fontSize: 14 }}>{s.biz.category} · {s.biz.description}</div>
              {s.why && <div style={{ color: '#C0682F', fontSize: 14, marginTop: 4 }}>{s.why}</div>}
              <Link href={`/business/${s.biz.slug}`} style={{ color: '#1B2A4A', fontSize: 14, fontWeight: 600 }}>
                View page{s.biz.special && s.biz.coupon_enabled !== false ? ' + get coupon' : ''} →
              </Link>
            </div>
          </div>
        ))}
        {stops.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
            <button type="button" onClick={() => setVariant(variant + 1)}
              style={{ background: 'white', color: '#1B2A4A', border: '1px solid #1B2A4A', padding: '12px 18px', borderRadius: 24, fontWeight: 700, cursor: 'pointer' }}>
              🔀 Another plan
            </button>
            <button type="button" onClick={sharePlan}
              style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '12px 18px', borderRadius: 24, fontWeight: 700, cursor: 'pointer' }}>
              {copied ? 'Copied ✓' : 'Share my plan'}
            </button>
          </div>
        )}
        <p style={{ color: '#999', fontSize: 12, marginTop: 20 }}>
          Hours can change — tap a stop to confirm before you go. Coupons are one per visitor, redeemed in store.
        </p>
      </div>
    </div>
  );
}
