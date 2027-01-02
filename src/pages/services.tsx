import Seo from '../components/Seo';
import { LineIcon, IconTile } from '../components/Icons';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS } from '../lib/supabase';
import { TRADES, isService } from '../lib/services';
import { fetchPublishedBusinesses } from '../lib/seo-data';
import { useTown } from '../lib/towns';
import { LogoLockup } from '../components/Logo';
import { TownSelect } from '../components/TownSelect';
import { isPublished, isPaid, sourcedAccessible } from '../lib/trust';

// Empty-state pages are noindex (and out of the sitemap) until a real
// listing exists; the next build after one is added flips this back.
export async function getStaticProps() {
  const all = await fetchPublishedBusinesses();
  return { props: { hasAny: all.some((b: any) => isService(b)) } };
}

export default function Services({ hasAny }: { hasAny?: boolean }) {
  const { town } = useTown();
  const [providers, setProviders] = useState<any[]>([]);
  const [trade, setTrade] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('businesses').select(BUSINESS_COLUMNS).then(({ data }) => {
      const rows = ((data as any[]) || [])
        .filter((b) => isPublished(b) && (b.town || 'galena') === town.slug && isService(b))
        .sort((a, b) => Number(isPaid(b.tier)) - Number(isPaid(a.tier)) || a.name.localeCompare(b.name));
      setProviders(rows);
      setLoading(false);
    });
  }, [town.slug]);

  const shown = trade === 'All' ? providers : providers.filter((p) => p.category === trade);
  const chip = (active: boolean): React.CSSProperties => ({
    background: active ? '#1B2A4A' : 'white', color: active ? 'white' : '#1B2A4A',
    border: '1px solid #1B2A4A', padding: '8px 13px', borderRadius: 12,
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  });

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <Seo title={`Local services in ${town.name}, ${town.state} — Main & Muse`}
        description={`Plumbers, mechanics, electricians, and the other folks who keep ${town.name} running — including pros without a storefront. Tap to call or text.`}
        path="/services/" noindex={!hasAny} />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <Link href={`/map/?town=${town.slug}`} style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        <div style={{ margin: '14px 0 4px' }}><LogoLockup size={40} subtitle={`${town.name}, ${town.state}`} /></div>
        <div style={{ margin: '8px 0' }}><TownSelect current={town.slug} path='/services' /></div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, color: '#1B2A4A', margin: '8px 0 4px' }}>
          Local services
        </h1>
        <p style={{ color: '#555', lineHeight: 1.6, marginTop: 0 }}>
          Plumbers, mechanics, electricians, and the other folks who keep {town.name} running —
          including pros without a storefront. Tap to call or text.
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 18px' }}>
          <button type="button" style={chip(trade === 'All')} onClick={() => setTrade('All')}>All trades</button>
          {TRADES.map((t) => (
            <button key={t.category} type="button" style={chip(trade === t.category)} onClick={() => setTrade(t.category)}>
              <LineIcon name={t.icon} size={16} /> {t.category}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: '#555' }}>Loading local pros…</p>}
        {!loading && shown.length === 0 && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 24, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}><IconTile name="toolbox" size={32} /></div>
            <h2 style={{ fontFamily: "Georgia, serif", color: '#1B2A4A' }}>
              {trade === 'All' ? `No service providers listed in ${town.name} yet` : `No ${trade.toLowerCase()} listed yet`}
            </h2>
            <p style={{ color: '#555', lineHeight: 1.6 }}>
              Are you the local pro everyone calls? Get listed free — no storefront needed.
              A premium page adds your services, prices, photos, and reviews.
            </p>
            <Link href={`/add/?town=${town.slug}`} style={{ display: 'inline-block', background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 800 }}>
              List my service free
            </Link>
          </div>
        )}

        {shown.map((p) => (
          <div key={p.id} style={{ background: 'white', border: isPaid(p.tier) ? '2px solid #C9973F' : '1px solid #D5DEE8', borderRadius: 18, padding: 18, marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 19 }}>{p.name}</strong>
              {isPaid(p.tier) && <span style={{ color: '#7A5A14', fontWeight: 800, fontSize: 13 }}>★ PREMIUM</span>}
            </div>
            <div style={{ color: '#666', fontSize: 14, marginTop: 2 }}>
              {p.category}{p.service_area ? ` · Serves ${p.service_area}` : ` · ${town.name} area`}
              {p.hours ? ` · ${p.hours}` : ''}
            </div>
            {p.description && <p style={{ color: '#444', lineHeight: 1.55, margin: '8px 0' }}>{p.description}</p>}
            {p.special && <div style={{ color: '#9A4E20', fontWeight: 600, margin: '6px 0' }}>{p.special}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              {p.phone && (
                <>
                  <a href={`tel:${String(p.phone).replace(/[^+0-9]/g, '')}`}
                    style={{ background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                    Call
                  </a>
                  <a href={`sms:${String(p.phone).replace(/[^+0-9]/g, '')}`}
                    style={{ background: 'white', color: '#1B2A4A', border: '1px solid #1B2A4A', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                    Text
                  </a>
                </>
              )}
              <Link href={`/business/${p.slug}`}
                style={{ background: '#E4EBF2', color: '#9A4E20', textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
                {isPaid(p.tier) ? '★ View page' : 'Details'}
              </Link>
            </div>
          </div>
        ))}

        {!loading && providers.length > 0 && (
          <p style={{ textAlign: 'center', color: '#555' }}>
            Run a local service? <Link href={`/add/?town=${town.slug}`} style={{ color: '#9A4E20', fontWeight: 700 }}>Get listed free →</Link>
          </p>
        )}
      </div>
    </div>
  );
}
