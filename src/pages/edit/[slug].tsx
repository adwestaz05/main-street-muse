import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FormChrome, formInput, formLabel } from '../../components/SiteChrome';
import { supabase, BUSINESS_COLUMNS, BUSINESS_COLUMNS_EXT } from '../../lib/supabase';
import { THEMES, ACCENTS } from '../../lib/themes';
import { AMENITIES, AmenityIcon } from '../../lib/amenities';
import { normalizeSectionOrder, SECTION_LABELS, SectionKey } from '../../lib/sections';
import { OwnerKeyCompact } from '../../components/OwnerKey';
import { NoIndex } from '../../components/Seo';

type Item = { section: string; name: string; description: string; price: string; photo_url?: string };
const input = formInput;
const label = formLabel;

export default function EditBusiness() {
  const router = useRouter();
  // Hydration-safe: slug resolves after mount (router query, else path).
  const [slug, setSlug] = useState('');
  useEffect(() => {
    const pathSlug = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '');
    setSlug((router.query.slug as string) || (pathSlug !== '[slug]' ? pathSlug : ''));
  }, [router.query.slug]);
  const [name, setName] = useState('');
  const [form, setForm] = useState<any>({});
  const [menu, setMenu] = useState<Item[]>([]);
  const [order, setOrder] = useState<SectionKey[]>(normalizeSectionOrder(null));
  const [photoUrl, setPhotoUrl] = useState('');
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      let { data, error } = await supabase.from('businesses').select(BUSINESS_COLUMNS_EXT).eq('slug', slug).single();
      if (error) ({ data, error } = await supabase.from('businesses').select(BUSINESS_COLUMNS).eq('slug', slug).single());
      if (!data) { setMsg('Business not found.'); return; }
      const dataAny = data as any;
      setName(dataAny.name);
      setForm({ description: dataAny.description || '', story: dataAny.story || '', special: dataAny.special || '', special_photo_url: dataAny.special_photo_url || '',
        hours: dataAny.hours || '', phone: dataAny.phone || '', email: dataAny.email || '', website: dataAny.website || '',
        accessibility_notes: dataAny.accessibility_notes || '', accessible: dataAny.accessible === true,
        coupon_enabled: dataAny.coupon_enabled === true,
        coupon_expires_days: dataAny.coupon_expires_days ?? 7,
        coupon_max_redemptions: dataAny.coupon_max_redemptions ?? '',
        template: dataAny.template || 'arch', accent_color: dataAny.accent_color || '', font_style: dataAny.font_style || '',
        ...Object.fromEntries(AMENITIES.map((a) => [a.key, dataAny[a.key] === true])) });
      setMenu(Array.isArray(dataAny.menu_items) ? dataAny.menu_items : []);
      setOrder(normalizeSectionOrder(dataAny.section_order));
    })();
  }, [slug]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!token.trim()) { setMsg('Enter your owner edit code — it was sent when your premium page was set up.'); return; }
    if (form.website && !/^https:\/\//.test(form.website)) { setMsg('Website must start with https://'); return; }
    if (form.special_photo_url && !/^https:\/\//.test(form.special_photo_url)) { setMsg('Special photo link must start with https://'); return; }
    if (photoUrl && !/^https:\/\//.test(photoUrl)) { setMsg('Photo link must start with https://'); return; }
    setSaving(true); setMsg('');
    if (menu.some((m) => m.photo_url && !/^https:\/\//.test(m.photo_url))) { setMsg('Menu photo links must start with https://'); return; }
    const fields = { ...form, ...(form.email && form.email.trim() ? {} : { email: undefined }), section_order: order, menu_items: menu.filter((m) => m.name.trim()).map((m) => ({ ...m, photo_url: m.photo_url || undefined })), photo_url: photoUrl || null };
    const { data, error } = await supabase.rpc('update_business_page', { p_slug: slug, p_token: token.trim(), p_fields: fields });
    setSaving(false);
    if (error) setMsg('Could not save yet — premium editing may not be activated for this page. Contact Main & Muse.');
    else if (data !== true) setMsg('That edit code did not match this page. Check it and try again.');
    else { setMsg('Saved ✓ Your page is updated.'); setPhotoUrl(''); }
  }

  const setItem = (i: number, k: keyof Item, v: string) => setMenu(menu.map((m, j) => (j === i ? { ...m, [k]: v } : m)));
  const moveSection = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };

  return (
    <FormChrome title={`Edit ${name || 'your page'}`} sub="Premium owners: changes go live when you save.">
      <NoIndex />
      <Link href={slug ? `/business/${slug}` : '/'} style={{ color: '#1B2A4A', fontSize: 14 }}>← View page</Link>
      
      <p style={{ color: '#555' }}>Premium owners: update your story, specials, menu/offerings, and photos. Changes go live when you save.</p>
      <OwnerKeyCompact />
      <form onSubmit={save}>
        <label style={label}>Owner edit code *<input type="password" value={token} onChange={(e) => setToken(e.target.value)} style={input} autoComplete="off" /></label>
        <p style={{ color: '#43536A', fontSize: 14, lineHeight: 1.55, margin: '-4px 0 16px' }}>
          Lost your code? We can’t recover the old one — that’s by design. We’ll verify you and
          issue a new one, and the old one stops working.{' '}
          <Link href="/contact" style={{ color: '#9A4E20', fontWeight: 700 }}>Ask for a new code</Link>.
          We will never ask you for your code.
        </p>
        <label style={label}>Short description<textarea rows={2} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} style={input} /></label>
        <label style={label}>Our story<textarea rows={5} value={form.story || ''} onChange={(e) => setForm({ ...form, story: e.target.value })} style={input} placeholder="Tell visitors who you are, how long you've been on Main Street, what you're known for…" /></label>
        <label style={label}>Today’s special<input value={form.special || ''} onChange={(e) => setForm({ ...form, special: e.target.value })} style={input} placeholder="e.g. 15% off any 2 candles" /></label>
        <label style={label}>Photo for today’s special (optional)
          <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {form.special_photo_url && /^https:\/\//.test(form.special_photo_url) && <img src={form.special_photo_url} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10, flex: '0 0 auto' }} />}
            <input value={form.special_photo_url || ''} onChange={(e) => setForm({ ...form, special_photo_url: e.target.value })} style={input} placeholder="https://… a picture of the special sells it" />
          </span>
        </label>
        <div style={{ border: '1px solid #D5DEE8', borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>Your coupon</h2>
          <p style={{ color: '#555', fontSize: 14, lineHeight: 1.5 }}>
            Visitors get a one-time QR coupon for your special above and show it at your counter.
            You control it:
          </p>
          <label style={{ ...label, fontWeight: 400 }}>
            <input type="checkbox" checked={form.coupon_enabled === true}
              onChange={(e) => setForm({ ...form, coupon_enabled: e.target.checked })} /> Offer a coupon for my special
          </label>
          <label style={label}>Coupon expires after (days)
            <input type="number" min={1} max={90} value={form.coupon_expires_days ?? 7}
              onChange={(e) => setForm({ ...form, coupon_expires_days: e.target.value })} style={{ ...input, maxWidth: 140 }} />
          </label>
          <label style={label}>Max redemptions (blank = unlimited)
            <input type="number" min={1} value={form.coupon_max_redemptions ?? ''} placeholder="Unlimited"
              onChange={(e) => setForm({ ...form, coupon_max_redemptions: e.target.value })} style={{ ...input, maxWidth: 180 }} />
          </label>
        </div>
        <label style={label}>Hours<input value={form.hours || ''} onChange={(e) => setForm({ ...form, hours: e.target.value })} style={input} placeholder="e.g. Mon–Sat 10am–6pm, Sun 11am–4pm" /></label>
        <label style={label}>Phone<input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={input} /></label>
        <label style={label}>Email (private — never shown on your page)<input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} /></label>
        <label style={label}>Website (if you have one)<input value={form.website || ''} onChange={(e) => setForm({ ...form, website: e.target.value })} style={input} placeholder="https://" /></label>
        <label style={{ ...label, fontWeight: 400 }}><input type="checkbox" checked={!!form.accessible} onChange={(e) => setForm({ ...form, accessible: e.target.checked })} /> ♿ Accessible entrance</label>
        <label style={label}>Accessibility notes<textarea rows={2} value={form.accessibility_notes || ''} onChange={(e) => setForm({ ...form, accessibility_notes: e.target.value })} style={input} placeholder="Step-free entry, accessible restroom, parking…" /></label>

        <div style={{ border: '1px solid #D5DEE8', borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>Your design</h2>
          <p style={{ color: '#3D4A5C', fontSize: 14, lineHeight: 1.55 }}>Pick a look, an accent, and a headline style. We will help you avoid matching a same-category neighbor.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: 8 }}>
            {THEMES.map((t) => (
              <button key={t.id} type="button" onClick={() => setForm({ ...form, template: t.id })} aria-pressed={form.template === t.id}
                style={{ textAlign: 'left', background: form.template === t.id ? t.primary : 'white', color: form.template === t.id ? 'white' : t.primary, border: `1.5px solid ${t.primary}`, borderRadius: 12, padding: '10px 12px', cursor: 'pointer', fontFamily: 'inherit' }}>
                <span style={{ display: 'flex', gap: 5, marginBottom: 6 }}>
                  <span style={{ width: 15, height: 15, borderRadius: '50%', background: t.primary, border: '2px solid white' }} />
                  <span style={{ width: 15, height: 15, borderRadius: '50%', background: t.accent, border: '2px solid white' }} />
                </span>
                <strong style={{ display: 'block', fontSize: 14 }}>{t.name}</strong>
                <span style={{ fontSize: 11.5, opacity: 0.85, lineHeight: 1.35, display: 'block', marginTop: 2 }}>{t.blurb}</span>
                <span style={{ fontSize: 11, opacity: 0.75, lineHeight: 1.35, display: 'block', marginTop: 4 }}><strong>Best for:</strong> {t.bestFor}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 800 }}>Accent</span>
            {ACCENTS.map((a) => (
              <button key={a} type="button" aria-label={`Accent ${a}`} onClick={() => setForm({ ...form, accent_color: a })}
                style={{ width: 32, height: 32, borderRadius: '50%', background: a, border: form.accent_color === a ? '3px solid #1B2A4A' : '2px solid white', boxShadow: '0 2px 6px rgba(0,0,0,0.25)', cursor: 'pointer' }} />
            ))}
            <span style={{ fontSize: 13, fontWeight: 800 }}>Headlines</span>
            {['serif', 'sans'].map((f) => (
              <button key={f} type="button" onClick={() => setForm({ ...form, font_style: f })}
                style={{ background: form.font_style === f ? '#1B2A4A' : 'white', color: form.font_style === f ? 'white' : '#1B2A4A', border: '1.5px solid #1B2A4A', borderRadius: 12, padding: '8px 16px', fontWeight: 700, cursor: 'pointer' }}>
                {f === 'serif' ? 'Serif' : 'Sans'}
              </button>
            ))}
          </div>
          <h3 style={{ fontSize: 15, margin: '18px 0 8px' }}>Amenities & features</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {AMENITIES.map((a) => (
              <label key={a.key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, background: form[a.key] ? '#EAF0F7' : 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '9px 11px', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!form[a.key]} onChange={(e) => setForm({ ...form, [a.key]: e.target.checked })} />
                <AmenityIcon amenityKey={a.key} /> {a.label}
              </label>
            ))}
          </div>
        </div>


        <div style={{ border: '1px solid #D5DEE8', borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>Arrange your page</h2>
          <p style={{ color: '#3D4A5C', fontSize: 14, lineHeight: 1.55 }}>Put what matters most first — a restaurant might lead with the menu, a gift shop with today's special. Use the big arrows; visitors see sections top to bottom in this order.</p>
          {order.map((k, i) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#F2F5F8', border: '1px solid #D5DEE8', borderRadius: 12, padding: '8px 10px', marginBottom: 8 }}>
              <span style={{ fontWeight: 800, color: '#5B6B7F', width: 22, textAlign: 'center' }}>{i + 1}</span>
              <strong style={{ flex: 1, fontSize: 16 }}>{SECTION_LABELS[k]}</strong>
              <button type="button" aria-label={`Move ${SECTION_LABELS[k]} up`} disabled={i === 0} onClick={() => moveSection(i, -1)}
                style={{ width: 48, height: 48, borderRadius: 12, border: '1.5px solid #1B2A4A', background: i === 0 ? '#E4EBF2' : 'white', color: '#1B2A4A', fontSize: 22, cursor: i === 0 ? 'default' : 'pointer' }}>↑</button>
              <button type="button" aria-label={`Move ${SECTION_LABELS[k]} down`} disabled={i === order.length - 1} onClick={() => moveSection(i, 1)}
                style={{ width: 48, height: 48, borderRadius: 12, border: '1.5px solid #1B2A4A', background: i === order.length - 1 ? '#E4EBF2' : 'white', color: '#1B2A4A', fontSize: 22, cursor: i === order.length - 1 ? 'default' : 'pointer' }}>↓</button>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: 20 }}>Menu / offerings</h2>
        <p style={{ color: '#3D4A5C', fontSize: 14, lineHeight: 1.55 }}>Add a photo of each dish if you like — visitors see a swipeable row of your food plus a small photo beside each item.</p>
        {menu.map((m, i) => (
          <div key={i} style={{ border: '1px solid #D5DEE8', borderRadius: 10, padding: 10, marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input placeholder="Section (e.g. Favorites)" value={m.section} onChange={(e) => setItem(i, 'section', e.target.value)} style={input} />
              <input placeholder="Price" value={m.price} onChange={(e) => setItem(i, 'price', e.target.value)} style={{ ...input, maxWidth: 110 }} />
            </div>
            <input placeholder="Item name *" value={m.name} onChange={(e) => setItem(i, 'name', e.target.value)} style={input} />
            <input placeholder="Description" value={m.description} onChange={(e) => setItem(i, 'description', e.target.value)} style={input} />
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {m.photo_url && /^https:\/\//.test(m.photo_url) && <img src={m.photo_url} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 10, flex: '0 0 auto' }} />}
              <input placeholder="Dish photo link (optional, https://…)" value={m.photo_url || ''} onChange={(e) => setItem(i, 'photo_url', e.target.value)} style={input} aria-label={`Photo for ${m.name || 'menu item'}`} />
            </div>
            <button type="button" onClick={() => setMenu(menu.filter((_, j) => j !== i))} style={{ marginTop: 6, background: 'none', border: 'none', color: '#b00', cursor: 'pointer' }}>Remove item</button>
          </div>
        ))}
        <button type="button" onClick={() => setMenu([...menu, { section: '', name: '', description: '', price: '' }])}
          style={{ background: 'white', border: '1px solid #1B2A4A', color: '#1B2A4A', padding: '9px 14px', borderRadius: 12, fontWeight: 600, cursor: 'pointer', marginBottom: 16 }}>
          + Add menu item
        </button>

        <label style={label}>Add a photo — up to 6 on your page (paste an https photo link)<input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} style={input} placeholder="https://…" /></label>
        {msg && <p style={{ color: msg.startsWith('Saved') ? '#1B2A4A' : '#b00' }}>{msg}</p>}
        <button disabled={saving} type="submit" style={{ background: '#1B2A4A', color: 'white', border: 'none', padding: '13px 22px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>
          {saving ? 'Saving…' : 'Save my page'}
        </button>
      </form>
    </FormChrome>
  );
}
