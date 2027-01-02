import Seo from '../components/Seo';
import { LineIcon, IconTile } from '../components/Icons';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS } from '../lib/supabase';
import { useTown } from '../lib/towns';
import { LogoLockup } from '../components/Logo';
import { TownSelect } from '../components/TownSelect';
import { isPublished, isPaid, sourcedAccessible } from '../lib/trust';
import { fetchPublishedBusinesses } from '../lib/seo-data';

// Empty-state pages are noindex (and out of the sitemap) until a real
// listing exists; the next build after one is added flips this back.
export async function getStaticProps() {
  const all = await fetchPublishedBusinesses();
  return { props: { hasAny: all.some((b: any) => b.category === 'Church') } };
}

export default function Churches({ hasAny }: { hasAny?: boolean }) {
  const { town } = useTown();
  const [churches, setChurches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.from('businesses').select(BUSINESS_COLUMNS).then(({ data }) => {
      setChurches(((data as any[]) || [])
        .filter((b) => isPublished(b) && (b.town || 'galena') === town.slug && b.category === 'Church')
        .sort((a, b) => a.name.localeCompare(b.name)));
      setLoading(false);
    });
  }, [town.slug]);

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <Seo title={`Churches in ${town.name}, ${town.state} — Main & Muse`}
        description={`Churches in ${town.name}, ${town.state}: worship times, locations, accessibility, and a warm welcome for residents, newcomers, and visitors alike.`}
        path="/churches/" noindex={!hasAny} />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <Link href={`/town/${town.slug}`} style={{ color: '#1B2A4A', fontSize: 14 }}>← {town.name} town page</Link>
        <div style={{ margin: '14px 0 4px' }}><LogoLockup size={40} subtitle={`${town.name}, ${town.state}`} /></div>
        <div style={{ margin: '8px 0' }}><TownSelect current={town.slug} path='/churches' /></div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, color: '#1B2A4A', margin: '8px 0 4px' }}>Churches in {town.name}</h1>
        <p style={{ color: '#555', lineHeight: 1.6, marginTop: 0 }}>
          Worship times, locations, and a warm welcome — for residents, newcomers, and visitors alike.
        </p>
        {loading && <p style={{ color: '#555' }}>Loading…</p>}
        {!loading && churches.length === 0 && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 24, textAlign: 'center' }}>
            <div style={{ color: '#1B2A4A', display: 'flex', justifyContent: 'center' }}><IconTile name="church" size={32} /></div>
            <h2 style={{ fontFamily: "Georgia, serif", color: '#1B2A4A' }}>No churches listed in {town.name} yet</h2>
            <p style={{ color: '#555', lineHeight: 1.6 }}>
              Churches list free — worship times, location, accessibility, and community events.
              Help newcomers and visitors find you.
            </p>
            <Link href={`/add/?town=${town.slug}`} style={{ display: 'inline-block', background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 800 }}>
              List our church free
            </Link>
          </div>
        )}
        {churches.map((c) => (
          <div key={c.id} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 18, marginBottom: 14 }}>
            <strong style={{ fontSize: 19 }}>{c.name}</strong>
            <div style={{ color: '#666', fontSize: 14, marginTop: 2 }}>
              {c.hours ? `${c.hours}` : 'Worship times on request'}
              {sourcedAccessible(c) ? ' · ♿' : ''}
            </div>
            {c.description && <p style={{ color: '#444', lineHeight: 1.55, margin: '8px 0' }}>{c.description}</p>}
            {c.special && <div style={{ color: '#9A4E20', fontWeight: 600, margin: '6px 0' }}>{c.special}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              {c.lat && c.lng && (
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} target="_blank" rel="noopener noreferrer"
                  style={{ background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                  Directions
                </a>
              )}
              {c.phone && (
                <a href={`tel:${String(c.phone).replace(/[^+0-9]/g, '')}`}
                  style={{ background: 'white', color: '#1B2A4A', border: '1px solid #1B2A4A', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                  Call
                </a>
              )}
              <Link href={`/business/${c.slug}`}
                style={{ background: '#E4EBF2', color: '#9A4E20', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
