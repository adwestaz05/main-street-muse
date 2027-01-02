import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { getRef } from '../lib/ref';
import { TOWNS } from '../lib/towns';
import { isPublished } from '../lib/trust';
import { OwnerKeyCompact } from '../components/OwnerKey';
import { FormChrome, formInput, formLabel } from '../components/SiteChrome';
import { Turnstile } from '../components/Turnstile';
import { submitForm } from '../lib/submit';
import Seo from '../components/Seo';

const input = formInput;
const label = formLabel;

interface BizOption { slug: string; name: string; town: string | null; approved?: boolean | null }

export default function Claim() {
  const router = useRouter();
  const querySlug = typeof router.query.slug === 'string' ? router.query.slug : '';
  const queryTown = typeof router.query.town === 'string' ? router.query.town : '';
  const [options, setOptions] = useState<BizOption[]>([]);
  const [slug, setSlug] = useState('');
  const [plan, setPlan] = useState<'free' | 'premium'>('free');
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

  useEffect(() => { if (querySlug) setSlug(querySlug); }, [querySlug]);

  useEffect(() => {
    supabase.from('businesses').select('slug,name,town,approved').order('name')
      .then(({ data }) => setOptions(((data as BizOption[]) || []).filter((b) => isPublished(b))));
  }, []);

  const selected = options.find((o) => o.slug === slug);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!slug) { setMsg('Please choose your business from the list first.'); return; }
    setSaving(true); setMsg('');
    const payload = {
      business_slug: slug, ...form,
      message: `[${plan === 'free' ? 'Free claim' : 'Premium claim'}] ${form.message}`.trim(),
    };
    const result = await submitForm('claim', { ...payload, ref_code: getRef() }, turnstileToken, async () => {
      let { error } = await supabase.from('business_claims').insert({ ...payload, ref_code: getRef() });
      if (error && /ref_code/.test(error.message || '')) {
        ({ error } = await supabase.from('business_claims').insert(payload));
      }
      return { error };
    });
    setSaving(false);
    if (!result.ok) setMsg('Online claim is not activated yet — please reach out to Main & Muse and mention your shop name.');
    else setMsg(plan === 'free'
      ? 'Claim received ✓ We verify ownership by hand, then send your free listing setup + private edit code. No card, no contract.'
      : 'Claim received ✓ We will verify ownership and send your premium page setup + edit code.');
  }

  return (
    <FormChrome title="Claim your listing" sub="Free listing or Premium page — claim it, verify it's yours, and edit it yourself with a private code.">
      <Seo title="Claim your listing — Main & Muse" description="Claim your Main & Muse business listing." path="/claim/" noindex />
      <Link href={slug ? `/business/${slug}` : '/'} style={{ color: '#1B2A4A', fontSize: 14 }}>← Back</Link>

      <p style={{ color: '#555', lineHeight: 1.55 }}>
        Claiming is free. A free listing keeps your name, hours, phone, and directions in the guide —
        no card, no contract; free while your town is in the guide. Premium turns it into your
        mini-website: story, photos, menu/offerings, and specials.
      </p>
      <form onSubmit={submit}>
        <label style={label}>Your business *
          <select required value={slug} onChange={(e) => setSlug(e.target.value)} style={input} aria-label="Choose your business">
            <option value="">Choose your business…</option>
            {TOWNS.filter((t) => !t.comingSoon).map((t) => {
              const inTown = options.filter((o) => (o.town || 'galena') === t.slug);
              if (!inTown.length) return null;
              return (
                <optgroup key={t.slug} label={`${t.name}, ${t.state}`}>
                  {inTown.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
                </optgroup>
              );
            })}
          </select>
        </label>
        {options.length === 0 && (
          <p style={{ color: '#555', lineHeight: 1.55 }}>Loading businesses… Not listed yet? <Link href={`/add/${queryTown ? `?town=${queryTown}` : ''}`} style={{ color: '#9A4E20', fontWeight: 700 }}>Add your business free</Link>.</p>
        )}
        {selected && <p style={{ color: '#1B2A4A', lineHeight: 1.55 }}>Claiming: <strong>{selected.name}</strong></p>}
        <fieldset style={{ border: '1.5px solid #B9C7D8', borderRadius: 8, padding: '14px 16px', margin: '0 0 16px' }}>
          <legend style={{ fontSize: 15, fontWeight: 700, color: '#1B2A4A', padding: '0 6px' }}>How do you want to claim it?</legend>
          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12, lineHeight: 1.5, cursor: 'pointer' }}>
            <input type="radio" name="plan" checked={plan === 'free'} onChange={() => setPlan('free')} style={{ marginTop: 4, width: 20, height: 20 }} />
            <span><strong>Free listing</strong> — name, hours, phone, directions. No card, no contract.</span>
          </label>
          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', lineHeight: 1.5, cursor: 'pointer' }}>
            <input type="radio" name="plan" checked={plan === 'premium'} onChange={() => setPlan('premium')} style={{ marginTop: 4, width: 20, height: 20 }} />
            <span><strong>Premium page</strong> — your mini-website with story, photos, menu, and specials. <Link href="/pricing" style={{ color: '#9A4E20', fontWeight: 700 }}>See pricing</Link></span>
          </label>
        </fieldset>
        <label style={label}>Your name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={input} /></label>
        <label style={label}>Email *<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} /></label>
        <label style={label}>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={input} /></label>
        <label style={label}>Anything we should know?<textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={input} placeholder="Best way to verify it's your shop, best time to reach me…" /></label>
        <Turnstile onToken={setTurnstileToken} />
        {msg && <p role="status" style={{ color: msg.startsWith('Claim received') ? '#1B2A4A' : '#b00', lineHeight: 1.55 }}>{msg}</p>}
        <button disabled={saving} type="submit" style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', minHeight: 52 }}>
          {saving ? 'Sending…' : plan === 'free' ? 'Claim my free listing' : 'Claim my premium page'}
        </button>
      </form>
      <OwnerKeyCompact />
    </FormChrome>
  );
}
