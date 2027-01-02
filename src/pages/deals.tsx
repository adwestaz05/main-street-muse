import Seo from '../components/Seo';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS, BUSINESS_COLUMNS_EXT } from '../lib/supabase';
import { useTown, getTown } from '../lib/towns';
import { TownSelect } from '../components/TownSelect';
import { LogoMark } from '../components/Logo';
import OpenNow from '../components/OpenNow';
import { trackPageView } from '../lib/track';
import { isPublished, visibleSpecial, licensedPhoto, CATEGORY_PLACEHOLDER } from '../lib/trust';

// Today's deals: every approved shop in the selected town with a special
// posted. Deals are set by each shop (businesses.special); coupon_enabled
// only controls whether a QR coupon code is issued on the shop page.
// "Add to plan" saves slugs to localStorage msm-plan-deals, which the
// planner reads as pinned stops. GPS is optional, on-device only: it sorts
// by distance and never leaves the phone.

type Deal = {
  id: string; slug: string; name: string; category: string | null;
  special: string; hours: string | null; lat: number | null; lng: number | null;
  coupon_enabled?: boolean | null; photoUrl?: string; special_photo_url?: string | null;
};

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";
const FALLBACK = CATEGORY_PLACEHOLDER;
const PLAN_KEY = 'msm-plan-deals';

function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function formatDistance(m: number): string {
  if (m < 160) return `${Math.round(m * 3.281)} ft away`;
  const mi = m / 1609.34;
  return `${mi < 10 ? mi.toFixed(1) : Math.round(mi)} mi away`;
}
function loadSaved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(PLAN_KEY) || '[]');
    return Array.isArray(v) ? v.filter((s) => typeof s === 'string') : [];
  } catch { return []; }
}

