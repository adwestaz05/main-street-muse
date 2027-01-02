import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import Seo from '../components/Seo';

type Coupon = {
  status: string; business?: string; special?: string;
  expires_at?: string; redeemed_at?: string;
  pin_required?: boolean; pin_set?: boolean; locked_until?: string;
};

export default function Redeem() {
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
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
    if (!/^[0-9]{4,8}$/.test(pin)) { setMsg('Enter the 4–8 digit staff PIN to redeem.'); return; }
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('redeem_coupon', { p_code: code.trim(), p_pin: pin });
    setBusy(false);
    if (error) { setMsg('Coupon system not activated yet — staff PIN redemption may still be switching on.'); return; }
    setCoupon(data as Coupon);
    if ((data as Coupon)?.status === 'redeemed_now') setPin('');
  }
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('code');
    if (q) { setCode(q); check(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmt = (t?: string) => t ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const banner: Record<string, { bg: string; text: string }> = {
    valid: { bg: '#1B2A4A', text: '✓ Valid coupon — enter the staff PIN and tap Redeem when the customer is at the counter' },
    redeemed_now: { bg: '#1B2A4A', text: 'Redeemed! Enjoy the special.' },
    redeemed: { bg: '#8a2f2f', text: '✕ Already redeemed — this code can only be used once' },
    expired: { bg: '#8a2f2f', text: '✕ This coupon has expired' },
    invalid: { bg: '#8a2f2f', text: '✕ Code not found — check the code and try again' },
    pin_wrong: { bg: '#8a2f2f', text: '✕ That staff PIN didn’t match — the coupon is still valid, try the PIN again' },
    pin_locked: { bg: '#8a2f2f', text: '✕ Too many wrong PIN tries — redemption is paused for a few minutes. The owner can reset the PIN in the edit page to unlock right away.' },
    pin_not_set: { bg: '#8a2f2f', text: '✕ This shop hasn’t set a staff PIN yet, so the coupon can’t be redeemed here. Owner: set one in your edit page under “Your coupon.”' },
    cap_reached: { bg: '#8a2f2f', text: '✕ This special has reached the shop’s redemption limit' },
  };
  const b = coupon ? banner[coupon.status] : null;
  const canRedeem = coupon?.status === 'valid' || coupon?.status === 'pin_wrong';

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <Seo title="Redeem a coupon — Main & Muse" description="Staff coupon redemption for Main & Muse shops." path="/redeem/" noindex />
      <div style={{ maxWidth: 520, margin: '0 auto', padding: 16 }}>
        <Link href="/map/" style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        <h1 style={{ fontSize: 28, margin: '10px 0 4px' }}>Redeem a coupon</h1>
        <p style={{ color: '#555', lineHeight: 1.55 }}>
          Shop staff: scan the customer's QR code with your phone camera, or type their code here.
          Redeeming takes your shop's staff PIN, so a customer can't redeem their own code.
          Each code works exactly once.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); check(code); }} style={{ display: 'flex', gap: 8 }}>
          <input required placeholder="MSM-XXXXXX" value={code} autoCapitalize="characters" aria-label="Coupon code"
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            style={{ flex: 1, padding: 12, borderRadius: 10, border: '1px solid #ccc', fontSize: 18, letterSpacing: 2, textTransform: 'uppercase', minWidth: 0 }} />
          <button type="submit" disabled={busy}
            style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '12px 18px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', minHeight: 48 }}>
            Check
          </button>
        </form>
        {msg && <p style={{ color: '#8a2f2f' }}>{msg}</p>}
        {coupon && b && (
          <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginTop: 18, textAlign: 'center' }}>
            <div style={{ background: b.bg, color: 'white', borderRadius: 12, padding: '12px 14px', fontWeight: 700, lineHeight: 1.4 }}>{b.text}</div>
            {coupon.business && <h2 style={{ margin: '16px 0 4px', fontSize: 24 }}>{coupon.business}</h2>}
            {coupon.special && <p style={{ color: '#9A4E20', fontSize: 18, fontWeight: 600, margin: '4px 0' }}>{coupon.special}</p>}
            {(coupon.status === 'valid' || coupon.status === 'pin_wrong') && <p style={{ color: '#666', fontSize: 14 }}>Expires {fmt(coupon.expires_at)}</p>}
            {coupon.status === 'pin_locked' && coupon.locked_until &&
              <p style={{ color: '#666', fontSize: 14 }}>Try again after {fmt(coupon.locked_until)}</p>}
            {(coupon.status === 'redeemed' || coupon.status === 'redeemed_now') && coupon.redeemed_at &&
              <p style={{ color: '#666', fontSize: 14 }}>Redeemed {fmt(coupon.redeemed_at)}</p>}
            {canRedeem && (
              <form onSubmit={(e) => { e.preventDefault(); redeem(); }} style={{ marginTop: 10 }}>
                <label style={{ display: 'block', fontWeight: 700, color: '#1B2A4A', marginBottom: 8 }}>
                  Staff PIN
                  <input type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="off"
                    placeholder="4–8 digits" value={pin} aria-label="Staff PIN"
                    onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                    style={{ display: 'block', margin: '8px auto 0', padding: 12, borderRadius: 10, border: '1px solid #ccc', fontSize: 22, letterSpacing: 6, textAlign: 'center', width: 200, maxWidth: '100%' }} />
                </label>
                <button type="submit" disabled={busy}
                  style={{ background: '#9A4E20', color: 'white', border: 'none', padding: '15px 30px', borderRadius: 12, fontSize: 17, fontWeight: 800, cursor: 'pointer', minHeight: 52 }}>
                  {busy ? 'Redeeming…' : 'Redeem now'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
