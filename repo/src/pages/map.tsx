import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS, BUSINESS_COLUMNS_EXT } from '../lib/supabase';
import { parseOpeningHours } from '../lib/seo-data';
import { LogoMark } from '../components/Logo';
import { TOWNS, useTown } from '../lib/towns';
import { LineIcon } from '../components/Icons';
import Seo from '../components/Seo';
import { isPublished, visibleSpecial, sourcedAccessible, licensedPhoto, CATEGORY_PLACEHOLDER, isPaid } from '../lib/trust';


const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface Business {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
  category: string | null;
  special: string | null;
  special_photo_url?: string | null;
  description: string | null;
  hours: string | null;
  phone: string | null;
  website: string | null;
  accessible: boolean | null;
  access_source?: string | null;
  access_checked_at?: string | null;
  family_friendly?: boolean | null;
  vegetarian?: boolean | null;
  gluten_free?: boolean | null;
  alcohol?: boolean | null;
  happy_hour?: boolean | null;
  music?: boolean | null;
  dancing?: boolean | null;
  photoUrl?: string;
  approved?: boolean | null;
  tier?: string | null;
}

// Business fields are user-submitted: never interpolate them into popup HTML raw.
function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
}
function safePhotoUrl(value: string | undefined): string {
  return safeHttpsUrl(value) || CATEGORY_PLACEHOLDER;
}
function safeTel(value: string): string { return value.replace(/[^+0-9]/g, ''); }

function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function formatDistance(m: number): string {
  if (m < 160) return `${Math.round(m * 3.281)} ft`;
  const mi = m / 1609.34;
  return mi < 10 ? `${mi.toFixed(1)} mi` : `${Math.round(mi)} mi`;
}

const AMENITY_ICONS: { key: keyof Business; icon: string; label: string }[] = [
  { key: 'accessible', icon: '♿', label: 'Accessible' },
  { key: 'family_friendly', icon: '', label: 'Family friendly' },
  { key: 'vegetarian', icon: '', label: 'Vegetarian' },
  { key: 'gluten_free', icon: '', label: 'Gluten free' },
  { key: 'alcohol', icon: '', label: 'Alcohol' },
  { key: 'happy_hour', icon: '', label: 'Happy hour' },
  { key: 'music', icon: '', label: 'Live music' },
  { key: 'dancing', icon: '', label: 'Dancing' },
];


// Town time zones for the "Open now" filter. parseOpeningHours (lib/seo-data)
// is the hours parser; without a known town zone we cannot truthfully say
// "open now" for a remote visitor, so the filter hides for unknown towns.
const TOWN_TIMEZONES: Record<string, string> = {
  galena: 'America/Chicago',
  'fredericksburg-tx': 'America/Chicago',
  'cottonwood-az': 'America/Phoenix',
  'tuba-city-az': 'America/Denver',
  'st-andrews-scotland': 'Europe/London',
};
function isOpenNow(hours: string | null, timeZone: string | undefined, now = new Date()): boolean {
  if (!timeZone) return false;
  const specs = parseOpeningHours(hours);
  if (!specs) return false; // unclear hours are never guessed open
  let parts: Record<string, string>;
  try {
    parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(now).map((x) => [x.type, x.value]),
    );
  } catch { return false; }
  const mins = Number(parts.hour) * 60 + Number(parts.minute);
  return specs.some((sp) => {
    if (!sp.dayOfWeek.includes(parts.weekday)) return false;
    const [oh, om] = sp.opens.split(':').map(Number);
    const [ch, cm] = sp.closes.split(':').map(Number);
    const closes = ch === 0 && cm === 0 ? 24 * 60 : ch * 60 + cm; // parser: 00:00 = midnight
    return mins >= oh * 60 + om && mins < closes;
  });
}

