import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import QRCode from 'qrcode';
import { isService, tradeIcon } from '../../lib/services';
import { getTheme } from '../../lib/themes';
import { AMENITIES, AmenityIcon } from '../../lib/amenities';
import { normalizeSectionOrder, safePhoto, SectionKey } from '../../lib/sections';
import { trackPageView } from '../../lib/track';

const SAMPLE_MENU = [
  { section: 'Favorites', name: 'House Special', description: 'Your signature item, described in your words.', price: '$12', photo_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
  { section: 'Favorites', name: 'Seasonal Offering', description: 'Rotate specials whenever you like — you edit this page.', price: '$9', photo_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400' },
  { section: 'More', name: 'Gift Cards & Merch', description: 'List products, services, or experiences here.', price: 'From $25' },
];

export default function BusinessPage() {
  const router = useRouter();
  const pathSlug = typeof window !== 'undefined' ? decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '') : '';
  const slug = (router.query.slug as string) || (pathSlug !== '[slug]' ? pathSlug : '');
  const { preview } = router.query;
  const [biz, setBiz] = useState<any>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState<{ code: string; qr: string; expires_at: string } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [shared, setShared] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewForm, setReviewForm] = useState({ name: '', stars: 5, text: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data, error } = await supabase.from('businesses').select('*').eq('slug', slug).single();
      if (error || !data || data.approved === false) { setBiz(null); setLoading(false); return; }
      trackPageView('business', data.slug, data.town || 'galena');
      const { data: rows } = await supabase.from('business_photos').select('url,is_primary').eq('business_id', data.id);
      const urls = (rows || []).filter((r: any) => /^https:\/\//.test(r.url || ''))
        .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary)).map((r: any) => r.url);
      setPhotos(urls.slice(0, 6));
      const { data: revs } = await supabase.from('business_reviews').select('name,stars,text,created_at')
        .eq('business_id', data.id).eq('approved', true).order('created_at', { ascending: false }).limit(20);
      setReviews(revs || []);
      setBiz(data);
      setLoading(false);
      try {
        const saved = JSON.parse(localStorage.getItem(`msm-coupon-${data.slug}`) || 'null');
        if (saved && new Date(saved.expires_at) > new Date()) setCoupon(saved);
      } catch { /* ignore */ }
    })();
  }, [slug]);

  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;
  if (!biz) return (<div style={{ padding: 24 }}><p>Business not found.</p><Link href="/">← Back to map</Link></div>);

  const premium = biz.tier === 'premium' || preview === 'premium';
  const hero = photos[0];
  const menu = Array.isArray(biz.menu_items) && biz.menu_items.length ? biz.menu_items : (preview === 'premium' ? SAMPLE_MENU : []);
  const sections: string[] = Array.from(new Set<string>(menu.map((m: any) => m.section || 'Menu')));
  const website = biz.website && /^https:\/\//.test(biz.website) ? biz.website : null;
  const accessLabel = biz.accessible === true ? '♿ Accessible entrance' : biz.accessible === false ? 'Limited access' : 'Accessibility not reported';
  const theme = getTheme((router.query.theme as string) || biz.template, biz.accent_color, biz.font_style);
  const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: theme.primary, color: 'white', textDecoration: 'none', padding: '11px 18px', borderRadius: theme.radius, fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44, boxSizing: 'border-box' };
  const card: React.CSSProperties = { background: theme.card, border: '1px solid #D5DEE8', borderRadius: Math.min(theme.radius, 18), padding: 18, marginBottom: 14, color: theme.ink };

  const avgStars = reviews.length ? reviews.reduce((a, r) => a + r.stars, 0) / reviews.length : null;
  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('business_reviews').insert({
      business_id: biz.id, name: reviewForm.name.trim(), stars: reviewForm.stars, text: reviewForm.text.trim(),
    });
    if (error) setReviewMsg('Reviews are not activated yet — check back soon.');
    else { setReviewMsg('Thanks! Your review will appear after a quick check.'); setReviewForm({ name: '', stars: 5, text: '' }); }
  }
  async function getCoupon() {
    setCouponMsg('');
    const { data, error } = await supabase.rpc('issue_coupon', { p_slug: biz.slug });
    if (error || !data || data.error) {
      setCouponMsg(error ? 'Coupons are not activated yet — check back soon.'
        : data.error === 'sold_out' ? 'This coupon has reached its limit — check back for the next special!'
        : data.error === 'coupon_off' ? 'This shop is not offering a coupon right now.'
        : 'No coupon available for this special.');
      return;
    }
    const qr = await QRCode.toDataURL(`${window.location.origin}/redeem?code=${encodeURIComponent(data.code)}`, { width: 260, margin: 1 });
    const c = { code: data.code, qr, expires_at: data.expires_at };
    setCoupon(c);
    try { localStorage.setItem(`msm-coupon-${biz.slug}`, JSON.stringify(c)); } catch { /* ignore */ }
  }
  async function share() {
    const url = window.location.href.split('?')[0];
    try {
      if (navigator.share) await navigator.share({ title: biz.name, url });
      else { await navigator.clipboard.writeText(url); setShared(true); }
    } catch { /* user cancelled */ }
  }

  const sectionBlocks: Record<SectionKey, React.ReactNode> = {
    special: biz.special ? (
      <div key="special" style={{ ...card, borderTop: `4px solid ${theme.accent}`, color: theme.ink, overflow: 'hidden' }}>
        {safePhoto(biz.special_photo_url) && (
          <img src={safePhoto(biz.special_photo_url)!} alt={`Today's special at ${biz.name}`} loading="lazy"
            style={{ width: 'calc(100% + 36px)', height: 200, objectFit: 'cover', display: 'block', margin: '-18px -18px 14px' }} />
        )}
        <strong>Today’s special:</strong> {biz.special}
        {!coupon && biz.coupon_enabled !== false && (
          <div style={{ marginTop: 10 }}>
            <button type="button" onClick={getCoupon} style={{ ...btn, background: theme.accent, color: theme.dark && !biz.accent_color ? '#241A33' : 'white' }}>
              🎟️ Get my coupon code
            </button>
            <p style={{ fontSize: 13, color: '#3D4A5C', margin: '8px 0 0', lineHeight: 1.5 }}>Tap to get your one-time QR code — show it at the counter, staff scans or types it. No account, no app.</p>
            {couponMsg && <p style={{ fontSize: 14, margin: '8px 0 0' }}>{couponMsg}</p>}
          </div>
        )}
        {coupon && (
          <div style={{ marginTop: 12, background: 'white', borderRadius: 14, padding: 16, textAlign: 'center', color: '#222' }}>
            <img src={coupon.qr} alt={`Coupon QR code ${coupon.code}`} width={220} height={220} style={{ maxWidth: '100%' }} />
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 3 }}>{coupon.code}</div>
            <p style={{ color: '#555', fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>
              Show this at {biz.name} — staff scans the QR (or types the code) to redeem.
              One use only · expires {new Date(coupon.expires_at).toLocaleDateString([], { dateStyle: 'medium' })}.
            </p>
          </div>
        )}
      </div>
    ) : null,
    story: (
      <div key="story" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20 }}>{premium ? 'Our story' : 'About'}</h2>
        <p style={{ color: '#444', lineHeight: 1.55 }}>{biz.story || biz.description || 'No description yet.'}</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {AMENITIES.filter((a) => biz[a.key] === true).map((a) => (
            <span key={a.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: theme.bg, color: theme.primary, border: `1px solid ${theme.accent}`, borderRadius: 16, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>
              <AmenityIcon amenityKey={a.key} /> {a.label}
            </span>
          ))}
        </div>
      </div>
    ),
    hours: (
      <div key="hours" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20 }}>Hours & contact</h2>
        <p><strong>Hours:</strong> {biz.hours || 'Not listed'}</p>
        {biz.address && <p><strong>Find us:</strong> {biz.address}</p>}
        {biz.phone && <p><strong>Phone:</strong> <a href={`tel:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={{ color: theme.primary }}>{biz.phone}</a></p>}
        <p><strong>Accessibility:</strong> {accessLabel}</p>
        {biz.accessibility_notes && <p style={{ color: '#555', fontSize: 14 }}>{biz.accessibility_notes}</p>}
      </div>
    ),
    menu: premium && menu.length > 0 ? (
      <div key="menu" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20 }}>{['Restaurant', 'Cafe', 'Winery'].includes(biz.category) ? 'Menu' : isService(biz) ? 'Services' : 'Offerings'}</h2>
        {sections.map((sec: string) => {
          const items = menu.filter((m: any) => (m.section || 'Menu') === sec);
          const dishPhotos = items.filter((m: any) => safePhoto(m.photo_url));
          return (
            <div key={sec}>
              <h3 style={{ color: '#9A4E20', marginBottom: 4 }}>{sec}</h3>
              {dishPhotos.length > 0 && (
                <div aria-label={`${sec} photos`} style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 8, WebkitOverflowScrolling: 'touch' }}>
                  {dishPhotos.map((m: any, i: number) => (
                    <figure key={i} style={{ margin: 0, flex: '0 0 auto', scrollSnapAlign: 'start', width: 150 }}>
                      <img src={safePhoto(m.photo_url)!} alt={m.name} loading="lazy" style={{ width: 150, height: 110, objectFit: 'cover', borderRadius: 10, display: 'block' }} />
                      <figcaption style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>{m.name}{m.price ? ` · ${m.price}` : ''}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {items.map((m: any, i: number) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '8px 0', borderTop: '1px solid #E8EEF4' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    {safePhoto(m.photo_url) && <img src={safePhoto(m.photo_url)!} alt="" loading="lazy" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10, flex: '0 0 auto' }} />}
                    <div><strong>{m.name}</strong>{m.description && <div style={{ color: '#666', fontSize: 14 }}>{m.description}</div>}</div>
                  </div>
                  {m.price && <div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{m.price}</div>}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    ) : null,
    gallery: premium && photos.length > 1 ? (
      <div key="gallery" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20, fontFamily: theme.headlineFont, color: theme.primary, textAlign: theme.align }}>Photos</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 8 }}>
          {photos.map((u) => <img key={u} src={u} alt={biz.name} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 10 }} />)}
        </div>
      </div>
    ) : null,
    reviews: (
      <div key="reviews" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20 }}>Reviews{avgStars ? ` ★ ${avgStars.toFixed(1)}` : ''}</h2>
        {reviews.length === 0 && <p style={{ color: '#666' }}>No reviews yet — be the first.</p>}
        {reviews.map((r, i) => (
          <div key={i} style={{ padding: '9px 0', borderTop: '1px solid #E8EEF4' }}>
            <div>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)} <strong>{r.name}</strong></div>
            <p style={{ color: '#444', margin: '4px 0', lineHeight: 1.55 }}>{r.text}</p>
          </div>
        ))}
        <form onSubmit={submitReview} style={{ marginTop: 12 }}>
          <div style={{ fontSize: 26, marginBottom: 6 }} role="radiogroup" aria-label="Your rating">
            {[1,2,3,4,5].map((n) => (
              <button key={n} type="button" aria-label={`${n} stars`} onClick={() => setReviewForm({ ...reviewForm, stars: n })}
                style={{ background: 'none', border: 'none', fontSize: 26, cursor: 'pointer', color: n <= reviewForm.stars ? '#C9973F' : '#ccc', padding: 2 }}>
                ★
              </button>
            ))}
          </div>
          <input required placeholder="Your name" value={reviewForm.name} onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
            style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #ccc', marginBottom: 8, boxSizing: 'border-box' }} />
          <textarea required placeholder="How was your visit?" rows={3} value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
            style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #ccc', marginBottom: 8, boxSizing: 'border-box' }} />
          {reviewMsg && <p style={{ color: '#1B2A4A', fontSize: 14 }}>{reviewMsg}</p>}
          <button type="submit" style={btn}>Post review</button>
        </form>
      </div>
    ),
  };
  const sectionOrder = normalizeSectionOrder(biz.section_order);


  return (
    <div style={{ background: theme.bg, minHeight: '100vh', color: theme.ink }}>
      <Link href="/" aria-label="Close and back to map"
        style={{ position: 'fixed', top: 14, right: 14, zIndex: 50, width: 42, height: 42, borderRadius: '50%', background: 'rgba(16,26,46,0.85)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, textDecoration: 'none', boxShadow: '0 3px 10px rgba(0,0,0,0.35)' }}>
        ✕
      </Link>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <Link href="/" style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        {preview === 'premium' && biz.tier !== 'premium' && (
          <div style={{ background: '#1B2A4A', color: 'white', borderRadius: 10, padding: '10px 14px', margin: '12px 0', fontSize: 14 }}>
            Preview: this is how the <strong>Premium page</strong> looks — a full mini-website for shops without one.
          </div>
        )}
        {hero && <img src={hero} alt={biz.name} style={{ width: '100%', height: premium ? 320 : 240, objectFit: 'cover', borderRadius: theme.heroStyle === 'band' ? 0 : 16, margin: '12px 0', border: theme.heroStyle === 'frame' ? `6px solid ${theme.card}` : 'none', boxShadow: theme.heroStyle === 'frame' ? '0 8px 24px rgba(16,26,46,0.18)' : 'none', boxSizing: 'border-box' }} />}
        <h1 style={{ fontFamily: theme.headlineFont, color: theme.primary, fontSize: 34, margin: '4px 0' }}>{biz.name} {biz.accessible === true && <span title="Accessible" style={{ fontSize: 22 }}>♿</span>}</h1>
        <p style={{ color: '#666', margin: '0 0 12px' }}>{avgStars ? `★ ${avgStars.toFixed(1)} · ${reviews.length} review${reviews.length === 1 ? '' : 's'} · ` : ''}{isService(biz) ? `${tradeIcon(biz.category)} ${biz.category}` : biz.category || 'Local business'}{biz.service_area ? ` · Serves ${biz.service_area}` : ' · Galena, IL'}{premium ? ' · ★ Premium page' : ''}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {biz.phone && <a href={`tel:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={btn}>📞 Call</a>}
          {biz.lat && biz.lng && <a href={`/?town=${biz.town || 'galena'}`} style={btn}>🧭 Directions on our map</a>}
          {isService(biz) && biz.phone && <a href={`sms:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={btn}>💬 Text</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer" style={btn}>🌐 Website</a>}
          <button type="button" onClick={share} style={{ ...btn, background: 'white', color: '#1B2A4A', border: '1px solid #1B2A4A' }}>{shared ? 'Link copied ✓' : 'Share'}</button>
        </div>

        {sectionOrder.map((k) => sectionBlocks[k])}

        {!premium && (
          <div style={{ ...card, background: '#1B2A4A', color: 'white' }}>
            <h2 style={{ marginTop: 0, fontSize: 20 }}>Own {biz.name}? This page could be your website.</h2>
            <p style={{ lineHeight: 1.55 }}>Premium pages include your story, photo gallery, menu or offerings, specials, and an edit link so you can update it yourself — no website needed. <Link href="/example" style={{ color: '#ffd9a8' }}>See an example premium page →</Link></p>
            <Link href={`/claim?slug=${encodeURIComponent(biz.slug)}`} style={{ ...btn, background: 'white', color: '#1B2A4A' }}>Claim this page</Link>
          </div>
        )}
        {premium && (
          <p style={{ color: '#888', fontSize: 13, textAlign: 'center' }}>
            Page by Main & Muse · <Link href={`/edit/${biz.slug}`} style={{ color: '#1B2A4A' }}>Owner? Edit your page</Link>
          </p>
        )}
      </div>
    </div>
  );
}
