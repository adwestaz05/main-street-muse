import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { getRef } from '../lib/ref';
import { OwnerKeyCompact } from '../components/OwnerKey';

const input: React.CSSProperties = { width: '100%', padding: 9, borderRadius: 8, border: '1px solid #ccc', marginTop: 4, boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', marginBottom: 12, fontSize: 14, fontWeight: 600 };

export default function Claim() {
  const router = useRouter();
  const slug = typeof router.query.slug === 'string' ? router.query.slug : '';
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setMsg('');
    let { error } = await supabase.from('business_claims').insert({ business_slug: slug, ...form, ref_code: getRef() });
    if (error && /ref_code/.test(error.message || '')) {
      // Pre-migration database: retry without ref_code
      ({ error } = await supabase.from('business_claims').insert({ business_slug: slug, ...form }));
    }
    setSaving(false);
    if (error) setMsg('Online claim is not activated yet — please reach out to Main & Muse and mention your shop name.');
    else setMsg('Claim received ✓ We will verify ownership and send your premium page setup + edit code.');
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: 16 }}>
      <Link href={slug ? `/business/${slug}` : '/'} style={{ color: '#1B2A4A', fontSize: 14 }}>← Back</Link>
      <h1 style={{ fontSize: 26 }}>Claim your premium page</h1>
      <p style={{ color: '#555', lineHeight: 1.55 }}>
        No website? Your Main & Muse premium page is your mini-website: story, photos, menu/offerings,
        specials, hours, directions — and you edit it yourself with a private code.
        {slug && <> Claiming: <strong>{slug.replace(/-/g, ' ')}</strong></>}
      </p>
      <form onSubmit={submit}>
        <label style={label}>Your name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={input} /></label>
        <label style={label}>Email *<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} /></label>
        <label style={label}>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={input} /></label>
        <label style={label}>Anything we should know?<textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={input} placeholder="No website, want menu + photos, best time to reach me…" /></label>
        {msg && <p style={{ color: msg.startsWith('Claim received') ? '#1B2A4A' : '#b00' }}>{msg}</p>}
        <button disabled={saving} type="submit" style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '13px 22px', borderRadius: 24, fontWeight: 700, cursor: 'pointer' }}>
          {saving ? 'Sending…' : 'Claim my page'}
        </button>
      </form>
      <OwnerKeyCompact />
    </div>
  );
}
