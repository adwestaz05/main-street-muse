import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { NoIndex } from '../components/Seo';

type Coupon = {
  status: string; business?: string; special?: string;
  expires_at?: string; redeemed_at?: string;
};

export default function Redeem() {
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function check(c: string) {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('check_coupon', { p_code: c.trim() });
    setBusy(false);
    if (error) { setMsg('Coupon system not activated yet.'); setCoupon(null); return; }
    setCoupon(data as Coupon);
  }
  async function redeem() {
    setBusy(true);
    const { data, error } = await supabase.rpc('redeem_coupon', { p_code: code.trim() });
    setBusy(false);
    if (error) { setMsg('Coupon system not activated yet.'); return; }
    setCoupon(data as Coupon);
  }
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('code');
    if (q) { setCode(q); check(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmt = (t?: string) => t ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const banner: Record<string, { bg: string; text: string }> = {
    valid: { bg: '#1B2A4A', text: '✓ Valid coupon — tap Redeem when the customer is at the counter' },
    redeemed_now: { bg: '#1B2A4A', text: 'Redeemed! Enjoy the special.' },
    redeemed: { bg: '#8a2f2f', text: '✕ Already redeemed — this code can only be used once' },
    expired: { bg: '#8a2f2f', text: '✕ This coupon has expired' },
    invalid: { bg: '#8a2f2f', text: '✕ Code not found — check the code and try again' },
  };
  const b = coupon ? banner[coupon.status] : null;

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <NoIndex />
      <div style={{ maxWidth: 520, margin: '0 auto', padding: 16 }}>
        <Link href="/map/" style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        <h1 style={{ fontSize: 28, margin: '10px 0 4px' }}>Redeem a coupon</h1>
        <p style={{ color: '#555', lineHeight: 1.55 }}>
          Shop staff: scan the customer's QR code with your phone camera, or type their code here.
          Each code works exactly once.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); check(code); }} style={{ display: 'flex', gap: 8 }}>
          <input required placeholder="MSM-XXXXXX" value={code} autoCapitalize="characters"
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            style={{ flex: 1, padding: 12, borderRadius: 10, border: '1px solid #ccc', fontSize: 18, letterSpacing: 2, textTransform: 'uppercase' }} />
          <button type="submit" disabled={busy}
            style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '12px 18px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>
            Check
          </button>
        </form>
        {msg && <p style={{ color: '#8a2f2f' }}>{msg}</p>}
        {coupon && b && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginTop: 18, textAlign: 'center' }}>
            <div style={{ background: b.bg, color: 'white', borderRadius: 12, padding: '12px 14px', fontWeight: 700, lineHeight: 1.4 }}>{b.text}</div>
            {coupon.business && <h2 style={{ margin: '16px 0 4px', fontSize: 24 }}>{coupon.business}</h2>}
            {coupon.special && <p style={{ color: '#9A4E20', fontSize: 18, fontWeight: 600, margin: '4px 0' }}>{coupon.special}</p>}
            {coupon.status === 'valid' && <p style={{ color: '#666', fontSize: 14 }}>Expires {fmt(coupon.expires_at)}</p>}
            {(coupon.status === 'redeemed' || coupon.status === 'redeemed_now') && coupon.redeemed_at &&
              <p style={{ color: '#666', fontSize: 14 }}>Redeemed {fmt(coupon.redeemed_at)}</p>}
            {coupon.status === 'valid' && (
              <button type="button" disabled={busy} onClick={redeem}
                style={{ background: '#9A4E20', color: 'white', border: 'none', padding: '15px 30px', borderRadius: 12, fontSize: 17, fontWeight: 800, cursor: 'pointer', marginTop: 10 }}>
                {busy ? 'Redeeming…' : 'Redeem now'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
