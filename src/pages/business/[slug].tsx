import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { supabase, BUSINESS_COLUMNS_EXT, BUSINESS_COLUMNS } from '../../lib/supabase';
import { TOWNS, townOgImage, townLocale, currencySymbol } from '../../lib/towns';
import { fetchPublishedBusinesses, fetchBusinessExtras, parseOpeningHours } from '../../lib/seo-data';
import { SITE_URL, absoluteUrl } from '../../components/Seo';
import QRCode from 'qrcode';
import { isService, tradeIcon } from '../../lib/services';
import { getTheme } from '../../lib/themes';
import { AMENITIES, AmenityIcon } from '../../lib/amenities';
import { normalizeSectionOrder, safePhoto, SectionKey } from '../../lib/sections';
import { trackPageView } from '../../lib/track';
import { submitForm } from '../../lib/submit';
import { Turnstile } from '../../components/Turnstile';
import OpenNow from '../../components/OpenNow';
import { isPaid, isPublished, visibleSpecial, couponOffered, accessSourced, sourcedAccessible, licensedPhoto, CATEGORY_PLACEHOLDER } from '../../lib/trust';

// Preview-only sample menu. Prices are formatted with the town's currency
// symbol at render time (GBP for St Andrews, never a hard-coded $).
const SAMPLE_MENU = [
  { section: 'Favorites', name: 'House Special', description: 'Your signature item, described in your words.', priceAmount: 12, photo_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
  { section: 'Favorites', name: 'Seasonal Offering', description: 'Rotate specials whenever you like — you edit this page.', priceAmount: 9, photo_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400' },
  { section: 'More', name: 'Gift Cards & Merch', description: 'List products, services, or experiences here.', priceAmount: 25, pricePrefix: 'From ' },
];

// Prerender every published business at build time (anon REST, public
// columns only) so crawlers/unfurlers get unique title/description/
// canonical/OG/H1/LocalBusiness JSON-LD in the HTML. Static export has no
// fallback:'blocking', so functions/business/[slug].js serves the
// prerendered file when it exists and falls back to the
// /business-shell/ page for slugs created after the build (that shell
// loads live data client-side, as this page did before prerendering).
export async function getStaticPaths() {
  const businesses = await fetchPublishedBusinesses();
  return {
    paths: businesses.map((b: any) => ({ params: { slug: b.slug } })),
    fallback: false,
  };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  const businesses = await fetchPublishedBusinesses();
  const biz = businesses.find((b: any) => b.slug === params.slug) || null;
  if (!biz) return { props: { initialBiz: null, initialPhotos: [], initialReviews: [] } };
  const { photos, reviews } = await fetchBusinessExtras(biz.id);
  return { props: { initialBiz: biz, initialPhotos: photos, initialReviews: reviews } };
}

export default function BusinessPage({ initialBiz, initialPhotos, initialReviews }: {
  initialBiz?: any; initialPhotos?: string[]; initialReviews?: any[];
} = {}) {
  const router = useRouter();
  // Hydration-safe: slug resolves after mount (router query, else path).
  const [slug, setSlug] = useState('');
  useEffect(() => {
    const pathSlug = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '');
    setSlug((router.query.slug as string) || (pathSlug !== '[slug]' ? pathSlug : ''));
  }, [router.query.slug]);
  const { preview } = router.query;
  const [biz, setBiz] = useState<any>(initialBiz || null);
  const [photos, setPhotos] = useState<string[]>(initialPhotos || []);
  const [loading, setLoading] = useState(!initialBiz);
  const [coupon, setCoupon] = useState<{ code: string; qr: string; expires_at: string } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [shared, setShared] = useState(false);
  const [reviews, setReviews] = useState<any[]>(initialReviews || []);
  const [reviewForm, setReviewForm] = useState({ name: '', stars: 5, text: '' });
  const [reviewMsg, setReviewMsg] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  useEffect(() => {
    if (slug === 'galena-candle-co') { window.location.replace('/business/galena-candle-and-bath-co/'); return; }
    if (!slug) return;
    (async () => {
      // Explicit public columns only (never owner_email/edit_token_hash).
      // EXT adds pending-migration columns; retry with the base list if
      // that migration has not landed yet.
      let { data, error }: { data: any; error: any } =
        await supabase.from('businesses').select(BUSINESS_COLUMNS_EXT).eq('slug', slug).single();
      if (error) {
        ({ data, error } = await supabase.from('businesses').select(BUSINESS_COLUMNS).eq('slug', slug).single());
      }
      if (error || !data || !isPublished(data)) { if (!initialBiz) setBiz(null); setLoading(false); return; }
      trackPageView('business', data.slug, data.town || 'galena');
      let { data: rows }: { data: any } = await supabase.from('business_photos').select('url,is_primary,photo_source,photo_credit,photo_license').eq('business_id', data.id);
      if (!rows) ({ data: rows } = await supabase.from('business_photos').select('url,is_primary').eq('business_id', data.id));
      const urls = (rows || []).map((r: any) => ({...r, licensed: licensedPhoto(r)})).filter((r: any) => r.licensed)
        .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary)).map((r: any) => r.licensed);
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
  if (!biz) return (
    <div style={{ padding: 24 }}>
      <Head>
        <title>Business not found — Main &amp; Muse</title>
        <meta key="robots" name="robots" content="noindex,follow" />
      </Head>
      <p>Business not found.</p><Link href="/map/">← Back to map</Link>
    </div>
  );

  const premium = isPaid(biz.tier) || preview === 'premium';
  const hero = photos[0] || CATEGORY_PLACEHOLDER;
  const townForCurrency = TOWNS.find((t) => t.slug === biz.town);
  const sampleMenu = SAMPLE_MENU.map((m) => ({
    ...m, price: `${m.pricePrefix || ''}${currencySymbol(townForCurrency?.currency || 'USD')}${m.priceAmount}`,
  }));
  const menu = Array.isArray(biz.menu_items) && biz.menu_items.length ? biz.menu_items : (preview === 'premium' ? sampleMenu : []);
  const sections: string[] = Array.from(new Set<string>(menu.map((m: any) => m.section || 'Menu')));
  const website = biz.website && /^https:\/\//.test(biz.website) ? biz.website : null;
  const accessLabel = sourcedAccessible(biz) ? `♿ Accessible entrance — reported by ${biz.access_source}${biz.access_checked_at ? `, checked ${biz.access_checked_at}` : ''}. Please call ahead to confirm.` : 'Accessibility not reported — please call ahead.';
  const theme = getTheme((router.query.theme as string) || biz.template, biz.accent_color, biz.font_style);
  const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: theme.primary, color: 'white', textDecoration: 'none', padding: '11px 18px', borderRadius: Math.min(theme.radius, 12), fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44, boxSizing: 'border-box' };
  const card: React.CSSProperties = { background: theme.card, border: '1px solid #D5DEE8', borderRadius: Math.min(theme.radius, 12), padding: 18, marginBottom: 14, color: theme.ink };

  const avgStars = reviews.length ? reviews.reduce((a, r) => a + r.stars, 0) / reviews.length : null;
  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      business_id: biz.id, business_slug: biz.slug, business_name: biz.name,
      name: reviewForm.name.trim(), stars: reviewForm.stars, text: reviewForm.text.trim(),
    };
    const result = await submitForm('review', payload, turnstileToken, async () => {
      const { error } = await supabase.from('business_reviews').insert({
        business_id: biz.id, name: payload.name, stars: payload.stars, text: payload.text,
      });
      return { error };
    });
    if (!result.ok) setReviewMsg(result.error || 'Reviews are not activated yet — check back soon.');
    else { setReviewMsg('Thanks! Your review will appear after a quick check.'); setReviewForm({ name: '', stars: 5, text: '' }); setTurnstileToken(''); }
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
    special: visibleSpecial(biz) ? (
      <div key="special" style={{ ...card, borderTop: `4px solid ${theme.accent}`, color: theme.ink, overflow: 'hidden' }}>
        {safePhoto(biz.special_photo_url) && (
          <img src={safePhoto(biz.special_photo_url)!} alt={`Today's special at ${biz.name}`} loading="lazy"
            style={{ width: 'calc(100% + 36px)', height: 200, objectFit: 'cover', display: 'block', margin: '-18px -18px 14px' }} />
        )}
        <strong>Today’s special:</strong> {visibleSpecial(biz)}
        {!coupon && couponOffered(biz) && (
          <div style={{ marginTop: 10 }}>
            <button type="button" onClick={getCoupon} style={{ ...btn, background: theme.accent, color: theme.dark && !biz.accent_color ? '#241A33' : 'white' }}>
              Get my coupon code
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
          {AMENITIES.filter((a) => accessSourced(biz) && biz[a.key] === true).map((a) => (
            <span key={a.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: theme.bg, color: theme.primary, border: `1px solid ${theme.accent}`, borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>
              <AmenityIcon amenityKey={a.key} /> {a.label}
            </span>
          ))}
        </div>
      </div>
    ),
    hours: (
      <div key="hours" style={card}>
        <h2 style={{ marginTop: 0, fontSize: 20 }}>Hours & contact</h2>
        <p><strong>Hours:</strong> {biz.hours || 'Not listed'} <OpenNow hours={biz.hours} timezone={(TOWNS.find((t) => t.slug === (biz.town || 'galena')) || TOWNS[0]).timezone} /></p>
        {biz.address && <p><strong>Find us:</strong> {biz.address}</p>}
        {biz.phone && <p><strong>Phone:</strong> <a href={`tel:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={{ color: theme.primary }}>{biz.phone}</a></p>}
        <p><strong>Accessibility:</strong> {accessLabel}</p>
        {accessSourced(biz) && biz.accessibility_notes && <p style={{ color: '#555', fontSize: 14 }}>{biz.accessibility_notes}</p>}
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
    reviews: premium ? (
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
          <Turnstile onToken={setTurnstileToken} />
          {reviewMsg && <p style={{ color: '#1B2A4A', fontSize: 14 }}>{reviewMsg}</p>}
          <button type="submit" style={btn}>Post review</button>
        </form>
      </div>
    ) : null,
  };
  const sectionOrder = normalizeSectionOrder(biz.section_order);

  // Per-shop SEO + structured data. Prerendered into the HTML at build
  // time (getStaticProps above); the client refresh keeps it current for
  // slugs served from the business shell.
  const townObj = TOWNS.find((t) => t.slug === biz.town);
  const townLabel = townObj ? `${townObj.name}, ${townObj.state}`
    : String(biz.town || 'Galena').replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
  const seoTitle = `${biz.name} — ${townLabel} | Main & Muse`;
  const special = visibleSpecial(biz);
  const rawDescription = biz.description
    || (special ? `Today's special at ${biz.name} in ${townLabel}: ${special}` : null)
    || `${biz.name} is a ${biz.category || 'local business'} in ${townLabel}. See hours, specials, photos and reviews on Main & Muse.`;
  const flatDescription = String(rawDescription).replace(/\s+/g, ' ').trim();
  const seoDescription = flatDescription.length > 160
    ? `${flatDescription.slice(0, 157).replace(/\s+\S*$/, '')}…`
    : flatDescription;
  const canonicalUrl = `${SITE_URL}/business/${encodeURIComponent(biz.slug)}/`;
  // Share image: licensed business photo if there is one, else the town's
  // 1200x630 og image. Always absolute (relative og:image is ignored by
  // most unfurlers); the category placeholder SVG is never a share image.
  const ogImage = photos[0] || absoluteUrl(townObj ? townOgImage(townObj) : '/og-default.jpg');
  const ogIsAsset = /\/(og-default\.jpg|og\/town-[a-z0-9-]+\.jpg)$/.test(ogImage);
  const ogLocale = townObj && townLocale(townObj) === 'en-GB' ? 'en_GB' : 'en_US';
  // Real menu only — never publish the SAMPLE_MENU preview as structured data.
  const realMenu = Array.isArray(biz.menu_items) && biz.menu_items.length ? biz.menu_items : null;
  const menuSections: string[] = realMenu
    ? Array.from(new Set<string>(realMenu.map((m: any) => m.section || 'Menu'))) : [];
  // Price currency comes from the town (GBP for St Andrews). A symbol
  // that disagrees with the town currency is omitted, never converted.
  const townCurrency = townObj?.currency || 'USD';
  const priceOffer = (price: any) => {
    const m = String(price || '').trim().match(/^([$£€])?\s?(\d+(?:\.\d{1,2})?)$/);
    if (!m) return undefined;
    const symbolCurrency = m[1] === '£' ? 'GBP' : m[1] === '€' ? 'EUR' : m[1] === '$' ? 'USD' : townCurrency;
    if (symbolCurrency !== townCurrency) return undefined;
    return { '@type': 'Offer', price: Number(m[2]), priceCurrency: townCurrency };
  };
  const lat = Number(biz.lat);
  const lng = Number(biz.lng);
  // Address is free text ("235 N Main St, Galena, IL"). Keep the street
  // part as streetAddress, locality/region/country from the town record,
  // and lift a postcode/ZIP out only when one is actually written there.
  const postalCode = biz.address
    ? (String(biz.address).match(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i)
      || String(biz.address).match(/\b\d{5}(?:-\d{4})?\b/) || [null])[0]
    : null;
  const streetAddress = biz.address
    ? String(biz.address).split(',')[0].trim() || String(biz.address)
    : null;
  const openingHours = parseOpeningHours(biz.hours);
  const jsonLd: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: biz.name,
    description: biz.description || seoDescription,
    url: canonicalUrl,
    ...(biz.phone ? { telephone: biz.phone } : {}),
    // No email in structured data: the contact email collected on /add
    // is private (owner_email) and is never displayed or published.
    image: ogImage,
    ...(biz.address ? {
      address: {
        '@type': 'PostalAddress',
        streetAddress,
        ...(townObj ? { addressLocality: townObj.name } : {}),
        ...(townObj && townObj.country === 'US' ? { addressRegion: townObj.state } : {}),
        ...(postalCode ? { postalCode } : {}),
        addressCountry: townObj?.country || 'US',
      },
    } : {}),
    ...(Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)
      ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } } : {}),
    // Only when the free-text hours parse strictly (see seo-data.ts);
    // seasonal/qualified hours are omitted rather than guessed.
    ...(openingHours ? { openingHoursSpecification: openingHours } : {}),
    ...(website ? { sameAs: [website] } : {}),
    ...(special ? { makesOffer: { '@type': 'Offer', name: special } } : {}),
    ...(realMenu ? {
      hasMenu: {
        '@type': 'Menu',
        hasMenuSection: menuSections.map((sec) => ({
          '@type': 'MenuSection',
          name: sec,
          hasMenuItem: realMenu
            .filter((m: any) => (m.section || 'Menu') === sec)
            .map((m: any) => ({
              '@type': 'MenuItem',
              name: m.name,
              ...(m.description ? { description: m.description } : {}),
              ...(priceOffer(m.price) ? { offers: priceOffer(m.price) } : {}),
            })),
        })),
      },
    } : {}),
    // Rating only when reviews are actually visible on the page (premium).
    ...(premium && reviews.length && avgStars ? {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: Number(avgStars.toFixed(1)),
        reviewCount: reviews.length,
        bestRating: 5,
        worstRating: 1,
      },
    } : {}),
  };
  // Escape < (and > &) so shop-entered text can never break out of the
  // script tag; the result is still valid JSON.
  const jsonLdHtml = JSON.stringify(jsonLd)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

  return (
    <div style={{ background: theme.bg, minHeight: '100vh', color: theme.ink }}>
      <Head>
        <title>{seoTitle}</title>
        <meta key="description" name="description" content={seoDescription} />
        <link key="canonical" rel="canonical" href={canonicalUrl} />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:site_name" property="og:site_name" content="Main & Muse" />
        <meta key="og:locale" property="og:locale" content={ogLocale} />
        <meta key="og:title" property="og:title" content={seoTitle} />
        <meta key="og:description" property="og:description" content={seoDescription} />
        <meta key="og:url" property="og:url" content={canonicalUrl} />
        <meta key="og:image" property="og:image" content={ogImage} />
        {ogIsAsset && <meta key="og:image:width" property="og:image:width" content="1200" />}
        {ogIsAsset && <meta key="og:image:height" property="og:image:height" content="630" />}
        {ogIsAsset && <meta key="og:image:type" property="og:image:type" content="image/jpeg" />}
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta key="twitter:title" name="twitter:title" content={seoTitle} />
        <meta key="twitter:description" name="twitter:description" content={seoDescription} />
        <meta key="twitter:image" name="twitter:image" content={ogImage} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
      </Head>
      <Link href={`/map/?town=${biz.town || 'galena'}&biz=${biz.slug}`} aria-label="Close and back to map"
        style={{ position: 'fixed', top: 14, right: 14, zIndex: 50, width: 42, height: 42, borderRadius: '50%', background: 'rgba(16,26,46,0.85)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, textDecoration: 'none', boxShadow: '0 3px 10px rgba(0,0,0,0.35)' }}>
        ✕
      </Link>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
        <Link href={`/map/?town=${biz.town || 'galena'}&biz=${biz.slug}`} style={{ color: '#1B2A4A', fontSize: 14 }}>← Back to map</Link>
        {preview === 'premium' && biz.tier !== 'premium' && (
          <div style={{ background: '#1B2A4A', color: 'white', borderRadius: 10, padding: '10px 14px', margin: '12px 0', fontSize: 14 }}>
            Preview: this is how the <strong>Premium page</strong> looks — a full mini-website for shops without one.
          </div>
        )}
        {hero && <img src={hero} alt={biz.name} style={{ width: '100%', height: premium ? 320 : 240, objectFit: 'cover', borderRadius: theme.heroStyle === 'band' ? 0 : 16, margin: '12px 0', border: theme.heroStyle === 'frame' ? `6px solid ${theme.card}` : 'none', boxShadow: theme.heroStyle === 'frame' ? '0 8px 24px rgba(16,26,46,0.18)' : 'none', boxSizing: 'border-box' }} />}
        <h1 style={{ fontFamily: theme.headlineFont, color: theme.primary, fontSize: 34, margin: '4px 0' }}>{biz.name} {sourcedAccessible(biz) && <span title="Accessible" style={{ fontSize: 22 }}>♿</span>}</h1>
        <p style={{ color: '#666', margin: '0 0 12px' }}>{premium && avgStars ? `★ ${avgStars.toFixed(1)} · ${reviews.length} review${reviews.length === 1 ? '' : 's'} · ` : ''}{isService(biz) ? `${tradeIcon(biz.category)} ${biz.category}` : biz.category || 'Local business'}{biz.service_area ? ` · Serves ${biz.service_area}` : ` · ${(TOWNS.find((t) => t.slug === (biz.town || 'galena')) || TOWNS[0]).name}, ${(TOWNS.find((t) => t.slug === (biz.town || 'galena')) || TOWNS[0]).state}`}{premium ? ' · ★ Premium page' : ''}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {biz.phone && <a href={`tel:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={btn}>Call</a>}
          {biz.lat && biz.lng && <a href={`/map/?town=${biz.town || 'galena'}&biz=${biz.slug}`} style={btn}>See on our map</a>}
          {biz.lat && biz.lng && <a href={`https://www.google.com/maps/dir/?api=1&destination=${biz.lat},${biz.lng}`} target="_blank" rel="noopener noreferrer" style={btn}>Google Maps directions</a>}
          {biz.lat && biz.lng && <a href={`https://maps.apple.com/?daddr=${biz.lat},${biz.lng}`} target="_blank" rel="noopener noreferrer" style={btn}>Apple Maps directions</a>}
          {biz.phone && <a href={`sms:${String(biz.phone).replace(/[^+0-9]/g, '')}`} style={btn}>Text</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer" style={btn}>Website</a>}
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
