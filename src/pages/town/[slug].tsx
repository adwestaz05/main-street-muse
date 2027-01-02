import { useEffect, useState } from 'react';
import { LineIcon, IconTile } from '../../components/Icons';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabase';
import { TOWNS, getTown, townOgImage, townLocale } from '../../lib/towns';
import { fetchPublishedBusinesses, fetchTownEvents } from '../../lib/seo-data';
import Seo, { SITE_URL, absoluteUrl } from '../../components/Seo';
import { isPublished, visibleSpecial } from '../../lib/trust';
import { isService } from '../../lib/services';
import { LogoLockup } from '../../components/Logo';
import { trackPageView } from '../../lib/track';
import { submitForm } from '../../lib/submit';

const GREEN = '#1B2A4A', BRICK = '#9A4E20', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";
const input: React.CSSProperties = { width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ccc', marginTop: 4, boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 12 };

// One static page per live town (fallback: false) so each town URL is
// served with its own title/description/canonical/OG in the HTML — a single
// [slug] shell would ship the homepage canonical for every town.
export async function getStaticPaths() {
  return {
    paths: TOWNS.filter((t) => !t.comingSoon).map((t) => ({ params: { slug: t.slug } })),
    fallback: false,
  };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  // Crawlable business list / counts / events in the static HTML (anon
  // REST, public columns). The client refresh below keeps them live
  // between deploys; a fetch failure degrades to empty, never a dead build.
  const [all, events] = await Promise.all([
    fetchPublishedBusinesses(),
    fetchTownEvents(params.slug),
  ]);
  const businesses = all
    .filter((b: any) => (b.town || 'galena') === params.slug)
    .map((b: any) => ({
      slug: b.slug, name: b.name, category: b.category || null,
      listing_type: b.listing_type || null, town: b.town || params.slug,
      approved: b.approved ?? null, special: b.special || null,
    }))
    .sort((a: any, b: any) => a.name.localeCompare(b.name));
  return { props: { slug: params.slug, initialBusinesses: businesses, initialEvents: events } };
}

function countsFor(rows: any[]) {
  return {
    shops: rows.filter((b) => !isService(b) && b.category !== 'Church').length,
    services: rows.filter((b) => isService(b)).length,
    churches: rows.filter((b) => b.category === 'Church').length,
    deals: rows.filter((b) => !!visibleSpecial(b)).length,
  };
}

export default function TownPage({ slug: staticSlug, initialBusinesses, initialEvents }: {
  slug?: string; initialBusinesses?: any[]; initialEvents?: any[];
}) {
  const router = useRouter();
  const slug = (router.query.slug as string) || staticSlug || '';
  const town = getTown(slug);
  const [businesses, setBusinesses] = useState<any[]>(initialBusinesses || []);
  const [counts, setCounts] = useState(() => countsFor(initialBusinesses || []));
  const [events, setEvents] = useState<any[]>(initialEvents || []);
  const [factIdx, setFactIdx] = useState(0);
  const [evForm, setEvForm] = useState({ title: '', event_date: '', event_time: '', location: '', description: '', submitted_by: '' });
  const [evMsg, setEvMsg] = useState('');

  useEffect(() => {
    if (!slug) return;
    if (town.slug === slug) { trackPageView('town', town.slug, town.slug); try { localStorage.setItem('msm-town', town.slug); } catch (e) {} }
    setFactIdx(new Date().getDate() % town.didYouKnow.length);
    supabase.from('businesses').select('slug,name,category,listing_type,town,approved,special').then(({ data }) => {
      const rows = ((data as any[]) || []).filter((b) => isPublished(b) && (b.town || 'galena') === town.slug)
        .sort((a: any, b: any) => String(a.name).localeCompare(String(b.name)));
      if (rows.length) { setBusinesses(rows); setCounts(countsFor(rows)); }
    });
    supabase.from('town_events').select('*').eq('town', town.slug).eq('approved', true)
      .gte('event_date', new Date().toISOString().slice(0, 10))
      .order('event_date').limit(30)
      .then(({ data }) => setEvents(data || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...evForm, town: town.slug };
    const result = await submitForm('event', payload, '', async () => {
      const { error } = await supabase.from('town_events').insert(payload);
      return { error };
    });
    if (!result.ok) setEvMsg('Event calendar is not activated yet — check back soon.');
    else {
      setEvMsg('Thanks! Your event will appear after a quick review.');
      setEvForm({ title: '', event_date: '', event_time: '', location: '', description: '', submitted_by: '' });
    }
  }
  const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString(townLocale(town), { weekday: 'short', month: 'short', day: 'numeric' });
// Event photo: event's own image_url if present, else a category-matched
// Unsplash scene (free license). Decorative mood photo, not the event itself.
const EVENT_PHOTOS: [RegExp, string][] = [
  [/market|farmers/i, 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400'],
  [/ghost|haunt|halloween/i, 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?w=400'],
  [/wine|tasting|vineyard/i, 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=400'],
  [/music|concert|jazz|band/i, 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400'],
  [/christmas|holiday|winter|snow|carnival/i, 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400'],
  [/new year|eve|party|gala/i, 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400'],
  [/festival|fair|parade|celebrat/i, 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400'],
  [/tour|walk|history|heritage/i, 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=400'],
  [/art|gallery|craft/i, 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=400'],
  [/food|taste|dinner|brunch/i, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400'],
];
const eventPhoto = (ev: any) =>
  (typeof ev.image_url === 'string' && /^https:\/\//.test(ev.image_url) ? ev.image_url : null) ||
  (EVENT_PHOTOS.find(([re]) => re.test(`${ev.title} ${ev.description || ''}`)) || [null, 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400'])[1];

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', color: '#2E3440' }}>
      <Seo title={`${town.name}, ${town.state} visitor guide${town.showcase ? ' (showcase town)' : ''} — shops, deals & history | Main & Muse`}
        description={`${town.showcase ? 'Showcase town. ' : ''}${town.tagline} Explore ${town.name} shops, coupon specials, historic sites, churches, services, and events — free, no app download.`}
        path={`/town/${town.slug}/`} image={townOgImage(town)}
        locale={townLocale(town) === 'en-GB' ? 'en_GB' : 'en_US'} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TouristDestination',
            name: `${town.name}, ${town.state}`,
            description: town.tagline,
            url: `${SITE_URL}/town/${town.slug}/`,
            image: absoluteUrl(townOgImage(town)),
            geo: { '@type': 'GeoCoordinates', latitude: town.center.lat, longitude: town.center.lng },
            address: {
              '@type': 'PostalAddress',
              addressLocality: town.name,
              ...(town.country === 'US' ? { addressRegion: town.state } : {}),
              addressCountry: town.country,
            },
          },
          ...(businesses.length ? [{
            '@type': 'ItemList',
            name: `Shops & places in ${town.name}, ${town.state}`,
            numberOfItems: businesses.length,
            itemListElement: businesses.map((b: any, i: number) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: b.name,
              url: `${SITE_URL}/business/${b.slug}/`,
            })),
          }] : []),
        ],
      }).replace(/</g, '\\u003c') }} />
      <header style={{ position: 'relative', color: 'white' }}>
        <img src={town.heroPhoto} alt={`Illustrative main-street photo for ${town.name}, ${town.state}`}
          style={{ width: '100%', height: 'min(56vh, 480px)', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.45), rgba(16,26,46,0.15) 45%, rgba(16,26,46,0.8))' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/" style={{ textDecoration: 'none' }}><LogoLockup size={40} dark /></Link>
          <Link href={`/map/?town=${town.slug}`} style={{ background: 'white', color: GREEN, textDecoration: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 700 }}>
            Open the map
          </Link>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '24px 20px 28px', maxWidth: 900, margin: '0 auto' }}>
          {town.showcase && (
            <span style={{ display: 'inline-block', background: GOLD, color: '#2E3440', fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: '5px 11px', borderRadius: 8, marginBottom: 10 }}>SHOWCASE TOWN</span>
          )}
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(38px, 8vw, 64px)', margin: '0 0 6px' }}>{town.name}, {town.state}</h1>
          <p style={{ fontSize: 19, color: '#E6EDF4', margin: 0, fontStyle: 'italic' }}>{town.tagline}</p>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '30px 20px 50px' }}>
        {town.showcase && (
          <section aria-label="About this showcase town" style={{ background: '#FFF7E8', border: '1.5px solid #C9973F', borderRadius: 12, padding: '18px 20px', marginBottom: 22 }}>
            <strong style={{ fontFamily: serif, fontSize: 19, color: GREEN, display: 'block', marginBottom: 6 }}>A showcase town — not yet a partner town</strong>
            <p style={{ color: '#4A5568', lineHeight: 1.65, margin: 0 }}>
              We built this {town.name} guide to show what Main &amp; Muse looks like in a historic town
              beyond our first American main streets. The businesses and historic sites are real and were
              checked against official sources, but {town.name} shops have not claimed their pages yet,
              there are no live specials or coupons here, and photos marked illustrative are placeholders —
              not pictures of {town.name}. Hours can change, so please confirm with the business before you go.
            </p>
          </section>
        )}
        <section aria-label="About these listings" style={{ background: '#FFF7E8', border: '1px solid #C9973F', borderRadius: 8, padding: '14px 16px', marginBottom: 18 }}><p style={{ margin: 0, color: '#4A5568', lineHeight: 1.6 }}><strong>About these listings:</strong> most listings here were compiled from public sources and have not been claimed by the business yet. Hours and details can change — please confirm with the business before you go. Own a shop here? <Link href={`/claim/?town=${town.slug}`} style={{ color: GREEN, fontWeight: 800 }}>Claim your listing free</Link>.</p></section>
        {/* Facts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 12 }}>
          {town.facts.filter((f) => !/^\s*≈?\s*0(?:\.0+)?(?:\s|$|%)/.test(f.value)).map((f) => (
            <div key={f.label} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontFamily: serif, fontSize: 24, color: GREEN, fontWeight: 700 }}>{f.value}</div>
              <div style={{ fontSize: 13, color: '#5B6B7F', marginTop: 3 }}>{f.label}</div>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, margin: '22px 0' }}>
          {([
            [`/map/?town=${town.slug}`, 'map', `${counts.shops} shops & restaurants`, 'Map, coupons & specials', counts.shops],
            [`/services?town=${town.slug}`, 'wrench', `${counts.services} local services`, 'Plumbers, mechanics, realtors…', counts.services],
            [`/churches?town=${town.slug}`, 'church', `${counts.churches} churches`, 'Worship & community', counts.churches],
            [`/deals?town=${town.slug}`, 'ticket', `${counts.deals} deal${counts.deals === 1 ? '' : 's'} today`, 'Specials from local shops', counts.deals],
            [`/plan?town=${town.slug}`, 'spark', 'Plan my day', 'A walkable itinerary', 1],
          ] as [string, string, string, string, number][]).filter(([, , , , count]) => count > 0).map(([href, icon, title, sub]) => (
            <Link key={href} href={href} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, height: '100%', boxSizing: 'border-box' }}>
                <IconTile name={icon} />
                <div style={{ fontWeight: 800, color: GREEN, marginTop: 6 }}>{title}</div>
                <div style={{ color: '#5B6B7F', fontSize: 14 }}>{sub}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Crawlable business list — prerendered at build time so search
            engines and no-JS visitors see every listing + count. */}
        <section aria-label={`Shops and places in ${town.name}`} style={{ margin: '26px 0' }}>
          <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, margin: '0 0 6px' }}>
            Shops &amp; places in {town.name}
          </h2>
          <p style={{ color: '#5B6B7F', lineHeight: 1.6, margin: '0 0 14px' }}>
            {businesses.length > 0
              ? `${businesses.length} listed place${businesses.length === 1 ? '' : 's'} in ${town.name}, ${town.state} — tap a name for hours, specials, and directions.`
              : `Listings for ${town.name} are being gathered — check back soon, or list your business free.`}
          </p>
          {businesses.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 12 }}>
              {businesses.map((b: any) => (
                <Link key={b.slug} href={`/business/${b.slug}/`}
                  style={{ textDecoration: 'none', color: 'inherit', background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '14px 16px', display: 'block' }}>
                  <strong style={{ color: GREEN, fontSize: 16, lineHeight: 1.3, display: 'block' }}>{b.name}</strong>
                  <span style={{ color: '#5B6B7F', fontSize: 13.5, display: 'block', marginTop: 3 }}>
                    {b.category || 'Local business'}{visibleSpecial(b) ? ' · Special today' : ''}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Events — things to do (tiles/deals, shops, events) sit above
            the story/history sections (Section D #23, 2027-01-01). */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, marginTop: 36 }}>Events in {town.name}</h2>
        {events.length === 0 && (
          <p style={{ color: '#555', lineHeight: 1.6 }}>
            No upcoming events posted for {town.name} yet — we only list events verified
            from official town, chamber, and venue calendars, so this space stays honest
            rather than padded. Check back soon.
          </p>
        )}
        {events.map((ev) => (
          <div key={ev.id} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginBottom: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 12, overflow: 'hidden', border: '1px solid #D5DEE8', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', boxShadow: '0 3px 8px rgba(16,26,46,0.12)' }}>
              <div style={{ background: BRICK, color: 'white', textAlign: 'center', fontWeight: 800, fontSize: 13, letterSpacing: 2, padding: '5px 0', textTransform: 'uppercase' }}>
                {new Date(ev.event_date + 'T12:00:00').toLocaleDateString(townLocale(town), { month: 'short' })}
              </div>
              <div style={{ flex: 1, background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontFamily: serif, fontWeight: 800, color: GREEN, fontSize: 34, lineHeight: 1 }}>{new Date(ev.event_date + 'T12:00:00').getDate()}</div>
                <div style={{ fontSize: 11, color: '#5B6B7F', marginTop: 2 }}>{new Date(ev.event_date + 'T12:00:00').toLocaleDateString(townLocale(town), { weekday: 'short' })}{ev.event_time ? ` · ${ev.event_time}` : ''}</div>
              </div>
            </div>
            <img src={eventPhoto(ev)} alt="" aria-hidden="true" loading="lazy"
              style={{ width: 92, height: 92, flexShrink: 0, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: 17 }}>{ev.title}</strong>
              {ev.location && <div style={{ color: '#5B6B7F', fontSize: 14 }}>{ev.location}</div>}
              {ev.description && <p style={{ color: '#555', lineHeight: 1.6, margin: '6px 0' }}>{ev.description}</p>}
              {ev.link && /^https:\/\//.test(ev.link) && (
                <a href={ev.link} target="_blank" rel="noopener noreferrer" style={{ color: GREEN, fontWeight: 700, fontSize: 14 }}>More info →</a>
              )}
            </div>
          </div>
        ))}
        <p style={{ color: '#5B6B7F', fontSize: 14, lineHeight: 1.6 }}>
          {events.length > 0
            ? 'Events are researched from official town, chamber, and venue calendars; past events drop off automatically.'
            : 'Know of an upcoming event?'}
          Organizing something? <a href="/contact" style={{ color: GREEN, fontWeight: 700 }}>Tell us</a> and we will add it after review.
        </p>

        {/* Did you know */}
        <section style={{ background: GREEN, color: 'white', borderRadius: 12, padding: '26px 24px', margin: '26px 0' }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: '#7A5A14' }}>DID YOU KNOW?</div>
          <p style={{ fontFamily: serif, fontSize: 'clamp(19px,3.4vw,25px)', lineHeight: 1.5, margin: '12px 0 18px' }}>
            {town.didYouKnow[factIdx]}
          </p>
          <button type="button" onClick={() => setFactIdx((factIdx + 1) % town.didYouKnow.length)}
            style={{ background: 'white', color: GREEN, border: 'none', padding: '10px 18px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
            Another one →
          </button>
        </section>

        {/* Story + photos */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN }}>The {town.name} story</h2>
        {town.story.map((para, i) => (
          <p key={i} style={{ fontSize: 17, lineHeight: 1.7, color: '#444' }}>{para}</p>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 14, margin: '22px 0' }}>
          {town.photos.map((ph) => (
            <figure key={ph.caption} style={{ margin: 0 }}>
              <img src={ph.src} alt={ph.caption} style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 16, display: 'block' }} />
              <figcaption style={{ color: '#5B6B7F', fontSize: 14, marginTop: 7, fontStyle: 'italic' }}>{ph.caption}</figcaption>
            </figure>
          ))}
        </div>

        {/* Historic sites */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN }}>Historic sites</h2>
        {town.history.map((h) => (
          <div key={h.name} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginBottom: 12, display: 'flex', gap: 16 }}>
            <div style={{ flexShrink: 0, width: 92, textAlign: 'center' }}>
              {h.photo
                ? <img src={h.photo} alt={h.name} loading="lazy" style={{ width: 92, height: 92, objectFit: 'cover', borderRadius: 12, display: 'block', border: '2px solid #C9973F' }} />
                : <div style={{ width: 92, height: 92, borderRadius: 12, background: '#E4EBF2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9A4E20' }}><LineIcon name="landmark" size={40} /></div>}
              <div style={{ fontFamily: serif, fontWeight: 800, color: BRICK, fontSize: 17, marginTop: 6, whiteSpace: 'nowrap' }}>{h.year}</div>
            </div>
            <div>
              <strong style={{ fontSize: 17, display: 'block', lineHeight: 1.25 }}>{h.name}</strong>
              <div style={{ color: '#5B6B7F', fontSize: 14, marginTop: 2 }}>{h.address}</div>
              <p style={{ color: '#555', lineHeight: 1.6, margin: '6px 0 8px' }}>{h.blurb}</p>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer"
                style={{ color: GREEN, fontWeight: 700, fontSize: 14 }}>Directions</a>
            </div>
          </div>
        ))}

      </main>
    </div>
  );
}
