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
  accessible: boolean | null;
  photoUrl?: string;
}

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
          return { ...b, photoUrl: photos?.[0]?.url || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=200' };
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

    // Clear existing markers by re-creating layer approach — simple re-add
    businesses.forEach((biz) => {
      const el = document.createElement('div');
      el.style.width = '48px';
      el.style.height = '48px';
      el.style.borderRadius = '50%';
      el.style.overflow = 'hidden';
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.4)';
      el.style.cursor = 'pointer';
      el.style.background = '#ddd';

      const img = document.createElement('img');
      img.src = biz.photoUrl || '';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.alt = biz.name;
      el.appendChild(img);

      const accessLabel =
        biz.accessible === true
          ? '<span style="display:inline-block;background:#1E4A3C;color:white;font-size:11px;padding:2px 6px;border-radius:4px">Accessible</span>'
          : biz.accessible === false
          ? '<span style="font-size:11px;color:#888">Limited access</span>'
          : '<span style="font-size:11px;color:#888">Accessibility not reported</span>';

      const popup = new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML(`
        <div style="font-family:system-ui;max-width:220px">
          ${biz.photoUrl ? `<img src="${biz.photoUrl}" style="width:100%;height:100px;object-fit:cover;border-radius:8px" alt="${biz.name}" />` : ''}
          <strong style="display:block;margin-top:6px">${biz.name}</strong>
          <div style="font-size:13px;color:#555;margin:4px 0">${biz.category || ''}</div>
          ${biz.special ? `<div style="font-size:13px;color:#A3542F;font-weight:500">${biz.special}</div>` : ''}
          ${accessLabel}
          <div style="margin-top:8px"><a href="/business/${biz.slug}" style="color:#1E4A3C;font-size:13px">View details →</a></div>
        </div>
      `);

      new maplibregl.Marker({ element: el }).setLngLat([biz.lng, biz.lat]).setPopup(popup).addTo(map.current!);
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
      <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.95)', padding: '8px 12px', borderRadius: 8, fontSize: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
        Main Street Muse · Galena
      </div>
      <Link href="/add" style={{ position: 'absolute', bottom: 24, right: 12, background: '#1E4A3C', color: 'white', padding: '12px 16px', borderRadius: 24, textDecoration: 'none', fontSize: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
        + Add business
      </Link>
    </div>
  );
}
