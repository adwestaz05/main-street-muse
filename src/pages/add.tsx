import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';

export default function AddBusiness() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    category: 'Shopping',
    special: '',
    description: '',
    lat: '42.4167',
    lng: '-90.4269',
    accessible: '',
    hours: '',
    accessibility_notes: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const slug = slugify(form.name) || 'business-' + Date.now();
    const accessible = form.accessible === 'yes' ? true : form.accessible === 'no' ? false : null;

    const { data: inserted, error: err } = await supabase
      .from('businesses')
      .insert({
        slug,
        name: form.name,
        description: form.description || null,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        category: form.category,
        special: form.special || null,
        accessible,
        hours: form.hours || null,
        accessibility_notes: form.accessibility_notes || null,
      })
      .select('id')
      .single();

    if (err || !inserted) {
      setSaving(false);
      setError(err?.message || 'Could not save business');
      return;
    }

    if (file) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${inserted.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('business-photos').upload(path, file);
      if (!upErr) {
        const { data: pub } = supabase.storage.from('business-photos').getPublicUrl(path);
        await supabase.from('business_photos').insert({
          business_id: inserted.id,
          url: pub.publicUrl,
          is_primary: true,
        });
      }
    }

    setSaving(false);
    router.push('/');
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <Link href="/" style={{ color: '#1E4A3C', fontSize: 14 }}>← Back to map</Link>
      <h1 style={{ fontSize: 24, margin: '12px 0' }}>Add a business</h1>
      <p style={{ color: '#555', fontSize: 14, marginBottom: 16 }}>
        List a Galena business. Coordinates default to Main Street center — adjust if needed.
      </p>
      <form onSubmit={submit}>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Name *<br />
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Category<br />
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }}>
            <option>Shopping</option>
            <option>Restaurant</option>
            <option>Cafe</option>
            <option>Winery</option>
            <option>Other</option>
          </select>
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Today’s special<br />
          <input value={form.special} onChange={e => setForm({ ...form, special: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Description<br />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Hours<br />
          <input value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} placeholder="e.g. 10am – 6pm" style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <label style={{ flex: 1 }}>
            Latitude<br />
            <input value={form.lat} onChange={e => setForm({ ...form, lat: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
          </label>
          <label style={{ flex: 1 }}>
            Longitude<br />
            <input value={form.lng} onChange={e => setForm({ ...form, lng: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
          </label>
        </div>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Accessible entrance?<br />
          <select value={form.accessible} onChange={e => setForm({ ...form, accessible: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }}>
            <option value="">Not reported</option>
            <option value="yes">Yes</option>
            <option value="no">Limited / No</option>
          </select>
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Accessibility notes<br />
          <textarea value={form.accessibility_notes} onChange={e => setForm({ ...form, accessibility_notes: e.target.value })} rows={2} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 16 }}>
          Storefront photo<br />
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} style={{ marginTop: 4 }} />
        </label>
        {error && <p style={{ color: 'crimson', fontSize: 14 }}>{error}</p>}
        <button disabled={saving} type="submit" style={{ background: '#1E4A3C', color: 'white', border: 'none', padding: '12px 20px', borderRadius: 8, cursor: 'pointer' }}>
          {saving ? 'Saving…' : 'Add to map'}
        </button>
      </form>
    </div>
  );
}
