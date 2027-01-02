import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Link from 'next/link';
import Seo from '../components/Seo';

const input: React.CSSProperties = { width: '100%', padding: 9, borderRadius: 8, border: '1px solid #ccc', marginTop: 4, boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', marginBottom: 12, fontSize: 14, fontWeight: 600 };

export default function Admin() {
  const [form, setForm] = useState({ token: '', slug: '', ownerEmail: '' });
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<any[] | null>(null);
  useEffect(() => {
    supabase.rpc('coupon_stats', { p_town: null }).then(({ data, error }) => setStats(error ? [] : data));
  }, []);

  async function approve(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setResult('');
    try {
      const r = await fetch('/api/approve-claim', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-token': form.token },
        body: JSON.stringify({ slug: form.slug.trim(), ownerEmail: form.ownerEmail.trim() }),
      });
      const d = await r.json();
      if (!r.ok) setResult(`Failed: ${d.error || r.status}`);
      else setResult(`Premium activated for ${d.slug}. Edit code: ${d.editCode} ${d.emailed ? '(emailed to owner ✓)' : '(email not configured — send the code to the owner yourself)'}`);
    } catch { setResult('Network error — is the admin function deployed?'); }
    setBusy(false);
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: 16 }}>
      <Seo title="Admin — Main & Muse" description="Main & Muse admin." path="/admin/" noindex />
      <Link href="/map/" style={{ color: '#1B2A4A', fontSize: 14 }}>← Map</Link>
      <h1 style={{ fontSize: 26 }}>Approve a premium claim</h1>
      <p style={{ color: '#555', lineHeight: 1.55 }}>
        After verifying the owner (check the claim in Supabase → business_claims), enter the shop slug and
        owner email. The edit code is generated automatically, the page goes premium, and the code is emailed
        to the owner when email is configured.
      </p>
      <form onSubmit={approve}>
        <label style={label}>Admin token *<input type="password" required value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })} style={input} autoComplete="off" /></label>
        <label style={label}>Business slug *<input required placeholder="e.g. galena-candle-and-bath-co" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} style={input} /></label>
        <label style={label}>Owner email *<input required type="email" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} style={input} /></label>
        {result && <p style={{ background: '#E4EBF2', borderRadius: 10, padding: 12, lineHeight: 1.5 }}>{result}</p>}
        <button disabled={busy} type="submit" style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>
          {busy ? 'Activating…' : 'Activate premium + generate edit code'}
        </button>
      </form>
      <h2 style={{ fontSize: 20, marginTop: 32 }}>Coupon redemptions</h2>
      {stats === null && <p style={{ color: '#555' }}>Loading…</p>}
      {stats !== null && stats.length === 0 && <p style={{ color: '#555' }}>Redemption counts are private (service-role only) — check Supabase or the owner report.</p>}
      {stats !== null && stats.length > 0 && (
        <div>
          <p style={{ color: '#555' }}>
            Total: <strong>{stats.reduce((a, r) => a + Number(r.redeemed), 0)} redeemed</strong> of{' '}
            {stats.reduce((a, r) => a + Number(r.issued), 0)} issued — your foot-traffic proof for shops and the chamber.
          </p>
          {stats.map((r) => (
            <div key={r.slug} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #eee' }}>
              <span>{r.business}</span>
              <span><strong>{r.redeemed}</strong> redeemed · {r.issued} issued</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