export default function Deals({ townSlug }: { townSlug?: string } = {}) {
  const { town, ready } = useTown(townSlug ? getTown(townSlug) : undefined);
  const [deals, setDeals] = useState<Deal[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [category, setCategory] = useState('All');
  const [saved, setSaved] = useState<string[]>([]);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locMsg, setLocMsg] = useState('');

  useEffect(() => { setSaved(loadSaved()); trackPageView('deals', town.slug, town.slug); }, [town.slug]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const q = (cols: string) => supabase.from('businesses').select(cols)
        .eq('town', town.slug).not('special', 'is', null).neq('special', '');
      let { data, error } = await q(BUSINESS_COLUMNS_EXT);
      if (error) ({ data, error } = await q(BUSINESS_COLUMNS));
      if (cancelled) return;
      if (error || !data) { setLoadError(true); setDeals([]); return; }
      const rows = (data as any[]).filter(
        (b) => isPublished(b) && !!visibleSpecial(b) && typeof b.special === 'string' && b.special.trim() !== '',
      ) as Deal[];
      let { data: photos }: { data: any } = await supabase.from('business_photos').select('business_id,url,is_primary,photo_source,photo_credit,photo_license');
      if (!photos) ({ data: photos } = await supabase.from('business_photos').select('business_id,url,is_primary'));
      if (cancelled) return;
      const photoBy: Record<string, string> = {};
      (photos || [])
        .map((p: any) => ({...p,url:licensedPhoto(p)})).filter((p: any) => p.url)
        .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary))
        .forEach((p: any) => { if (!photoBy[p.business_id]) photoBy[p.business_id] = p.url; });
      setDeals(rows.map((b) => ({ ...b, special: b.special.trim(), photoUrl: photoBy[b.id] || FALLBACK })));
    })();
    return () => { cancelled = true; };
  }, [town.slug]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set((deals || []).map((d) => d.category).filter(Boolean))) as string[];
    return ['All', ...cats.sort()];
  }, [deals]);

  const shown = useMemo(() => {
    let list = (deals || []).filter((d) => category === 'All' || d.category === category);
    if (userLoc) {
      list = [...list].sort((a, b) => {
        const da = a.lat != null && a.lng != null ? distanceMeters(userLoc, { lat: a.lat, lng: a.lng }) : Infinity;
        const db = b.lat != null && b.lng != null ? distanceMeters(userLoc, { lat: b.lat, lng: b.lng }) : Infinity;
        return da - db;
      });
    }
    return list;
  }, [deals, category, userLoc]);

  const savedHere = (deals || []).filter((d) => saved.includes(d.slug)).length;

  function toggleSaved(slug: string) {
    const next = saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug];
    setSaved(next);
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) { setLocMsg('Location is not available on this device.'); return; }
    setLocating(true); setLocMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocMsg('Sorted nearest first. Your location stays on this device.');
      },
      () => { setLocating(false); setLocMsg('Location permission was not granted — deals stay in town order.'); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const chip = (active: boolean): React.CSSProperties => ({
    background: active ? NAVY : 'white', color: active ? 'white' : NAVY,
    border: `1.5px solid ${NAVY}`, padding: '10px 16px', borderRadius: 12,
    fontSize: 14, fontWeight: 800, cursor: 'pointer', minHeight: 44, boxSizing: 'border-box',
    fontFamily: 'inherit', whiteSpace: 'nowrap',
  });

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', color: '#2E3440' }}>
      {townSlug ? (
        <Seo title={`Today's deals in ${town.name} — Main & Muse`}
          description={`Shop specials and coupon deals posted by local businesses in ${town.name}, ${town.state} — grab a one-time QR coupon and show it at the counter.`}
          path={`/deals/${town.slug}/`}
          image={`/og/town-${town.slug}.jpg`}
          locale={town.country === 'GB' ? 'en_GB' : 'en_US'} />
      ) : (
        <Seo title="Today's small-town deals — Main & Muse"
          description="Shop specials and coupon deals posted by local businesses in small historic towns — pick your town, grab a one-time QR coupon and show it at the counter."
          path="/deals/" />
      )}

      <header style={{ background: `linear-gradient(180deg, ${DEEP}, ${NAVY})`, color: 'white', borderBottom: `2px solid ${BRASS}` }}>
        <div style={{ maxWidth: 980, margin: '0 auto', padding: '14px 20px 26px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/" aria-label="Main & Muse home" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'white', minHeight: 44 }}>
              <span style={{ borderRadius: '50%', overflow: 'hidden', border: `2px solid ${BRASS}`, lineHeight: 0 }}><LogoMark size={40} /></span>
              <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 19 }}>Main &amp; Muse</span>
            </Link>
            <TownSelect current={town.slug} path="/deals" />
          </div>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(30px, 6vw, 44px)', lineHeight: 1.12, margin: '18px 0 8px' }}>
            {townSlug || ready ? <>Today&rsquo;s deals in {town.name}</> : <>Today&rsquo;s deals in small towns</>}
          </h1>
          <p style={{ color: '#D7E1EE', fontSize: 16, lineHeight: 1.55, margin: 0, maxWidth: 640 }}>
            Picture your afternoon in {town.name} — coffee on a sunny corner, a quiet
            bookshop, dinner worth lingering over. These are today&rsquo;s reasons to wander:
            specials set by each shop{deals && deals.length > 0 ? `, ${deals.length} posted right now` : ''},
            posted by the shop — confirm at the counter.
          </p>
        </div>
      </header>

      <main style={{ maxWidth: 980, margin: '0 auto', padding: '20px 20px 56px' }}>
        {/* Location-aware browsing (optional, on-device) */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" onClick={useMyLocation} disabled={locating} aria-pressed={!!userLoc}
            style={{ background: userLoc ? COPPER : 'white', color: userLoc ? 'white' : COPPER, border: `1.5px solid ${COPPER}`, padding: '10px 18px', borderRadius: 12, fontWeight: 800, fontSize: 15, cursor: locating ? 'wait' : 'pointer', minHeight: 44, boxSizing: 'border-box', fontFamily: 'inherit' }}>
            {locating ? 'Finding you…' : userLoc ? 'Nearest first ✓' : 'Use my location'}
          </button>
          <span style={{ color: '#3D4A5C', fontSize: 14, lineHeight: 1.45 }}>
            Location-aware browsing: GPS sorts deals by distance and stays on your device — never sent anywhere.
          </span>
        </div>
        {locMsg && <p aria-live="polite" style={{ color: '#3D4A5C', fontSize: 14, margin: '10px 0 0' }}>{locMsg}</p>}

        {savedHere > 0 && (
          <Link href={`/plan?town=${town.slug}`}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, background: NAVY, color: 'white', textDecoration: 'none', borderRadius: 16, padding: '14px 18px', marginTop: 16, fontWeight: 800, minHeight: 44, boxSizing: 'border-box' }}>
            <span>{savedHere} deal{savedHere === 1 ? '' : 's'} saved to your plan</span>
            <span style={{ color: '#FFD9A8', whiteSpace: 'nowrap' }}>Plan my day →</span>
          </Link>
        )}

        {/* Category filter */}
        {deals !== null && deals.length > 0 && categories.length > 2 && (
          <div role="group" aria-label="Filter deals by category"
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
            {categories.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} style={chip(category === c)}>
                {c}
              </button>
            ))}
          </div>
        )}

        {deals === null && <p style={{ color: '#3D4A5C', marginTop: 28 }}>Loading {town.name} deals…</p>}

        {deals !== null && loadError && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 24, marginTop: 24 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, margin: '0 0 8px', fontSize: 24 }}>Deals could not load</h2>
            <p style={{ color: '#3D4A5C', lineHeight: 1.6, margin: '0 0 16px' }}>
              Something interrupted the connection. The map still shows every shop and its special.
            </p>
            <Link href={`/map/?town=${town.slug}`} style={{ display: 'inline-flex', alignItems: 'center', background: COPPER, color: 'white', textDecoration: 'none', padding: '12px 22px', borderRadius: 12, fontWeight: 800, minHeight: 44, boxSizing: 'border-box' }}>
              Open the {town.name} map
            </Link>
          </div>
        )}

        {deals !== null && !loadError && deals.length === 0 && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 24, marginTop: 24 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, margin: '0 0 8px', fontSize: 24 }}>
              No deals posted today in {town.name}
            </h2>
            <p style={{ color: '#3D4A5C', lineHeight: 1.6, margin: '0 0 16px' }}>
              Shops add specials anytime, so check back — or browse the map for every
              shop, café, and tasting room in town.
            </p>
            <Link href={`/map/?town=${town.slug}`} style={{ display: 'inline-flex', alignItems: 'center', background: COPPER, color: 'white', textDecoration: 'none', padding: '12px 22px', borderRadius: 12, fontWeight: 800, minHeight: 44, boxSizing: 'border-box' }}>
              Browse the {town.name} map
            </Link>
          </div>
        )}

        {deals !== null && deals.length > 0 && shown.length === 0 && (
          <p style={{ color: '#3D4A5C', marginTop: 28, lineHeight: 1.6 }}>
            No {category} deals posted in {town.name} right now.{' '}
            <button type="button" onClick={() => setCategory('All')}
              style={{ background: 'none', border: 'none', color: COPPER, fontWeight: 800, fontSize: 15, cursor: 'pointer', padding: '10px 4px', minHeight: 44, boxSizing: 'border-box', fontFamily: 'inherit', textDecoration: 'underline' }}>
              See all deals
            </button>
          </p>
        )}

        {shown.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,270px),1fr))', gap: 16, marginTop: 20 }}>
            {shown.map((d) => {
              const isSaved = saved.includes(d.slug);
              const dist = userLoc && d.lat != null && d.lng != null
                ? distanceMeters(userLoc, { lat: d.lat, lng: d.lng }) : null;
              return (
                <article key={d.slug} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <Link href={`/business/${d.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                    aria-label={`${d.name}: ${d.special}. View shop page`}>
                    <img src={d.photoUrl} alt={d.name} loading="lazy"
                      style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }} />
                    <div style={{ padding: '14px 16px 4px' }}>
                      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.6, textTransform: 'uppercase', color: '#3D4A5C' }}>
                        {d.category || 'Local shop'}{dist != null ? ` · ${formatDistance(dist)} away` : ''}
                      </div>
                      <h2 style={{ fontFamily: serif, fontSize: 22, color: NAVY, margin: '4px 0 6px', lineHeight: 1.2 }}>{d.name}</h2>
                      <p style={{ color: COPPER, fontWeight: 800, fontSize: 16, lineHeight: 1.45, margin: 0 }}>{d.special}</p>
                      <p style={{ color: '#3D4A5C', fontSize: 13.5, lineHeight: 1.5, margin: '6px 0 0' }}>
                        {d.coupon_enabled === true ? 'Coupon code on the shop page · ' : ''}posted by the shop — confirm at the counter{d.hours ? ` · ${d.hours}` : ''} <OpenNow hours={d.hours} timezone={town.timezone} />
                      </p>
                    </div>
                  </Link>
                  <div style={{ padding: '12px 16px 16px', marginTop: 'auto' }}>
                    <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved(d.slug)}
                      style={{ width: '100%', background: isSaved ? NAVY : 'white', color: isSaved ? 'white' : NAVY, border: `1.5px solid ${NAVY}`, padding: '11px 16px', borderRadius: 12, fontWeight: 800, fontSize: 15, cursor: 'pointer', minHeight: 44, boxSizing: 'border-box', fontFamily: 'inherit' }}>
                      {isSaved ? 'Added to plan ✓' : 'Add to plan'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <nav aria-label="More in town" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 32 }}>
          {[
            [`/map/?town=${town.slug}`, `${town.name} map`],
            [`/plan?town=${town.slug}`, 'Plan my day'],
            [`/town/${town.slug}`, `About ${town.name}`],
          ].map(([href, label]) => (
            <Link key={href} href={href}
              style={{ display: 'inline-flex', alignItems: 'center', background: 'white', color: NAVY, border: '1.5px solid #B9C7D8', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 800, fontSize: 14.5, minHeight: 44, boxSizing: 'border-box' }}>
              {label}
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
