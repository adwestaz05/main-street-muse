import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';

const AMENITIES = [
  { key: 'accessible', label: 'Accessible entrance' },
  { key: 'family_friendly', label: 'Family / kid friendly' },
  { key: 'vegetarian', label: 'Vegetarian options' },
  { key: 'gluten_free', label: 'Gluten free options' },
  { key: 'alcohol', label: 'Serves alcohol' },
  { key: 'happy_hour', label: 'Happy hour' },
  { key: 'music', label: 'Live music' },
  { key: 'dancing', label: 'Dancing' },
];

export default function AddBusiness() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    category: 'Shopping',
    special: '',
    description: '',
    lat: '42.4167',
    lng: '-90.4269',
    hours: '',
    phone: '',
    email: '',
    website: '',
    accessibility_notes: '',
  });
  const [amenities, setAmenities] = useState<Record<string, boolean>>({});
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function toggleAmenity(key: string) {
    setAmenities(prev => ({ ...prev, [key]: !prev[key] }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const lat = parseFloat(form.lat);
    const lng = parseFloat(form.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setSaving(false); setError('Latitude/longitude look invalid — check the pin location.'); return;
    }
    let website: string | null = null;
    if (form.website.trim()) {
      try {
        const u = new URL(form.website.trim());
        if (u.protocol !== 'https:') throw new Error('https only');
        website = u.href;
      } catch { setSaving(false); setError('Website must be a full https:// address.'); return; }
    }
    const slug = slugify(form.name) || 'business-' + Date.now();
    const payload: any = {
      slug,
      name: form.name,
      description: form.description || null,
      lat,
      lng,
      category: form.category,
      special: form.special || null,
      hours: form.hours || null,
      phone: form.phone || null,
      email: form.email || null,
      website,
      accessibility_notes: form.accessibility_notes || null,
    };
    AMENITIES.forEach(a => {
      payload[a.key] = !!amenities[a.key];
    });

    const newId = crypto.randomUUID();
    payload.id = newId;
    const { error: err } = await supabase.from('businesses').insert(payload);

    if (err) {
      setSaving(false);
      setError(err.code === '23505' ? 'A business with that name is already listed.' : 'Could not save business — please try again.');
      return;
    }
    const inserted = { id: newId };

    if (file) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${inserted.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('business-photos').upload(path, file);
      if (upErr) {
        setSaving(false);
        setError('Business saved, but the photo upload failed. It will appear after review; you can add the photo later.');
        return;
      }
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
        <label style={{ display: 'block', marginBottom: 12 }}>
          Phone<br />
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Email<br />
          <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          Website<br />
          <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://" style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }} />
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
        <div style={{ marginBottom: 12 }}>
          <strong>Amenities</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            {AMENITIES.map(a => (
              <label key={a.key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14 }}>
                <input type="checkbox" checked={!!amenities[a.key]} onChange={() => toggleAmenity(a.key)} />
                {a.label}
              </label>
            ))}
          </div>
        </div>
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
