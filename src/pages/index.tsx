import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

const MAIN_STREET = { lng: -90.4290, lat: 42.4167 };
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface Business {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
  category: string | null;
  special: string | null;
  description: string | null;
  hours: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  accessible: boolean | null;
  family_friendly?: boolean | null;
  vegetarian?: boolean | null;
  gluten_free?: boolean | null;
  alcohol?: boolean | null;
  happy_hour?: boolean | null;
  music?: boolean | null;
  dancing?: boolean | null;
  photoUrl?: string;
}

const AMENITY_ICONS: { key: keyof Business; icon: string; label: string }[] = [
  { key: 'accessible', icon: '♿', label: 'Accessible' },
  { key: 'family_friendly', icon: '👪', label: 'Family friendly' },
  { key: 'vegetarian', icon: '🥗', label: 'Vegetarian' },
  { key: 'gluten_free', icon: '🌾', label: 'Gluten free' },
  { key: 'alcohol', icon: '🍺', label: 'Alcohol' },
  { key: 'happy_hour', icon: '🍻', label: 'Happy hour' },
  { key: 'music', icon: '🎵', label: 'Live music' },
  { key: 'dancing', icon: '💃', label: 'Dancing' },
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [ready, setReady] = useState(false);

  const setDomStatus = (msg: string) => {
    if (statusRef.current) statusRef.current.innerText = msg;
    console.log('[Muse]', msg);
  };

  useEffect(() => {
    async function loadBusinesses() {
      const { data, error } = await supabase.from('businesses').select('*');
      if (error || !data) {
        setBusinesses([]);
        setDomStatus('No businesses loaded');
        return;
      }
      const withPhotos = await Promise.all(
        data.map(async (b: any) => {
          const { data: photos } = await supabase
            .from('business_photos')
            .select('url')
            .eq('business_id', b.id)
            .eq('is_primary', true)
            .limit(1);
          return {
            ...b,
            photoUrl: photos?.[0]?.url || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400',
          };
        })
      );
      setBusinesses(withPhotos);
    }
    loadBusinesses();
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    if (!MAPBOX_TOKEN) {
      setDomStatus('Add Mapbox token');
      return;
    }

    setDomStatus('Loading map…');

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.js';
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
          zoom: 16.8,
          pitch: 60,
          bearing: 5,
          antialias: true,
        });

        map.on('load', () => {
          try {
            map.setConfigProperty('basemap', 'lightPreset', 'day');
            map.setConfigProperty('basemap', 'show3dObjects', true);
            map.setConfigProperty('basemap', 'showPlaceLabels', true);
            map.setConfigProperty('basemap', 'showRoadLabels', true);
            map.setConfigProperty('basemap', 'showTrees', true);
            map.setConfigProperty('basemap', 'showPedestrianRoads', true);
          } catch (e) {
            console.log('Some config properties not available', e);
          }

          mapRef.current = map;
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
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || businesses.length === 0) return;
    const map = mapRef.current;
    const mapboxgl = (window as any).mapboxgl;

    businesses.forEach((biz) => {
      if (!biz.lat || !biz.lng) return;

      // Larger photo marker
      const el = document.createElement('div');
      el.style.width = '72px';
      el.style.height = '72px';
      el.style.borderRadius = '50%';
      el.style.overflow = 'hidden';
      el.style.border = '4px solid white';
      el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.35)';
      el.style.cursor = 'pointer';
      el.style.backgroundImage = `url(${biz.photoUrl})`;
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';

      const icons = AMENITY_ICONS.filter(a => biz[a.key] === true);
      const iconHtml = icons.length
        ? `<div style="display:flex;gap:8px;margin:10px 0;font-size:18px">${icons.map(a => `<span title="${a.label}">${a.icon}</span>`).join('')}</div>`
        : '';

      const contactLines = [
        biz.hours ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Hours:</strong> ${biz.hours}</div>` : '',
        biz.phone ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Phone:</strong> <a href="tel:${biz.phone}" style="color:#1E4A3C">${biz.phone}</a></div>` : '',
        biz.email ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Email:</strong> <a href="mailto:${biz.email}" style="color:#1E4A3C">${biz.email}</a></div>` : '',
        biz.website ? `<div style="font-size:13px;color:#333;margin:3px 0"><strong>Web:</strong> <a href="${biz.website}" target="_blank" rel="noopener" style="color:#1E4A3C">${biz.website.replace(/^https?:\/\//, '')}</a></div>` : '',
      ].filter(Boolean).join('');

      // Photo-first card
      const popupHtml = `
        <div style="font-family:system-ui,-apple-system,sans-serif;width:320px;margin:-10px">
          <img src="${biz.photoUrl}" style="width:100%;height:180px;object-fit:cover;border-radius:12px 12px 0 0" alt="${biz.name}" />
          <div style="padding:12px 14px 14px">
            <strong style="font-size:17px;display:block">${biz.name}</strong>
            <div style="font-size:13px;color:#666;margin-top:2px">${biz.category || ''}</div>
            ${biz.special ? `<div style="font-size:13px;color:#A3542F;margin-top:6px;font-weight:500">${biz.special}</div>` : ''}
            ${iconHtml}
            ${contactLines}
            <div style="margin-top:12px">
              <a href="/business/${biz.slug}" style="display:inline-block;background:#1E4A3C;color:white;text-decoration:none;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:600">View details</a>
            </div>
          </div>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 36, maxWidth: '340px', closeButton: true }).setHTML(popupHtml);

      new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([biz.lng, biz.lat])
        .setPopup(popup)
        .addTo(map);
    });

    setDomStatus(`Main Street · ${businesses.length} businesses`);
  }, [ready, businesses]);

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.95)', padding: '8px 12px', borderRadius: 8, fontSize: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.15)', zIndex: 10, maxWidth: '80%' }}>
        Main Street Muse · Galena<br />
        <span ref={statusRef} style={{ fontSize: 12, color: '#555' }}>Starting…</span>
      </div>
      <Link
        href="/add"
        style={{
          position: 'absolute',
          bottom: 28,
          right: 16,
          background: '#1E4A3C',
          color: 'white',
          padding: '14px 18px',
          borderRadius: 28,
          textDecoration: 'none',
          fontSize: 15,
          fontWeight: 600,
          boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
          zIndex: 10,
        }}
      >
        + Add business
      </Link>
    </div>
  );
}
