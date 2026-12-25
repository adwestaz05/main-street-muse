import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

// Downtown Main Street heart of Galena
const MAIN_STREET = { longitude: -90.4290, latitude: 42.4167, height: 90 };
const CESIUM_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IjdTX0VhaS1nV3ExdXEwalEiLCJqdGkiOiI5ZmQwZDhkNy0xYzY5LTQ4ODctOWM5OC1kMzk5OTRmZjFkMmUiLCJpZCI6NTc0Nzk1LCJpc3MiOiJodHRwczovL2FwaS5jZXNpdW0uY29tIiwiYXVkIjoidW5kZWZpbmVkX2RlZmF1bHQiLCJpYXQiOjE3OTgxNzg0NTF9.k85NFdB83ld3ibTv8J418lGWfqm_sr0nCVtQDMZrphc';
const GOOGLE_3D_ASSET_ID = 2275207;
const CESIUM_CDN = 'https://cdn.jsdelivr.net/npm/cesium@1.120/Build/Cesium/';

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
  const viewerRef = useRef<any>(null);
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
    if (!containerRef.current || viewerRef.current) return;

    setDomStatus('Loading Cesium…');

    (window as any).CESIUM_BASE_URL = CESIUM_CDN;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = CESIUM_CDN + 'Widgets/widgets.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = CESIUM_CDN + 'Cesium.js';
    script.async = true;
    script.onload = () => {
      try {
        const Cesium = (window as any).Cesium;
        if (!Cesium) {
          setDomStatus('Cesium missing');
          return;
        }

        Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
        setDomStatus('Creating viewer…');

        const viewer = new Cesium.Viewer(containerRef.current, {
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          vrButton: false,
          infoBox: true,
          selectionIndicator: true,
          terrainProvider: undefined,
        });

        // Soft sky color so it is never pure black while tiles load
        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#1a1a1a');
        viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#2a2a2a');

        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(
            MAIN_STREET.longitude,
            MAIN_STREET.latitude,
            MAIN_STREET.height
          ),
          orientation: {
            heading: Cesium.Math.toRadians(10),
            pitch: Cesium.Math.toRadians(-45),
            roll: 0,
          },
        });

        viewerRef.current = viewer;
        setReady(true);
        setDomStatus('On Main Street. Loading 3D…');

        Cesium.Cesium3DTileset.fromIonAssetId(GOOGLE_3D_ASSET_ID)
          .then((tileset: any) => {
            viewer.scene.primitives.add(tileset);
            setDomStatus('Tileset added. Waiting for tiles…');

            // Only hide globe after tiles are actually ready
            const hideGlobe = () => {
              viewer.scene.globe.show = false;
              setDomStatus('Photorealistic 3D ready');
              // Reframe once tiles are present
              viewer.camera.flyTo({
                destination: Cesium.Cartesian3.fromDegrees(
                  MAIN_STREET.longitude,
                  MAIN_STREET.latitude,
                  120
                ),
                orientation: {
                  heading: Cesium.Math.toRadians(15),
                  pitch: Cesium.Math.toRadians(-40),
                  roll: 0,
                },
                duration: 1.5,
              });
            };

            if (tileset.ready) {
              hideGlobe();
            } else {
              tileset.readyEvent.addEventListener(hideGlobe);
              // Fallback timeout in case readyEvent never fires on mobile
              setTimeout(() => {
                if (viewer.scene.globe.show) {
                  setDomStatus('Tiles slow — showing anyway');
                  hideGlobe();
                }
              }, 8000);
            }
          })
          .catch((err: any) => {
            console.error(err);
            setDomStatus('3D error: ' + (err && err.message ? err.message : String(err)));
            // Keep globe visible on failure
          });
      } catch (e: any) {
        setDomStatus('Init error: ' + (e && e.message ? e.message : String(e)));
      }
    };

    script.onerror = () => setDomStatus('Cesium script failed to load');
    document.head.appendChild(script);

    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!ready || !viewerRef.current || businesses.length === 0) return;
    const Cesium = (window as any).Cesium;
    const viewer = viewerRef.current;

    let added = 0;
    businesses.forEach((biz) => {
      if (!biz.lat || !biz.lng) return;

      const position = Cesium.Cartesian3.fromDegrees(biz.lng, biz.lat, 15);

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

      const description = `
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:280px">
          <img src="${biz.photoUrl}" style="width:100%;height:120px;object-fit:cover;border-radius:8px" alt="${biz.name}" />
          <div style="margin-top:8px">
            <strong style="font-size:15px">${biz.name}</strong>
            <div style="font-size:12px;color:#666;margin-top:2px">${biz.category || ''}</div>
            ${biz.special ? `<div style="font-size:12px;color:#A3542F;margin-top:4px">${biz.special}</div>` : ''}
            ${iconHtml}
            ${contactLines}
            <div style="margin-top:10px">
              <a href="/business/${biz.slug}" style="display:inline-block;background:#1E4A3C;color:white;text-decoration:none;padding:6px 12px;border-radius:6px;font-size:12px">View details</a>
            </div>
          </div>
        </div>
      `;

      viewer.entities.add({
        name: biz.name,
        position,
        billboard: {
          image: biz.photoUrl,
          width: 56,
          height: 56,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        description,
      });
      added++;
    });

    if (added > 0) {
      setDomStatus(`Main Street · ${added} businesses`);
    } else {
      setDomStatus('No businesses with coordinates');
    }
  }, [ready, businesses]);

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative', background: '#111' }}>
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
