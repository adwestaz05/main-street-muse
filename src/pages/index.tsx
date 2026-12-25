import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

const GALENA_CENTER: [number, number] = [-90.4269, 42.4167];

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
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('businesses').select('*');
      if (error || !data) {
        setBusinesses([]);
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
    load();
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: GALENA_CENTER,
      zoom: 16,
      pitch: 45,
      bearing: -20,
    });
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
      }),
      'top-right'
    );
  }, []);

  useEffect(() => {
    if (!map.current || businesses.length === 0) return;

    const addMarkers = () => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      businesses.forEach((biz) => {
        // Clean circular photo only
        const el = document.createElement('div');
        el.style.width = '48px';
        el.style.height = '48px';
        el.style.borderRadius = '50%';
        el.style.overflow = 'hidden';
        el.style.border = '3px solid #fff';
        el.style.boxShadow = '0 3px 12px rgba(0,0,0,0.4)';
        el.style.background = '#1E4A3C';
        el.style.cursor = 'pointer';

        const img = document.createElement('img');
        img.src = biz.photoUrl || '';
        img.alt = biz.name;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.display = 'block';
        img.onerror = () => { img.style.display = 'none'; };
        el.appendChild(img);

        const icons = AMENITY_ICONS.filter(a => biz[a.key] === true);
        const iconHtml = icons.length
          ? `<div style="display:flex;gap:6px;margin:8px 0;font-size:16px">${icons.map(a => `<span title="${a.label}">${a.icon}</span>`).join('')}</div>`
          : '';

        const contactLines = [
          biz.hours ? `<div style="font-size:13px;color:#333;margin:2px 0"><strong>Hours:</strong> ${biz.hours}</div>` : '',
          biz.phone ? `<div style="font-size:13px;color:#333;margin:2px 0"><strong>Phone:</strong> <a href="tel:${biz.phone}" style="color:#1E4A3C">${biz.phone}</a></div>` : '',
          biz.email ? `<div style="font-size:13px;color:#333;margin:2px 0"><strong>Email:</strong> <a href="mailto:${biz.email}" style="color:#1E4A3C">${biz.email}</a></div>` : '',
          biz.website ? `<div style="font-size:13px;color:#333;margin:2px 0"><strong>Web:</strong> <a href="${biz.website}" target="_blank" rel="noopener" style="color:#1E4A3C">${biz.website.replace(/^https?:\/\//, '')}</a></div>` : '',
        ].filter(Boolean).join('');

        const popup = new maplibregl.Popup({ offset: 20, closeButton: true, maxWidth: '320px' }).setHTML(`
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:300px;padding:4px">
            <img src="${biz.photoUrl}" style="width:100%;height:140px;object-fit:cover;border-radius:10px" alt="${biz.name}" />
            <div style="margin-top:10px">
              <strong style="font-size:16px;display:block">${biz.name}</strong>
              <div style="font-size:13px;color:#666;margin-top:2px">${biz.category || ''}</div>
              ${biz.special ? `<div style="font-size:13px;color:#A3542F;font-weight:500;margin-top:4px">${biz.special}</div>` : ''}
              ${iconHtml}
              ${contactLines}
              <div style="margin-top:12px">
                <a href="/business/${biz.slug}" style="display:inline-block;background:#1E4A3C;color:white;text-decoration:none;padding:8px 14px;border-radius:6px;font-size:13px">View details</a>
              </div>
            </div>
          </div>
        `);

        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([biz.lng, biz.lat])
          .setPopup(popup)
          .addTo(map.current!);

        markersRef.current.push(marker);
      });
    };

    if (map.current.isStyleLoaded()) {
      addMarkers();
    } else {
      map.current.on('load', addMarkers);
    }
  }, [businesses]);

  return (
    <div>
      <div ref={mapContainer} className="map-container" />
      <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.95)', padding: '8px 12px', borderRadius: 8, fontSize: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.15)', zIndex: 10 }}>
        Main Street Muse · Galena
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
