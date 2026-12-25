import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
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
  accessible: boolean | null;
  photoUrl?: string;
}

const FALLBACK: Business[] = [
  {
    id: '1',
    slug: 'galena-coffee-co',
    name: 'Galena Coffee Co.',
    lat: 42.4172,
    lng: -90.4265,
    category: 'Cafe',
    special: '20% off any drink today',
    accessible: true,
    photoUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400',
  },
  {
    id: '2',
    slug: 'main-street-antiques',
    name: 'Main Street Antiques',
    lat: 42.4160,
    lng: -90.4275,
    category: 'Shopping',
    special: 'Free shipping on orders over $50',
    accessible: null,
    photoUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
  },
];

function distanceMeters(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLng = ((b[0] - a[0]) * Math.PI) / 180;
  const lat1 = (a[1] * Math.PI) / 180;
  const lat2 = (b[1] * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export default function Home() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const lastPos = useRef<[number, number] | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('businesses')
        .select('id, slug, name, lat, lng, category, special, accessible');

      if (error || !data || data.length === 0) {
        setBusinesses(FALLBACK);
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
          return { ...b, photoUrl: photos?.[0]?.url };
        })
      );
      setBusinesses(withPhotos);
    }
    load();
  }, []);

  useEffect(() => {
    if (map.current || !mapContainer.current || businesses.length === 0) return;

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
        showUserHeading: true,
      }),
      'top-right'
    );

    businesses.forEach((biz) => {
      const el = document.createElement('div');
      el.style.width = '40px';
      el.style.height = '40px';
      el.style.backgroundImage = `url(${biz.photoUrl || ''})`;
      el.style.backgroundSize = 'cover';
      el.style.borderRadius = '50%';
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';

      const accessLabel =
        biz.accessible === true
          ? '<span class="accessibility-badge">Accessible entrance</span>'
          : biz.accessible === false
          ? '<span style="font-size:11px;color:#888">Limited access</span>'
          : '<span style="font-size:11px;color:#888">Accessibility not reported</span>';

      const popup = new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML(`
        <div class="callout">
          ${biz.photoUrl ? `<img src="${biz.photoUrl}" alt="${biz.name}" />` : ''}
          <strong>${biz.name}</strong>
          <div style="font-size:13px;color:#555;margin:4px 0">${biz.category || ''}</div>
          ${biz.special ? `<div style="font-size:13px;color:#A3542F;font-weight:500">${biz.special}</div>` : ''}
          ${accessLabel}
          <div style="margin-top:8px"><a href="/business/${biz.slug}" style="color:#1E4A3C;font-size:13px">View details →</a></div>
        </div>
      `);

      new maplibregl.Marker(el).setLngLat([biz.lng, biz.lat]).setPopup(popup).addTo(map.current!);
    });

    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (pos) => {
          const current: [number, number] = [pos.coords.longitude, pos.coords.latitude];
          if (!lastPos.current || distanceMeters(lastPos.current, current) > 40) {
            lastPos.current = current;
          }
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 8000 }
      );
    }
  }, [businesses]);

  return (
    <div>
      <div ref={mapContainer} className="map-container" />
      <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.92)', padding: '8px 12px', borderRadius: 8, fontSize: 14 }}>
        Main Street Muse · Galena
      </div>
    </div>
  );
}