// Deterministic spread for pins sharing (near-)identical coordinates:
// group by coords rounded to 5dp (~1 m), sort by slug, ring them out in
// screen pixels via the marker offset so the true lat/lng (popup anchor,
// directions, bounds) is never moved. Same input -> same layout, every load.
function pinOffsets(businesses: Business[]): Record<string, [number, number]> {
  const groups = new Map<string, Business[]>();
  businesses.forEach((b) => {
    if (!b.lat || !b.lng) return;
    const key = `${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;
    groups.set(key, [...(groups.get(key) || []), b]);
  });
  const out: Record<string, [number, number]> = {};
  groups.forEach((group) => {
    if (group.length < 2) { out[group[0].id] = [0, 0]; return; }
    const sorted = [...group].sort((a, b) => a.slug.localeCompare(b.slug) || a.id.localeCompare(b.id));
    const radius = Math.min(64, 36 + Math.max(0, sorted.length - 6) * 6);
    sorted.forEach((b, i) => {
      const angle = (-90 + (i * 360) / sorted.length) * (Math.PI / 180);
      out[b.id] = [Math.round(Math.cos(angle) * radius), Math.round(Math.sin(angle) * radius)];
    });
  });
  return out;
}

export default function Home() {
  const { town, ready: townReady } = useTown();
  const MAIN_STREET = town.center;
  const containerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [ready, setReady] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const markersRef = useRef<Record<string, { marker: any; el: HTMLDivElement; biz: Business; popup: any }>>({});
  const pinDotsRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);
  const historyMarkersRef = useRef<any[]>([]);
  const [showHistory, setShowHistory] = useState(true);
  const [showShops, setShowShops] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showIosInstall, setShowIosInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [dismissedDeals, setDismissedDeals] = useState<string[]>([]);
  const [view, setView] = useState<'map' | 'list'>('map');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [selected, setSelected] = useState<Business | null>(null);
  const [sheetIn, setSheetIn] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const isPhoneRef = useRef(false);
  const openPopupRef = useRef<any>(null);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => { setIsPhone(mq.matches); isPhoneRef.current = mq.matches; if (!mq.matches) setSelected(null); };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  useEffect(() => {
    if (!selected) { setSheetIn(false); return; }
    const raf = requestAnimationFrame(() => setSheetIn(true));
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); };
  }, [selected]);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem('msm-deal-nearby-dismissed') || '[]');
      if (Array.isArray(v)) setDismissedDeals(v.filter((s) => typeof s === 'string'));
    } catch { /* private mode */ }
  }, []);
  function dismissDeal(slug: string) {
    const next = [...dismissedDeals, slug];
    setDismissedDeals(next);
    try { sessionStorage.setItem('msm-deal-nearby-dismissed', JSON.stringify(next)); } catch { /* private mode */ }
  }

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    setInstalled(!!standalone);
    const onPrompt = (e: any) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
  async function installApp() {
    if (installPrompt) { installPrompt.prompt(); const r = await installPrompt.userChoice; if (r?.outcome === 'accepted') setInstalled(true); setInstallPrompt(null); }
    else setShowIosInstall(!showIosInstall);
  }

  const setDomStatus = (msg: string) => {
    if (statusRef.current) statusRef.current.innerText = msg;
    console.log('[Muse]', msg);
  };

  useEffect(() => {
    async function loadBusinesses() {
      // EXT carries access_source (sourced-accessible filter) and
      // special_photo_url; fall back to the base list pre-migration.
      let { data, error } = await supabase.from('businesses').select(BUSINESS_COLUMNS_EXT);
      if (error) ({ data, error } = await supabase.from('businesses').select(BUSINESS_COLUMNS));
      if (error || !data) {
        setBusinesses([]);
        setDomStatus('No businesses loaded');
        return;
      }
      const visible = data.filter((b: any) => isPublished(b) && (b.town || 'galena') === town.slug);
      const withPhotos = await Promise.all(
        visible.map(async (b: any) => {
          const { data: photos } = await supabase
            .from('business_photos')
            .select('url,photo_source,photo_credit,photo_license')
            .eq('business_id', b.id)
            .eq('is_primary', true)
            .limit(1);
          return {
            ...b,
            photoUrl: licensedPhoto(photos?.[0]) || CATEGORY_PLACEHOLDER, special: visibleSpecial(b),
          };
        })
      );
      setBusinesses(withPhotos);
    }
    loadBusinesses();
  }, [town.slug]);

  useEffect(() => {
    if (!townReady || !containerRef.current || mapRef.current) return;

    if (!MAPBOX_TOKEN) {
      setDomStatus('Add Mapbox token');
      return;
    }

    setDomStatus('Loading map…');

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://api.mapbox.com/mapbox-gl-js/v3.12.0/mapbox-gl.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v3.12.0/mapbox-gl.js';
    script.async = true;
    script.onload = () => {
      try {
        const mapboxgl = (window as any).mapboxgl;
        if (!mapboxgl) {
          setDomStatus('Mapbox missing');
          return;
        }

        mapboxgl.accessToken = MAPBOX_TOKEN;

        const map = new mapboxgl.Map({
          container: containerRef.current,
          style: 'mapbox://styles/mapbox/standard',
          center: [MAIN_STREET.lng, MAIN_STREET.lat],
          zoom: town.zoom,
          pitch: 60,
          bearing: 5,
          antialias: true,
        });

        map.on('load', () => {
          try {
            const cfg: [string, any][] = [
              ['lightPreset', 'day'],
              ['theme', 'custom'],
              ['showTransitLabels', false],
              ['showPointOfInterestLabels', false],
              ['show3dObjects', true],
              ['show3dBuildings', true],
              ['show3dFacades', true],
              ['show3dLandmarks', true],
              ['show3dTrees', true],
              ['showPlaceLabels', true],
              ['showRoadLabels', true],
              ['showPedestrianRoads', true],
              // Main & Muse palette (docs/DESIGN.md)
              ['colorBuildings', '#E9DFCE'],
              ['colorLand', '#EEF2F0'],
              ['colorWater', '#9DB8D2'],
              ['colorGreenspaces', '#A9C6A2'],
              ['colorCommercialAreas', '#F3E7D3'],
              ['colorRoads', '#FFFFFF'],
              ['colorMotorways', '#D9C29A'],
              ['colorTrunks', '#E4D5B8'],
              ['colorPlaceLabels', '#1B2A4A'],
              ['colorRoadLabels', '#5B6B7F'],
            ];
            cfg.forEach(([k, v]) => { try { map.setConfigProperty('basemap', k, v); } catch (e) {} });
          } catch (e) {
            console.log('Some config properties not available', e);
          }

          mapRef.current = map;
          map.on('click', () => setSelected(null)); // tap map = dismiss sheet
          setReady(true);
          setDomStatus('Map ready');
        });

        map.on('error', (e: any) => {
          console.error(e);
          setDomStatus('Map error');
        });
      } catch (e: any) {
        setDomStatus('Init error: ' + (e?.message || String(e)));
      }
    };

    script.onerror = () => setDomStatus('Map script failed');
    document.head.appendChild(script);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [townReady]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready || !mapRef.current || businesses.length === 0) return;
    const map = mapRef.current;
    const mapboxgl = (window as any).mapboxgl;
    Object.values(markersRef.current).forEach(({ marker }) => marker.remove());
    pinDotsRef.current.forEach((m) => m.remove());
    pinDotsRef.current = [];
    markersRef.current = {};
    const offsets = pinOffsets(businesses);

    businesses.forEach((biz) => {
      if (!biz.lat || !biz.lng) return;

      // Photo pin. The wrapper stays overflow:visible so the premium star
      // badge and brass ring are never clipped (previously the badge sat at
      // -8px inside an overflow:hidden circle, and the premium ring shadow
      // was overwritten by the plain shadow on the next line). Only the
      // inner photo disc clips. Both sizes clear the 44px tap target.
      const isPremium = isPaid(biz.tier);
      const el = document.createElement('div');
      const size = isPremium ? 64 : 48;
      el.style.cssText = `width:${size}px;height:${size}px;position:relative;cursor:pointer;overflow:visible`;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', isPremium ? `${biz.name} (premium)` : biz.name);
      const photo = document.createElement('div');
      const disc = isPremium ? 56 : 44;
      photo.style.cssText = [
        `width:${disc}px`, `height:${disc}px`, 'border-radius:50%', 'overflow:hidden',
        'position:absolute', 'left:50%', 'top:50%', 'transform:translate(-50%,-50%)',
        `border:${isPremium ? '4px solid #C9973F' : '3px solid white'}`,
        'box-sizing:border-box', 'background-size:cover', 'background-position:center',
        isPremium
          ? 'box-shadow:0 0 0 3px #101A2E,0 0 0 6px rgba(201,151,63,0.55),0 4px 12px rgba(0,0,0,0.4)'
          : 'box-shadow:0 4px 12px rgba(0,0,0,0.35)',
      ].join(';');
      photo.style.backgroundImage = `url("${safePhotoUrl(biz.photoUrl)}")`;
      el.appendChild(photo);
      if (isPremium) {
        const badge = document.createElement('div');
        badge.textContent = '\u2605';
        badge.setAttribute('aria-hidden', 'true');
        badge.title = 'Premium';
        // Inside the wrapper (top/right 0), navy star on brass for legibility.
        badge.style.cssText = 'position:absolute;top:0;right:0;width:26px;height:26px;border-radius:50%;background:#C9973F;color:#101A2E;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);z-index:2;box-sizing:border-box';
        el.appendChild(badge);
      }

      const icons = AMENITY_ICONS.filter(a => biz[a.key] === true);
      const iconHtml = icons.length
        ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">${icons.map(a => `<span style="border:1px solid #B9C7D8;border-radius:8px;padding:4px 9px;font-size:12px;font-weight:700;color:#1B2A4A;background:#F2F5F8">${a.icon ? a.icon + ' ' : ''}${a.label}</span>`).join('')}</div>`
        : '';

      const website = safeHttpsUrl(biz.website);
      const contactLines = [
        biz.hours ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Hours:</strong> ${escapeHtml(biz.hours)}</div>` : '',
        biz.phone ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Phone:</strong> <a href="tel:${escapeHtml(safeTel(biz.phone))}" style="color:#1B2A4A">${escapeHtml(biz.phone)}</a></div>` : '',
        website ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Web:</strong> <a href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer" style="color:#1B2A4A">${escapeHtml(website.replace(/^https:\/\//, ''))}</a></div>` : '',
      ].filter(Boolean).join('');

      // Photo-first card
      const popupHtml = `
        <div style="font-family:system-ui,-apple-system,sans-serif;width:320px;margin:-10px">
          <img src="${escapeHtml(safePhotoUrl(biz.photoUrl))}" style="width:100%;height:180px;object-fit:cover;border-radius:12px 12px 0 0" alt="${escapeHtml(biz.name)}" />
          <div style="padding:12px 14px 14px">
            <strong style="font-size:17px;display:block">${escapeHtml(biz.name)}</strong>
            <div style="font-size:13px;color:#666;margin-top:2px">${escapeHtml(biz.category || '')}</div>
            ${biz.special ? `<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${safeHttpsUrl(biz.special_photo_url) ? `<img src="${escapeHtml(safeHttpsUrl(biz.special_photo_url))}" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px;flex:0 0 auto" />` : ''}<div style="font-size:13.5px;color:#9A4E20;font-weight:700;line-height:1.4"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9A4E20" stroke-width="1.8" style="vertical-align:-2px"><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4Z"/><path d="M13 6v12" stroke-dasharray="2 2"/></svg> ${escapeHtml(biz.special)}</div></div>` : ''}
            ${iconHtml}
            ${contactLines}
            <button type="button" data-route data-lat="${biz.lat}" data-lng="${biz.lng}" data-label="${escapeHtml(biz.name)}"
              style="display:block;width:100%;margin-top:12px;background:#1B2A4A;color:white;border:none;padding:12px 14px;border-radius:10px;font-size:14px;font-weight:800;cursor:pointer;min-height:44px">Walking directions</button>
            <div style="display:flex;gap:8px;margin-top:8px">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${biz.lat},${biz.lng}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;background:white;color:#1B2A4A;border:1.5px solid #1B2A4A;text-decoration:none;padding:12px 6px;border-radius:10px;font-size:13px;font-weight:800;min-height:44px;box-sizing:border-box">Google Maps</a>
              <a href="https://maps.apple.com/?daddr=${biz.lat},${biz.lng}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;background:white;color:#1B2A4A;border:1.5px solid #1B2A4A;text-decoration:none;padding:12px 6px;border-radius:10px;font-size:13px;font-weight:800;min-height:44px;box-sizing:border-box">Apple Maps</a>
            </div>
            <div style="margin-top:10px;text-align:center">
              <a href="/business/${encodeURIComponent(biz.slug)}" style="display:block;background:#9A4E20;color:white;text-decoration:none;padding:12px 14px;border-radius:10px;font-size:14px;font-weight:800;min-height:44px;box-sizing:border-box;box-shadow:0 4px 12px rgba(154,78,32,0.4)">${isPremium ? '★ View details' : 'View details'}</a>
              ${isPremium ? '' : `<a href="/example" style="display:block;margin-top:8px;color:#5B6B7F;text-decoration:underline;font-size:12px">Own this shop? See premium pages</a>`}
            </div>
          </div>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 36, maxWidth: '340px', closeButton: true }).setHTML(popupHtml);

      const offset = offsets[biz.id] || [0, 0];
      const marker = new mapboxgl.Marker({ element: el, anchor: 'center', offset })
        .setLngLat([biz.lng, biz.lat])
        .addTo(map);
      if (offset[0] !== 0 || offset[1] !== 0) {
        // Small navy dot marks the shop's true spot; the pin is spread out
        // only so overlapping shops stay individually tappable.
        const dot = document.createElement('div');
        dot.style.cssText = 'width:9px;height:9px;border-radius:50%;background:#1B2A4A;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);pointer-events:none;box-sizing:border-box';
        dot.setAttribute('aria-hidden', 'true');
        pinDotsRef.current.push(new mapboxgl.Marker({ element: dot, anchor: 'center' }).setLngLat([biz.lng, biz.lat]).addTo(map));
      }
      const open = () => {
        if (isPhoneRef.current) { popup.remove(); setSelected(biz); return; }
        if (openPopupRef.current && openPopupRef.current !== popup) openPopupRef.current.remove();
        if (popup.isOpen()) { popup.remove(); openPopupRef.current = null; }
        else { popup.setLngLat([biz.lng, biz.lat]).addTo(map); openPopupRef.current = popup; }
      };
      el.addEventListener('click', (e) => { e.stopPropagation(); open(); });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
      markersRef.current[biz.id] = { marker, el, biz, popup };
    });

    const bounds = new mapboxgl.LngLatBounds();
    businesses.forEach((b) => { if (b.lat && b.lng) bounds.extend([b.lng, b.lat]); });
    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: { top: 90, bottom: 90, left: 50, right: 50 }, maxZoom: 17, pitch: 55, duration: 0 });
    }
    setDomStatus(`Main Street · ${businesses.length} businesses`);
  }, [ready, businesses]);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const map = mapRef.current;
    const mapboxgl = (window as any).mapboxgl;
    historyMarkersRef.current.forEach((m) => m.remove());
    historyMarkersRef.current = [];
    if (!showHistory) return;
    town.history.forEach((h) => {
      const el = document.createElement('div');
      el.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A4A1E" stroke-width="1.8" stroke-linecap="round"><path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3 3 8h18L12 3Z"/></svg>';
      el.style.cssText = 'width:44px;height:44px;box-sizing:border-box;border-radius:9px;background:#F7F0DC;border:2.5px solid #C0682F;display:flex;align-items:center;justify-content:center;font-size:17px;cursor:pointer;box-shadow:0 3px 9px rgba(0,0,0,0.35)';
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `Historic site: ${h.name}`);
      const popup = new mapboxgl.Popup({ offset: 26, maxWidth: '320px' }).setHTML(`
        <div style="font-family:Georgia,'Times New Roman',serif;width:284px;margin:-10px;background:linear-gradient(180deg,#F7F0DC,#EFE3C4);border:3px double #8A6D3B;border-radius:6px;box-shadow:inset 0 0 24px rgba(138,109,59,0.25)">
          ${h.photo ? `<img src="${h.photo}" style="width:100%;height:140px;object-fit:cover;display:block;filter:sepia(0.55) contrast(1.05) brightness(0.97);border-bottom:2px solid #8A6D3B" alt="${h.name}" />` : ''}
          <div style="padding:12px 16px 14px;text-align:center">
            <div style="font-size:10.5px;font-weight:700;color:#8A6D3B;letter-spacing:3px">✦ HISTORIC MARKER ✦</div>
            <strong style="font-size:19px;display:block;margin-top:4px;color:#2E2417;line-height:1.2">${h.name}</strong>
            <div style="font-size:12px;color:#6B5836;font-style:italic;margin-top:3px">Erected ${h.year} · ${h.address}</div>
            <div style="border-top:1px solid #B49B62;border-bottom:1px solid #B49B62;height:3px;margin:10px 24px"></div>
            <p style="font-size:13.5px;line-height:1.55;color:#3D3222;margin:0;text-align:justify">${h.blurb}</p>
            <button type="button" data-route data-lat="${h.lat}" data-lng="${h.lng}" data-label="${h.name}"
               style="display:block;width:100%;margin-top:12px;background:#4A3A22;color:#F7F0DC;border:1px solid #8A6D3B;padding:10px 14px;border-radius:4px;font-size:13px;font-weight:700;letter-spacing:1.5px;cursor:pointer">WALKING DIRECTIONS</button>
          </div>
        </div>`);
      const marker = new mapboxgl.Marker({ element: el }).setLngLat([h.lng, h.lat]).setPopup(popup).addTo(map);
      historyMarkersRef.current.push(marker);
    });
  }, [ready, showHistory, town]);

  const townTimeZone = TOWN_TIMEZONES[town.slug];
  const categories = Array.from(new Set(businesses.map((b) => b.category).filter(Boolean) as string[])).sort();
  const filtersActive = !!query.trim() || category !== 'All' || dealsOnly || openNowOnly || accessibleOnly;
  // One filtered set drives both the list and which pins stay on the map.
  const shown = businesses.filter((b) => {
    if (accessibleOnly && !sourcedAccessible(b)) return false;
    if (category !== 'All' && b.category !== category) return false;
    if (dealsOnly && !(b.special && b.special.trim())) return false;
    if (openNowOnly && !isOpenNow(b.hours, townTimeZone)) return false;
    const q = query.trim().toLowerCase();
    if (q && ![b.name, b.category, b.description, b.special].some((v) => (v || '').toLowerCase().includes(q))) return false;
    return true;
  });
  const listShown = [...shown].sort((a, b) =>
    userLoc && a.lat && b.lat
      ? distanceMeters(userLoc, a) - distanceMeters(userLoc, b)
      : a.name.localeCompare(b.name));
  function clearFilters() {
    setQuery(''); setCategory('All'); setDealsOnly(false); setOpenNowOnly(false); setAccessibleOnly(false);
  }
  const nearest = userLoc
    ? [...shown].map((b) => ({ biz: b, dist: distanceMeters(userLoc, b) })).sort((x, y) => x.dist - y.dist).slice(0, 5)
    : [];
  // One gentle card, once per shop per session — never popup spam.
  const nearbyDeal = userLoc
    ? businesses
        .filter((b) => b.special && b.special.trim() !== '' && b.lat && b.lng && !dismissedDeals.includes(b.slug))
        .map((b) => ({ biz: b, dist: distanceMeters(userLoc, b) }))
        .filter((x) => x.dist <= 300)
        .sort((x, y) => x.dist - y.dist)[0] || null
    : null;

  const shownIds = shown.map((b) => b.id).join(',');
  useEffect(() => {
    const ids = new Set(shownIds ? shownIds.split(',') : []);
    Object.values(markersRef.current).forEach(({ el, biz }) => {
      el.style.display = showShops && ids.has(biz.id) ? '' : 'none';
    });
    if (businesses.length) {
      setDomStatus(filtersActive
        ? `${shown.length} of ${businesses.length} businesses`
        : `Main Street · ${businesses.length} businesses`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownIds, businesses, ready, showShops]);

  // In-app walking directions (Mapbox Directions) — visitors never leave for Google.
  async function drawRoute(destLat: number, destLng: number, label: string) {
    const map = mapRef.current; const mapboxgl = (window as any).mapboxgl;
    if (!map || !mapboxgl) return;
    const start = userLoc || town.center;
    try {
      const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${start.lng},${start.lat};${destLng},${destLat}?geometries=geojson&overview=full&access_token=${mapboxgl.accessToken}`;
      const res = await fetch(url); const data = await res.json();
      const route = data.routes && data.routes[0];
      if (!route) { setDomStatus('No walking route found'); return; }
      const geo = { type: 'Feature', properties: {}, geometry: route.geometry };
      if (map.getSource('msm-route')) map.getSource('msm-route').setData(geo);
      else {
        map.addSource('msm-route', { type: 'geojson', data: geo });
        map.addLayer({ id: 'msm-route-line', type: 'line', source: 'msm-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#C0682F', 'line-width': 6, 'line-opacity': 0.9 } });
      }
      const coords = route.geometry.coordinates;
      const bounds = coords.reduce((b: any, c: any) => b.extend(c), new mapboxgl.LngLatBounds(coords[0], coords[0]));
      map.fitBounds(bounds, { padding: 70, pitch: 45, duration: 900 });
      const mins = Math.max(1, Math.round(route.duration / 60));
      setDomStatus(`${mins} min walk to ${label}${userLoc ? '' : ' (from town center — tap Near me for your route)'}`);
    } catch { setDomStatus('Directions unavailable right now'); }
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest('[data-route]') as HTMLElement | null;
      if (!t) return;
      e.preventDefault();
      drawRoute(parseFloat(t.dataset.lat || '0'), parseFloat(t.dataset.lng || '0'), t.dataset.label || 'there');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLoc, town]);

  function locateMe() {
    if (!('geolocation' in navigator)) { setDomStatus('Location not available on this device'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLoc(loc);
        const map = mapRef.current;
        const mapboxgl = (window as any).mapboxgl;
        if (map && mapboxgl) {
          if (userMarkerRef.current) userMarkerRef.current.remove();
          const dot = document.createElement('div');
          dot.style.cssText = 'width:18px;height:18px;border-radius:50%;background:#2563eb;border:3px solid white;box-shadow:0 0 0 6px rgba(37,99,235,0.25)';
          dot.setAttribute('aria-label', 'Your location');
          userMarkerRef.current = new mapboxgl.Marker({ element: dot }).setLngLat([loc.lng, loc.lat]).addTo(map);
          const distToMain = distanceMeters(loc, MAIN_STREET);
          if (distToMain < 8000) {
            map.flyTo({ center: [loc.lng, loc.lat], zoom: 17, pitch: 55 });
            setDomStatus('You are here · nearest below');
          } else {
            setDomStatus(`You're ${formatDistance(distToMain)} from ${town.name} Main Street`);
          }
        }
      },
      () => { setLocating(false); setDomStatus('Location permission denied — tap Near me to retry'); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const bizParamHandled = useRef(false);
  useEffect(() => {
    if (!ready || !businesses.length || bizParamHandled.current) return;
    const slug = new URLSearchParams(window.location.search).get('biz');
    if (!slug) { bizParamHandled.current = true; return; }
    const biz = businesses.find((b) => b.slug === slug);
    if (biz && markersRef.current[biz.id]) { bizParamHandled.current = true; focusBusiness(biz); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, businesses]);

  function focusBusiness(biz: Business) {
    const entry = markersRef.current[biz.id];
    const map = mapRef.current;
    setView('map');
    if (isPhoneRef.current) setSelected(biz);
    if (!entry || !map) return;
    map.flyTo({ center: [biz.lng, biz.lat], zoom: 17.5, pitch: 55 });
    if (!isPhoneRef.current) {
      if (openPopupRef.current && openPopupRef.current !== entry.popup) openPopupRef.current.remove();
      entry.popup.setLngLat([biz.lng, biz.lat]).addTo(map);
      openPopupRef.current = entry.popup;
    }
  }

  // Square filter tiles (docs/DESIGN.md: navy/brass, no pill clouds), 44px+.
  const chip = (active: boolean): React.CSSProperties => ({
    background: active ? '#1B2A4A' : '#FFFFFF',
    color: active ? 'white' : '#1B2A4A',
    border: `1.5px solid ${active ? '#C9973F' : '#1B2A4A'}`, padding: '8px 12px', borderRadius: 10,
    fontSize: 13.5, fontWeight: 800, cursor: 'pointer', minHeight: 44, boxSizing: 'border-box',
    fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6,
  });

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <Seo title="Small-town map — shops, deals & history | Main & Muse"
        description="Explore small historic towns on the Main & Muse map: shops, today's deals, local history and step-free access notes with sources. Free for visitors, no app download, no account."
        path="/map/" />
      {/* Crawlable homepage fallback: this route is a full-screen map PWA
          shell, so the served HTML carries the value proposition and town/key
          links for search engines, AI answer engines, screen readers, and
          no-JS visitors. Visually hidden (sr-only clip, not display:none);
          no visual change for map users. */}
      <section aria-label="About Main & Muse" style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>
        <h1>Small-town map — Main &amp; Muse</h1>
        <p>
          Main &amp; Muse turns a historic downtown into your pocket guide — shops, coupon
          specials, local history, and a day planned around your time, budget, and
          accessibility needs. Free for visitors, no app download and no account needed.
        </p>
        <nav aria-label="Towns">
          <ul>
            {TOWNS.filter((t) => !t.comingSoon).map((t) => (
              <li key={t.slug}><Link href={`/town/${t.slug}/`}>{t.name}, {t.state} visitor guide</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore Main & Muse">
          <ul>
            <li><Link href="/">Welcome to Main &amp; Muse</Link></li>
            <li><Link href="/deals/">Today&rsquo;s deals</Link></li>
            <li><Link href="/plan/">Plan my day</Link></li>
            <li><Link href="/services/">Local services</Link></li>
            <li><Link href="/churches/">Churches</Link></li>
            <li><Link href="/pricing/">Pricing for shops &amp; services</Link></li>
            <li><Link href="/chambers/">For chambers &amp; tourism bureaus</Link></li>
            <li><Link href="/about/">About Main &amp; Muse</Link></li>
            <li><Link href="/contact/">Contact us</Link></li>
          </ul>
        </nav>
      </section>
      <noscript>
        <div style={{ position: 'absolute', inset: 0, background: '#F2F5F8', color: '#1B2A4A', padding: 24, zIndex: 50 }}>
          <p><strong>Main &amp; Muse</strong> — hidden gems on main streets around the world. The interactive map needs JavaScript, but you can still browse our town guides:</p>
          <ul>
            {TOWNS.filter((t) => !t.comingSoon).map((t) => (
              <li key={t.slug}><a href={`/town/${t.slug}/`}>{t.name}, {t.state}</a></li>
            ))}
            <li><a href="/">Welcome to Main &amp; Muse</a></li>
          </ul>
        </div>
      </noscript>
      <style jsx global>{`
        .mapboxgl-popup-close-button { width: 44px; height: 44px; font-size: 22px; line-height: 1; color: #1B2A4A; z-index: 2; }
        .mapboxgl-popup-content { border-radius: 12px; padding: 10px; }
      `}</style>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.97), rgba(27,42,74,0.94))', padding: '10px 16px 12px', zIndex: 10, borderBottom: '2px solid #C9973F', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 18px rgba(16,26,46,0.4)' }}>
        <Link href="/" aria-label="Change town / About Main & Muse" style={{ flexShrink: 0, display: 'block', borderRadius: '50%', overflow: 'hidden', border: '2px solid #C9973F', lineHeight: 0 }}>
          <LogoMark size={44} />
        </Link>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 23, fontWeight: 700, color: '#E4EBF2', letterSpacing: 0.4, lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {town.name}<span style={{ color: '#E8A87C' }}>, {town.state}</span>
            {town.showcase && <span style={{ background: '#C9973F', color: '#2E3440', fontSize: 10.5, fontWeight: 900, letterSpacing: 0.6, padding: '3px 8px', borderRadius: 6, marginLeft: 9, verticalAlign: 'middle', whiteSpace: 'nowrap' }}>SHOWCASE TOWN</span>}
          </div>
          <div ref={statusRef} style={{ fontSize: 11.5, color: '#B9C7D8', fontWeight: 600, marginTop: 1 }}>Starting…</div>
        </div>
        <Link href="/" style={{ fontSize: 12, color: '#FFD9A8', fontWeight: 800, textDecoration: 'none', flexShrink: 0, minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 2px' }}>Change town ›</Link>
      </div>
      {/* Labeled square toggles — History lives here only */}
      {view === 'map' && (
      <div role="group" aria-label="Map layers" style={{ position: 'absolute', left: 8, right: 8, bottom: 92, zIndex: 10, display: 'flex', gap: 6, maxWidth: '96vw', flexWrap: 'wrap', justifyContent: 'center' }}>
        {([
          ['shop', 'Shops', showShops, () => setShowShops(!showShops)],
          ['landmark', 'History', showHistory, () => setShowHistory(!showHistory)],
          ['accessible', 'Accessible', accessibleOnly, () => setAccessibleOnly(!accessibleOnly)],
        ] as [string, string, boolean, () => void][]).map(([icon, label, active, fn]) => (
          <button key={label} type="button" aria-pressed={active} onClick={fn}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: active ? '#9A4E20' : 'rgba(16,26,46,0.92)', color: 'white', border: '1px solid rgba(201,151,63,0.55)', padding: '8px 13px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(16,26,46,0.35)' }}>
            <LineIcon name={icon} size={17} />{label}
          </button>
        ))}
        <button type="button" onClick={locateMe} aria-pressed={!!userLoc}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: userLoc ? '#9A4E20' : 'rgba(16,26,46,0.92)', color: 'white', border: '1px solid rgba(201,151,63,0.55)', padding: '8px 13px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(16,26,46,0.35)' }}>
          <LineIcon name="pin" size={17} />{locating ? 'Locating…' : 'Near me'}
        </button>
        <button type="button" onClick={() => { setView('list'); setSelected(null); }} aria-label="List view of shops"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#C9973F', color: '#101A2E', border: '1px solid #C9973F', padding: '8px 13px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(16,26,46,0.35)' }}>
          <LineIcon name="receipt" size={17} />List
        </button>
        {!installed && (installPrompt || isIos) && (
          <button type="button" onClick={installApp} aria-label="Install Main & Muse"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(16,26,46,0.92)', color: '#FFD9A8', border: '1px solid rgba(201,151,63,0.55)', padding: '8px 13px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(16,26,46,0.35)' }}>
            <LineIcon name="install" size={17} />Install
          </button>
        )}
      </div>
      )}
      {nearbyDeal && view === 'map' && (
        <div role="status" style={{ position: 'absolute', top: 86, left: 12, right: 12, maxWidth: 440, margin: '0 auto', zIndex: 10, background: 'rgba(250,247,240,0.98)', border: '1.5px solid #C9973F', borderRadius: 16, boxShadow: '0 6px 22px rgba(16,26,46,0.35)', padding: '12px 8px 12px 16px', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
          <Link href={`/business/${nearbyDeal.biz.slug}`} style={{ flex: 1, minWidth: 0, textDecoration: 'none', color: '#1B2A4A', padding: '4px 0' }}>
            <span style={{ display: 'block', fontWeight: 800, fontSize: 15, lineHeight: 1.4 }}>
              Deal nearby: {nearbyDeal.biz.name} — <span style={{ color: '#9A4E20' }}>{nearbyDeal.biz.special}</span>
            </span>
            <span style={{ display: 'block', fontSize: 12.5, color: '#3D4A5C', marginTop: 3, lineHeight: 1.45 }}>
              {formatDistance(nearbyDeal.dist)} · posted by the shop, confirm at the counter. Location-aware browsing — your GPS stays on this device.
            </span>
          </Link>
          <button type="button" aria-label={`Dismiss deal from ${nearbyDeal.biz.name}`} onClick={() => dismissDeal(nearbyDeal.biz.slug)}
            style={{ flexShrink: 0, width: 44, height: 44, background: 'none', border: 'none', color: '#3D4A5C', fontSize: 20, cursor: 'pointer', fontFamily: 'inherit' }}>
            ×
          </button>
        </div>
      )}
      {view === 'map' && !selected && userLoc && nearest.length > 0 && (
        <div style={{ position: 'absolute', left: 12, bottom: 204, zIndex: 10, background: 'rgba(250,247,240,0.97)', borderRadius: 12, boxShadow: '0 4px 14px rgba(0,0,0,0.25)', padding: '10px 12px', maxWidth: 'min(320px, 72vw)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Nearest to you{accessibleOnly ? ' · ♿' : ''}</div>
          {nearest.map(({ biz, dist }) => (
            <button key={biz.id} type="button" onClick={() => focusBusiness(biz)}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 12, width: '100%', background: 'none', border: 'none', borderTop: '1px solid #eee', padding: '7px 0', fontSize: 13, cursor: 'pointer', textAlign: 'left', minHeight: 44, fontFamily: 'inherit' }}>
              <span>{sourcedAccessible(biz) ? '♿ ' : ''}{biz.name}</span>
              <span style={{ color: '#666', whiteSpace: 'nowrap' }}>{formatDistance(dist)}</span>
            </button>
          ))}
        </div>
      )}
      {showIosInstall && !installed && (
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 204, zIndex: 11, background: 'white', borderRadius: 14, boxShadow: '0 6px 20px rgba(0,0,0,0.3)', padding: 16, fontSize: 15, lineHeight: 1.55 }}>
          <strong>Add Main & Muse to your home screen</strong>
          <p style={{ margin: '6px 0' }}>Tap the <strong>Share</strong> button in Safari, then <strong>“Add to Home Screen.”</strong> It opens full-screen like an app, and listings you’ve already loaded stay handy on spotty signal.</p>
          <button type="button" onClick={() => setShowIosInstall(false)}
            style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '9px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>Got it</button>
        </div>
      )}
      {view === 'list' && (
        <section aria-label="Shop list" style={{ position: 'absolute', top: 78, left: 12, right: 12, bottom: 86, zIndex: 20, maxWidth: 640, margin: '0 auto', background: '#F2F5F8', border: '1.5px solid #1B2A4A', borderTop: '4px solid #C9973F', borderRadius: 12, boxShadow: '0 10px 30px rgba(16,26,46,0.45)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 12px 10px', background: '#FFFFFF', borderBottom: '1px solid #D5DEE8' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
              <label style={{ flex: 1, minWidth: 0 }}>
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>Search shops</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search shops, food, gifts…"
                  style={{ width: '100%', minHeight: 44, boxSizing: 'border-box', border: '1.5px solid #1B2A4A', borderRadius: 10, padding: '10px 12px', fontSize: 15, fontFamily: 'inherit', color: '#2E3440', background: '#FFFFFF' }} />
              </label>
              <button type="button" onClick={() => setView('map')}
                style={{ ...chip(false), background: '#C9973F', borderColor: '#C9973F', color: '#101A2E', flexShrink: 0 }}>
                <LineIcon name="map" size={17} />Map
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'stretch' }}>
              <label style={{ display: 'inline-flex' }}>
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"
                  style={{ minHeight: 44, boxSizing: 'border-box', border: '1.5px solid #1B2A4A', borderRadius: 10, padding: '8px 10px', fontSize: 13.5, fontWeight: 800, fontFamily: 'inherit', color: '#1B2A4A', background: category === 'All' ? '#FFFFFF' : '#E4EBF2', maxWidth: '52vw' }}>
                  <option value="All">All categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              {townTimeZone && (
                <button type="button" aria-pressed={openNowOnly} onClick={() => setOpenNowOnly(!openNowOnly)} style={chip(openNowOnly)}>Open now</button>
              )}
              <button type="button" aria-pressed={accessibleOnly} onClick={() => setAccessibleOnly(!accessibleOnly)} style={chip(accessibleOnly)} aria-label="Accessible, with a recorded source">
                <LineIcon name="accessible" size={17} />Accessible
              </button>
              <button type="button" aria-pressed={dealsOnly} onClick={() => setDealsOnly(!dealsOnly)} style={chip(dealsOnly)}>
                <LineIcon name="ticket" size={17} />Deals
              </button>
              {filtersActive && (
                <button type="button" onClick={clearFilters} style={{ ...chip(false), borderColor: '#9A4E20', color: '#9A4E20' }}>Clear</button>
              )}
            </div>
            <div role="status" style={{ fontSize: 12.5, color: '#3D4A5C', fontWeight: 700, marginTop: 8 }}>
              {listShown.length} of {businesses.length} shops{userLoc ? ' · nearest first' : ''}
              {openNowOnly ? ' · open now by listed hours, town time — shops without clear hours are hidden' : ''}
              {accessibleOnly ? ' · accessible only where a source is recorded' : ''}
            </div>
          </div>
          <div style={{ overflowY: 'auto', padding: 12, display: 'grid', gap: 10, alignContent: 'start' }}>
            {listShown.length === 0 && (
              <div style={{ background: '#FFFFFF', border: '1.5px solid #D5DEE8', borderRadius: 10, padding: 18, textAlign: 'center', color: '#2E3440' }}>
                <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.5 }}>No shops match those filters yet.</p>
                <button type="button" onClick={clearFilters} style={{ ...chip(true), justifyContent: 'center' }}>Show every shop</button>
              </div>
            )}
            {listShown.map((biz) => {
              const premium = isPaid(biz.tier);
              return (
                <article key={biz.id} style={{ background: '#FFFFFF', border: `1.5px solid ${premium ? '#C9973F' : '#D5DEE8'}`, borderTop: `4px solid ${premium ? '#C9973F' : '#1B2A4A'}`, borderRadius: 10, padding: 12, display: 'flex', gap: 12, boxSizing: 'border-box' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={safePhotoUrl(biz.photoUrl)} alt="" width={72} height={72}
                    style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 10, flexShrink: 0, border: '1px solid #D5DEE8', boxSizing: 'border-box' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <button type="button" onClick={() => focusBusiness(biz)} aria-label={`Show ${biz.name} on the map`}
                      style={{ background: 'none', border: 'none', padding: 0, margin: 0, textAlign: 'left', cursor: 'pointer', fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700, color: '#1B2A4A', lineHeight: 1.25, minHeight: 44, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {premium && <span aria-label="Premium" title="Premium" style={{ color: '#9A6B14', fontFamily: 'system-ui, sans-serif', fontSize: 15 }}>★</span>}
                      <span>{biz.name}</span>
                      {sourcedAccessible(biz) && <span title="Accessible — source recorded" aria-label="Accessible, source recorded" style={{ fontSize: 14 }}>♿</span>}
                    </button>
                    <div style={{ fontSize: 12.5, color: '#3D4A5C', fontWeight: 700 }}>
                      {[biz.category, userLoc && biz.lat ? formatDistance(distanceMeters(userLoc, biz)) : null, biz.hours].filter(Boolean).join(' · ')}
                    </div>
                    {biz.special && biz.special.trim() && (
                      <div style={{ fontSize: 13.5, color: '#9A4E20', fontWeight: 800, marginTop: 4, lineHeight: 1.4 }}>{biz.special}</div>
                    )}
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                      <Link href={`/business/${biz.slug}`}
                        style={{ flex: '1 1 130px', textAlign: 'center', background: '#9A4E20', color: 'white', textDecoration: 'none', padding: '12px 10px', borderRadius: 10, fontSize: 14, fontWeight: 800, minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        View details
                      </Link>
                      <button type="button" onClick={() => { setView('map'); drawRoute(biz.lat, biz.lng, biz.name); }}
                        style={{ flex: '1 1 130px', background: '#1B2A4A', color: 'white', border: '1.5px solid #1B2A4A', padding: '12px 10px', borderRadius: 10, fontSize: 14, fontWeight: 800, cursor: 'pointer', minHeight: 44, boxSizing: 'border-box', fontFamily: 'inherit' }}>
                        Directions
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
      {isPhone && selected && view === 'map' && (
        <section role="dialog" aria-modal="false" aria-label={selected.name}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30, maxHeight: '68vh', overflowY: 'auto', background: '#FFFFFF', borderTop: '4px solid #C9973F', borderRadius: '14px 14px 0 0', boxShadow: '0 -10px 34px rgba(16,26,46,0.5)', transform: sheetIn ? 'translateY(0)' : 'translateY(100%)', transition: 'transform 260ms ease-out', paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <button type="button" onClick={() => setSelected(null)} aria-label="Close shop summary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 44, background: 'none', border: 'none', cursor: 'pointer', padding: '10px 0 2px', fontFamily: 'inherit' }}>
            <span aria-hidden="true" style={{ width: 48, height: 5, borderRadius: 3, background: '#B9C7D8', display: 'block' }} />
          </button>
          <div style={{ padding: '2px 16px 18px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={safePhotoUrl(selected.photoUrl)} alt="" width={84} height={84}
                style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 10, flexShrink: 0, border: isPaid(selected.tier) ? '3px solid #C9973F' : '1px solid #D5DEE8', boxSizing: 'border-box' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: 21, lineHeight: 1.2, color: '#1B2A4A' }}>
                  {isPaid(selected.tier) && <span aria-label="Premium" title="Premium" style={{ color: '#9A6B14', fontFamily: 'system-ui, sans-serif', fontSize: 17 }}>★ </span>}
                  {selected.name}
                  {sourcedAccessible(selected) && <span title="Accessible — source recorded" aria-label="Accessible, source recorded" style={{ fontSize: 16 }}> ♿</span>}
                </h2>
                <div style={{ fontSize: 13, color: '#3D4A5C', fontWeight: 700, marginTop: 3 }}>
                  {[selected.category, userLoc && selected.lat ? formatDistance(distanceMeters(userLoc, selected)) : null].filter(Boolean).join(' · ')}
                </div>
                {selected.special && selected.special.trim() && (
                  <div style={{ fontSize: 14, color: '#9A4E20', fontWeight: 800, marginTop: 5, lineHeight: 1.4 }}>{selected.special}</div>
                )}
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label={`Close ${selected.name}`}
                style={{ flexShrink: 0, width: 44, height: 44, background: '#F2F5F8', border: '1.5px solid #1B2A4A', borderRadius: 10, color: '#1B2A4A', fontSize: 20, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1 }}>
                ×
              </button>
            </div>
            {selected.description && (
              <p style={{ fontSize: 14, lineHeight: 1.55, color: '#2E3440', margin: '12px 0 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{selected.description}</p>
            )}
            {(selected.hours || selected.phone) && (
              <div style={{ fontSize: 13.5, color: '#2E3440', marginTop: 10, lineHeight: 1.6 }}>
                {selected.hours && <div><strong>Hours:</strong> {selected.hours}</div>}
                {selected.phone && <div><strong>Phone:</strong> <a href={`tel:${safeTel(selected.phone)}`} style={{ color: '#1B2A4A', fontWeight: 700 }}>{selected.phone}</a></div>}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
              <Link href={`/business/${selected.slug}`}
                style={{ textAlign: 'center', background: '#9A4E20', color: 'white', textDecoration: 'none', padding: '13px 10px', borderRadius: 10, fontSize: 15, fontWeight: 800, minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                View details
              </Link>
              <button type="button" onClick={() => { const b = selected; setSelected(null); drawRoute(b.lat, b.lng, b.name); }}
                style={{ background: '#1B2A4A', color: 'white', border: '1.5px solid #1B2A4A', padding: '13px 10px', borderRadius: 10, fontSize: 15, fontWeight: 800, cursor: 'pointer', minHeight: 44, boxSizing: 'border-box', fontFamily: 'inherit' }}>
                Directions
              </button>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`} target="_blank" rel="noopener noreferrer"
                style={{ textAlign: 'center', background: 'white', color: '#1B2A4A', border: '1.5px solid #1B2A4A', textDecoration: 'none', padding: '12px 8px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                Google Maps
              </a>
              <a href={`https://maps.apple.com/?daddr=${selected.lat},${selected.lng}`} target="_blank" rel="noopener noreferrer"
                style={{ textAlign: 'center', background: 'white', color: '#1B2A4A', border: '1.5px solid #1B2A4A', textDecoration: 'none', padding: '12px 8px', borderRadius: 10, fontSize: 13.5, fontWeight: 800, minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                Apple Maps
              </a>
            </div>
          </div>
        </section>
      )}
      <nav aria-label="Main" style={{ position: 'absolute', left: 12, right: 12, bottom: 14, zIndex: 10, background: 'rgba(16,26,46,0.97)', border: '1px solid rgba(201,151,63,0.45)', borderRadius: 12, boxShadow: '0 6px 22px rgba(16,26,46,0.45)', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: 6, gap: 4 }}>
        {([
          ['map', 'Map', `/map/?town=${town.slug}`, true],
          ['ticket', 'Deals', `/deals?town=${town.slug}`, false],
          ['spark', 'Plan', `/plan?town=${town.slug}`, false],
          ['town', 'Town', `/town/${town.slug}`, false],
          ['info', 'About', '/about', false],
        ] as [string, string, string, boolean][]).map(([icon, label, href, active]) => (
          <Link key={label} href={href} aria-current={active ? 'page' : undefined}
            style={{ color: active ? '#101A2E' : 'white', background: active ? '#C9973F' : 'transparent', textDecoration: 'none', textAlign: 'center', fontSize: 11.5, fontWeight: 800, lineHeight: 1.3, borderRadius: 9, padding: '7px 2px 6px', minHeight: 52, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <LineIcon name={icon} size={21} />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
