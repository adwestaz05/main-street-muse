import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FormChrome, formInput, formLabel } from '../components/SiteChrome';
import { Turnstile } from '../components/Turnstile';
import { supabase } from '../lib/supabase';
import { TRADES } from '../lib/services';
import { TOWNS, getTown, validTownSlugFromUrl } from '../lib/towns';
import { AMENITIES } from '../lib/amenities';
import { getRef } from '../lib/ref';
import { submitForm } from '../lib/submit';
import Seo from '../components/Seo';

const input = formInput;
const label = formLabel;

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Accept "example.com", "www.example.com/path", "http://…" — store https.
function normalizeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!u.hostname.includes('.') || /\s/.test(u.hostname)) return null;
    u.protocol = 'https:';
    return u.href;
  } catch { return null; }
}

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = Math.PI / 180;
  const h = Math.sin(((bLat - aLat) * rad) / 2) ** 2
    + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// Free geocoder (OpenStreetMap Nominatim), biased to the chosen town.
// Returns null on any failure — the listing still submits unapproved
// with its street address and null coords for manual placement in review.
async function geocode(address: string, townSlug: string): Promise<{ lat: number; lng: number } | null> {
  const town = getTown(townSlug);
  const q = `${address}, ${town.name}, ${town.state}`;
  const viewbox = [town.center.lng - 0.6, town.center.lat + 0.45, town.center.lng + 0.6, town.center.lat - 0.45].join(',');
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&viewbox=${viewbox}&q=${encodeURIComponent(q)}`,
      { headers: { accept: 'application/json' } },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const lat = parseFloat(rows?.[0]?.lat);
    const lng = parseFloat(rows?.[0]?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    // A match in the wrong town/state is worse than no pin.
    if (distanceKm(lat, lng, town.center.lat, town.center.lng) > 60) return null;
    return { lat, lng };
  } catch { return null; }
}

export default function AddBusiness() {
  // Blank picker (Section C-14): preselect only from a valid ?town= link,
  // never from localStorage/default. Resolved after mount (hydration-safe).
  const [townSlug, setTownSlug] = useState('');
  useEffect(() => { setTownSlug(validTownSlugFromUrl() || ''); }, []);
  const town = townSlug ? getTown(townSlug) : null;

  const [listingType, setListingType] = useState<'storefront' | 'service'>('storefront');
  const [form, setForm] = useState({
    name: '', category: 'Shopping', special: '', description: '', address: '',
    hours: '', phone: '', email: '', website: '', accessibility_notes: '', service_area: '',
  });
  const [amenities, setAmenities] = useState<Record<string, boolean>>({});
  const [file, setFile] = useState<File | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<null | { name: string; townName: string; geocodeFailed: boolean; photoFailed: boolean }>(null);

  function toggleAmenity(key: string) {
    setAmenities(prev => ({ ...prev, [key]: !prev[key] }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!town) { setError('Please choose your town first.'); return; }
    const isSvc = listingType === 'service';
    if (!form.name.trim()) { setError('Please add your business name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please add a valid email — it stays private and is only used to verify your listing.'); return;
    }
    if (!isSvc && !form.address.trim()) { setError('Please add your street address so we can pin you on the map.'); return; }
    if (isSvc && !form.phone.trim()) {
      setError('Service providers need a phone number so customers can reach you.'); return;
    }
    let website: string | null = null;
    if (form.website.trim()) {
      website = normalizeWebsite(form.website);
      if (!website) { setError('That website address looks off — try something like yourshop.com'); return; }
    }
    if (file && (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024)) {
      setError('Photo must be an image under 10 MB.'); return;
    }

    setSaving(true);
    const coords = isSvc ? null : await geocode(form.address.trim(), town.slug);
    const address = isSvc ? null
      : (form.address.toLowerCase().includes(town.name.toLowerCase())
        ? form.address.trim()
        : `${form.address.trim()}, ${town.name}, ${town.state}`);
    const baseSlug = slugify(form.name) || 'business';
    const slug = baseSlug.endsWith(`-${town.slug}`) ? baseSlug : `${baseSlug}-${town.slug}`;
    const payload: any = {
      id: crypto.randomUUID(),
      slug,
      name: form.name.trim(),
      description: form.description || null,
      address,
      lat: coords ? coords.lat : null,
      lng: coords ? coords.lng : null,
      category: form.category,
      special: form.special || null,
      hours: form.hours || null,
      phone: form.phone || null,
      // Private contact email: owner_email is never selected for public
      // pages (see BUSINESS_COLUMNS) and never displayed.
      owner_email: form.email.trim(),
      website,
      accessibility_notes: form.accessibility_notes || null,
      listing_type: listingType,
      service_area: isSvc ? (form.service_area || null) : null,
      town: town.slug,
      ref_code: getRef(),
    };
    AMENITIES.forEach(a => { payload[a.key] = !!amenities[a.key]; });

    const result = await submitForm('add', payload, turnstileToken, async () => {
      // Fallback only when /api/submit is unreachable (local preview).
      // No legacy retry that drops town/owner_email: a failed insert is
      // reported honestly instead of silently mis-filing the listing.
      const { error: err } = await supabase.from('businesses').insert({ ...payload, approved: false });
      return { error: err };
    });

    if (!result.ok) {
      setSaving(false);
      setError(result.code === '23505'
        ? `A business with that name is already listed in ${town.name} — try claiming it instead.`
        : 'Could not save your business — please check your details and try again.');
      return;
    }

    let photoFailed = false;
    if (file) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${payload.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('business-photos').upload(path, file);
      if (upErr) {
        photoFailed = true;
      } else {
        const { data: pub } = supabase.storage.from('business-photos').getPublicUrl(path);
        const photoRow: any = {
          business_id: payload.id,
          url: pub.publicUrl,
          is_primary: true,
          // Provenance columns exist (Section A migration); owner-supplied
          // wording mirrors update_business_page().
          photo_source: 'Owner supplied via /add form',
          photo_credit: payload.name,
          photo_license: 'Owner supplied — permission on file',
        };
        let { error: photoErr } = await supabase.from('business_photos').insert(photoRow);
        if (photoErr && /photo_(source|credit|license)/.test(photoErr.message || '')) {
          const { photo_source, photo_credit, photo_license, ...legacy } = photoRow;
          ({ error: photoErr } = await supabase.from('business_photos').insert(legacy));
        }
        if (photoErr) photoFailed = true;
      }
    }

    setSaving(false);
    setDone({ name: payload.name, townName: `${town.name}, ${town.state}`, geocodeFailed: !isSvc && !coords, photoFailed });
  }

  if (done) {
    return (
      <FormChrome title="You're in — thank you!" sub="Your free listing was received.">
        <div role="status" style={{ lineHeight: 1.65, color: '#2E3440' }}>
          <p><strong>{done.name}</strong> ({done.townName}) is in our review queue. A person checks every
            listing by hand, so it will appear in the guide after review — usually within two business days.
            We&apos;ll use your private email only if we need to verify anything.</p>
          {done.geocodeFailed && (
            <p>We couldn&apos;t place your street address on the map automatically, so we saved the address
              exactly as you typed it and will place your pin during review.</p>
          )}
          {done.photoFailed && (
            <p>Your listing saved, but the photo didn&apos;t upload. No problem — you can add it later,
              or reply to our verification email with the photo attached.</p>
          )}
          <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
            <Link href={townSlug ? `/map/?town=${townSlug}` : '/map'} style={{ background: '#1B2A4A', color: 'white', textDecoration: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 800 }}>See the town map</Link>
            <button type="button" onClick={() => { setDone(null); setFile(null); setForm({ name: '', category: listingType === 'service' ? 'Plumber' : 'Shopping', special: '', description: '', address: '', hours: '', phone: '', email: '', website: '', accessibility_notes: '', service_area: '' }); }}
              style={{ background: 'white', color: '#1B2A4A', border: '1.5px solid #1B2A4A', padding: '13px 22px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
              Add another business
            </button>
          </p>
        </div>
      </FormChrome>
    );
  }

  return (
    <FormChrome title={town ? `Add a business in ${town.name}` : 'Add your business'} sub="Free listing — your photo pin on the town map.">
      <Seo title="Add your business — Main & Muse" description="List your shop or service free on Main & Muse." path="/add/" noindex />
      <Link href={town ? `/map/?town=${town.slug}` : '/'} style={{ color: '#1B2A4A', fontSize: 14 }}>← Back</Link>

      <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
        {([['storefront', 'Storefront on the map'], ['service', 'Service provider']] as const).map(([v, t]) => (
          <button key={v} type="button" onClick={() => { setListingType(v); setForm({ ...form, category: v === 'service' ? 'Plumber' : 'Shopping' }); }}
            style={{ flex: 1, padding: '12px 8px', borderRadius: 14, fontWeight: 700, cursor: 'pointer', minHeight: 52,
              background: listingType === v ? '#1B2A4A' : 'white', color: listingType === v ? 'white' : '#1B2A4A',
              border: '1.5px solid #1B2A4A' }}>
            {t}
          </button>
        ))}
      </div>
      {listingType === 'service' && (
        <p style={{ color: '#555', fontSize: 14, lineHeight: 1.55, marginTop: -6 }}>
          No storefront? No problem. Service providers list in the local services directory
          with call/text buttons — just tell us your trade and the area you cover.
        </p>
      )}
      <form onSubmit={submit}>
        <label style={label}>Your town *
          <select required value={townSlug} onChange={e => setTownSlug(e.target.value)} style={input} aria-label="Choose your town">
            <option value="">Choose your town…</option>
            {TOWNS.filter(t => !t.comingSoon).map(t => (
              <option key={t.slug} value={t.slug}>{t.name}, {t.state}{t.showcase ? ' — showcase town' : ''}</option>
            ))}
          </select>
        </label>
        <label style={label}>Business name *
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} autoComplete="organization" />
        </label>
        <label style={label}>Category
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={input}>
            {listingType === 'service'
              ? TRADES.map((t) => <option key={t.category}>{t.category}</option>)
              : ['Shopping', 'Antiques', 'Boutique / Clothing', 'Bookstore', 'Gallery / Art', 'Restaurant', 'Cafe', 'Bakery / Dessert', 'Ice Cream / Sweets', 'Winery', 'Brewery / Distillery', 'Bar', 'Farmers Market', 'Grocery / Market', 'Spa / Wellness', 'Salon / Barber', 'Fitness / Yoga', 'Tours & Experiences', 'Ghost Tours', 'Theatre / Plays', 'Cinema', 'Museum', 'Live Music', 'Lodging', 'Hotel', 'Inn / Bed & Breakfast', 'Wedding / Event Venue', 'Rentals (bikes, kayaks)', 'Garden / Nursery', 'Hardware / Home', 'Pharmacy', 'Church', 'Other'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        {listingType === 'storefront' && (
          <label style={label}>Street address *
            <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder={town ? `e.g. 123 Main St, ${town.name}` : 'e.g. 123 Main St'} style={input} autoComplete="street-address" />
            <span style={{ display: 'block', fontWeight: 400, fontSize: 13.5, color: '#5B6B7F', marginTop: 5 }}>
              We turn this into your map pin for you — no coordinates needed.
            </span>
          </label>
        )}
        {listingType === 'service' && (
          <label style={label}>Area you serve
            <input value={form.service_area} onChange={e => setForm({ ...form, service_area: e.target.value })}
              placeholder={town ? `e.g. ${town.name} + 20 miles` : 'e.g. Your town + 20 miles'} style={input} />
          </label>
        )}
        <label style={label}>Today’s special
          <input value={form.special} onChange={e => setForm({ ...form, special: e.target.value })} style={input} />
        </label>
        <label style={label}>Description
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} style={input} />
        </label>
        <label style={label}>Hours
          <input value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} placeholder="e.g. 10am – 6pm" style={input} />
        </label>
        <label style={label}>Phone{listingType === 'service' ? ' *' : ''}
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} style={input} autoComplete="tel" inputMode="tel" />
        </label>
        <label style={label}>Your email (private — never shown on your listing) *
          <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={input} autoComplete="email" />
          <span style={{ display: 'block', fontWeight: 400, fontSize: 13.5, color: '#5B6B7F', marginTop: 5 }}>
            Only used to verify your listing and send your edit code. It is not displayed anywhere.
          </span>
        </label>
        <label style={label}>Website
          <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="yourshop.com" style={input} autoComplete="url" inputMode="url" />
        </label>
        <div style={{ marginBottom: 16 }}>
          <strong style={{ color: '#1B2A4A', fontSize: 15 }}>Amenities</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
            {AMENITIES.map(a => (
              <label key={a.key} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, minHeight: 32 }}>
                <input type="checkbox" checked={!!amenities[a.key]} onChange={() => toggleAmenity(a.key)} style={{ width: 18, height: 18 }} />
                {a.label}
              </label>
            ))}
          </div>
        </div>
        <label style={label}>Accessibility notes
          <textarea value={form.accessibility_notes} onChange={e => setForm({ ...form, accessibility_notes: e.target.value })} rows={2} style={input} />
        </label>
        <label style={label}>Photo (storefront, truck, or your work)
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} style={{ display: 'block', marginTop: 8 }} />
          <span style={{ display: 'block', fontWeight: 400, fontSize: 13.5, color: '#5B6B7F', marginTop: 5 }}>
            By uploading, you confirm this is your photo or you have permission to use it.
          </span>
        </label>
        <Turnstile onToken={setTurnstileToken} />
        {error && <p role="alert" style={{ color: '#b00', fontSize: 14.5, lineHeight: 1.55 }}>{error}</p>}
        <button disabled={saving} type="submit" style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '14px 24px', borderRadius: 12, fontWeight: 800, cursor: 'pointer', minHeight: 52, width: '100%' }}>
          {saving ? 'Saving…' : listingType === 'service' ? 'List my service' : 'Add to map'}
        </button>
      </form>
    </FormChrome>
  );
}
