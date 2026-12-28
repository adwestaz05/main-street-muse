import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function BusinessPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [biz, setBiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [redeemed, setRedeemed] = useState(false);

  useEffect(() => {
    if (!slug) return;

    async function load() {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error || !data || data.approved === false) {
        setBiz(null);
        setLoading(false);
        return;
      }

      const { data: photos } = await supabase
        .from('business_photos')
        .select('url')
        .eq('business_id', data.id)
        .eq('is_primary', true)
        .limit(1);

      const rawPhoto = photos?.[0]?.url; const photoUrl = rawPhoto && /^https:\/\//.test(rawPhoto) ? rawPhoto : undefined;
      setBiz({ ...data, photoUrl });
      setLoading(false);
    }
    load();
  }, [slug]);

  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;

  if (!biz) {
    return (
      <div style={{ padding: 24 }}>
        <p>Business not found.</p>
        <Link href="/">← Back to map</Link>
      </div>
    );
  }

  const accessLabel =
    biz.accessible === true ? '♿ Accessible entrance' : biz.accessible === false ? 'Limited access' : 'Accessibility not reported';

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 16 }}>
      <Link href="/" style={{ color: '#1E4A3C', fontSize: 14 }}>← Back to map</Link>
      {biz.photoUrl && (
        <img src={biz.photoUrl} alt={biz.name} style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 12, margin: '12px 0' }} />
      )}
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>
        {biz.name} {biz.accessible === true && <span title="Accessible" style={{ fontSize: 22 }}>♿</span>}
      </h1>
      <p style={{ color: '#555', marginBottom: 12 }}>{biz.description || 'No description yet.'}</p>
      {biz.special && (
        <div style={{ background: '#F4EFE6', padding: 12, borderRadius: 8, marginBottom: 12, color: '#A3542F', fontWeight: 500 }}>
          Today’s special: {biz.special}
        </div>
      )}
      <div style={{ marginBottom: 12 }}>
        <strong>Hours:</strong> {biz.hours || 'Not listed'}
      </div>
      <div style={{ marginBottom: 16 }}>
        <strong>Accessibility:</strong> {accessLabel}
        <p style={{ fontSize: 14, color: '#555', marginTop: 4 }}>{biz.accessibility_notes || 'No additional notes.'}</p>
      </div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f8f8f8', borderRadius: 8 }}>
        <strong>Coupon / Offer</strong>
        <p style={{ fontSize: 14, color: '#555', margin: '6px 0' }}>
          {biz.special ? biz.special : 'Show this page to the business for any posted special.'}
        </p>
        <button
          onClick={() => setRedeemed(true)}
          style={{ background: redeemed ? '#888' : '#1E4A3C', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}
        >
          {redeemed ? 'Marked redeemed' : 'Mark redeemed (business)'}
        </button>
      </div>
    </div>
  );
}
