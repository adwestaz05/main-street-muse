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

export default function Home() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const markersRef = useRef<maplibregl.Marker[]>([]);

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
          return {
            ...b,
            photoUrl: photos?.[0]?.url || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=300',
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
        const el = document.createElement('div');
        el.style.width = '52px';
        el.style.height = '52px';
        el.style.borderRadius = '50%';
        el.style.overflow = 'hidden';
        el.style.border = '3px solid #fff';
        el.style.boxShadow = '0 3px 12px rgba(0,0,0,0.45)';
        el.style.background = '#1E4A3C';
        el.style.cursor = 'pointer';
        el.style.position = 'relative';

        const img = document.createElement('img');
        img.src = biz.photoUrl || '';
        img.alt = biz.name;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.display = 'block';
        img.onerror = () => { img.style.display = 'none'; };
        el.appendChild(img);

        if (biz.accessible === true) {
          const badge = document.createElement('div');
          badge.textContent = '♿';
          badge.style.position = 'absolute';
          badge.style.bottom = '-4px';
          badge.style.right = '-4px';
          badge.style.background = '#1E4A3C';
          badge.style.color = 'white';
          badge.style.borderRadius = '50%';
          badge.style.width = '20px';
          badge.style.height = '20px';
          badge.style.display = 'flex';
          badge.style.alignItems = 'center';
          badge.style.justifyContent = 'center';
          badge.style.fontSize = '12px';
          badge.style.border = '2px solid white';
          el.appendChild(badge);
        }

        const accessLabel =
          biz.accessible === true
            ? '<span style="display:inline-block;background:#1E4A3C;color:white;font-size:11px;padding:2px 6px;border-radius:4px">♿ Accessible</span>'
            : biz.accessible === false
            ? '<span style="font-size:11px;color:#888">Limited access</span>'
            : '<span style="font-size:11px;color:#888">Accessibility not reported</span>';

        const popup = new maplibregl.Popup({ offset: 28, closeButton: false }).setHTML(`
          <div style="font-family:system-ui;max-width:220px">
            <img src="${biz.photoUrl}" style="width:100%;height:110px;object-fit:cover;border-radius:8px" alt="${biz.name}" />
            <strong style="display:block;margin-top:6px">${biz.name} ${biz.accessible === true ? '♿' : ''}</strong>
            <div style="font-size:13px;color:#555;margin:4px 0">${biz.category || ''}</div>
            ${biz.special ? `<div style="font-size:13px;color:#A3542F;font-weight:500">${biz.special}</div>` : ''}
            ${accessLabel}
            <div style="margin-top:8px"><a href="/business/${biz.slug}" style="color:#1E4A3C;font-size:13px">View details →</a></div>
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
