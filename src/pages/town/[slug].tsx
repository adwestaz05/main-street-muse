import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabase';
import { getTown } from '../../lib/towns';
import { isService } from '../../lib/services';
import { LogoLockup } from '../../components/Logo';

const GREEN = '#1B2A4A', BRICK = '#C0682F', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";
const input: React.CSSProperties = { width: '100%', padding: 10, borderRadius: 10, border: '1px solid #ccc', marginTop: 4, boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 12 };

export default function TownPage() {
  const router = useRouter();
  const pathSlug = typeof window !== 'undefined' ? decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '') : '';
  const slug = (router.query.slug as string) || (pathSlug !== '[slug]' ? pathSlug : '');
  const town = getTown(slug);
  const [counts, setCounts] = useState({ shops: 0, services: 0, churches: 0 });
  const [events, setEvents] = useState<any[]>([]);
  const [factIdx, setFactIdx] = useState(0);
  const [evForm, setEvForm] = useState({ title: '', event_date: '', event_time: '', location: '', description: '', submitted_by: '' });
  const [evMsg, setEvMsg] = useState('');

  useEffect(() => {
    if (!slug) return;
    setFactIdx(new Date().getDate() % town.didYouKnow.length);
    supabase.from('businesses').select('category,listing_type,town,approved').then(({ data }) => {
      const rows = ((data as any[]) || []).filter((b) => b.approved !== false && (b.town || 'galena') === town.slug);
      setCounts({
        shops: rows.filter((b) => !isService(b) && b.category !== 'Church').length,
        services: rows.filter((b) => isService(b)).length,
        churches: rows.filter((b) => b.category === 'Church').length,
      });
    });
    supabase.from('town_events').select('*').eq('town', town.slug).eq('approved', true)
      .gte('event_date', new Date().toISOString().slice(0, 10))
      .order('event_date').limit(30)
      .then(({ data }) => setEvents(data || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('town_events').insert({ ...evForm, town: town.slug });
    if (error) setEvMsg('Event calendar is not activated yet — check back soon.');
    else {
      setEvMsg('Thanks! Your event will appear after a quick review.');
      setEvForm({ title: '', event_date: '', event_time: '', location: '', description: '', submitted_by: '' });
    }
  }
  const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', color: '#2E3440' }}>
      <header style={{ position: 'relative', color: 'white' }}>
        <img src={town.heroPhoto} alt={`${town.name}, ${town.state}`}
          style={{ width: '100%', height: 'min(56vh, 480px)', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(16,26,46,0.45), rgba(16,26,46,0.15) 45%, rgba(16,26,46,0.8))' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/welcome" style={{ textDecoration: 'none' }}><LogoLockup size={40} dark /></Link>
          <Link href={`/?town=${town.slug}`} style={{ background: 'white', color: GREEN, textDecoration: 'none', padding: '10px 18px', borderRadius: 24, fontWeight: 700 }}>
            🗺️ Open the map
          </Link>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '24px 20px 28px', maxWidth: 900, margin: '0 auto' }}>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(38px, 8vw, 64px)', margin: '0 0 6px' }}>{town.name}, {town.state}</h1>
          <p style={{ fontSize: 19, color: '#E6EDF4', margin: 0, fontStyle: 'italic' }}>{town.tagline}</p>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '30px 20px 50px' }}>
        {/* Facts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 12 }}>
          {town.facts.map((f) => (
            <div key={f.label} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontFamily: serif, fontSize: 24, color: GREEN, fontWeight: 700 }}>{f.value}</div>
              <div style={{ fontSize: 13, color: '#5B6B7F', marginTop: 3 }}>{f.label}</div>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, margin: '22px 0' }}>
          {[
            [`/?town=${town.slug}`, '🗺️', `${counts.shops} shops & restaurants`, 'Map, coupons & specials'],
            [`/services?town=${town.slug}`, '🔧', `${counts.services} local services`, 'Plumbers, mechanics, realtors…'],
            [`/churches?town=${town.slug}`, '⛪', `${counts.churches} churches`, 'Worship & community'],
            [`/plan?town=${town.slug}`, '✨', 'Plan my day', 'A walkable itinerary'],
          ].map(([href, icon, title, sub]) => (
            <Link key={href} href={href} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, height: '100%', boxSizing: 'border-box' }}>
                <div style={{ fontSize: 28 }}>{icon}</div>
                <div style={{ fontWeight: 800, color: GREEN, marginTop: 6 }}>{title}</div>
                <div style={{ color: '#5B6B7F', fontSize: 14 }}>{sub}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Did you know */}
        <section style={{ background: GREEN, color: 'white', borderRadius: 22, padding: '26px 24px', margin: '26px 0' }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: GOLD }}>💡 DID YOU KNOW?</div>
          <p style={{ fontFamily: serif, fontSize: 'clamp(19px,3.4vw,25px)', lineHeight: 1.5, margin: '12px 0 18px' }}>
            {town.didYouKnow[factIdx]}
          </p>
          <button type="button" onClick={() => setFactIdx((factIdx + 1) % town.didYouKnow.length)}
            style={{ background: 'white', color: GREEN, border: 'none', padding: '10px 18px', borderRadius: 22, fontWeight: 800, cursor: 'pointer' }}>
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
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN }}>🏛️ Historic sites</h2>
        {town.history.map((h) => (
          <div key={h.name} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginBottom: 12, display: 'flex', gap: 16 }}>
            <div style={{ flexShrink: 0, width: 92, textAlign: 'center' }}>
              {h.photo
                ? <img src={h.photo} alt={h.name} loading="lazy" style={{ width: 92, height: 92, objectFit: 'cover', borderRadius: 12, display: 'block', border: '2px solid #C9973F' }} />
                : <div style={{ width: 92, height: 92, borderRadius: 12, background: '#E4EBF2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34 }}>🏛️</div>}
              <div style={{ fontFamily: serif, fontWeight: 800, color: BRICK, fontSize: 17, marginTop: 6, whiteSpace: 'nowrap' }}>{h.year}</div>
            </div>
            <div>
              <strong style={{ fontSize: 17, display: 'block', lineHeight: 1.25 }}>{h.name}</strong>
              <div style={{ color: '#5B6B7F', fontSize: 14, marginTop: 2 }}>📍 {h.address}</div>
              <p style={{ color: '#555', lineHeight: 1.6, margin: '6px 0 8px' }}>{h.blurb}</p>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer"
                style={{ color: GREEN, fontWeight: 700, fontSize: 14 }}>🧭 Directions</a>
            </div>
          </div>
        ))}

        {/* Events */}
        <h2 style={{ fontFamily: serif, fontSize: 32, color: GREEN, marginTop: 36 }}>📅 Events in {town.name}</h2>
        {events.length === 0 && (
          <p style={{ color: '#555', lineHeight: 1.6 }}>
            No upcoming events posted yet. Festivals, markets, concerts, church suppers, school games —
            if it brings the town together, it belongs here. Add yours below (free, quick review).
          </p>
        )}
        {events.map((ev) => (
          <div key={ev.id} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginBottom: 12, display: 'flex', gap: 16 }}>
            <div style={{ background: '#E4EBF2', borderRadius: 12, padding: '8px 6px', textAlign: 'center', width: 92, height: 92, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxSizing: 'border-box' }}>
              <div style={{ fontWeight: 800, color: BRICK, fontSize: 15, lineHeight: 1.2 }}>{fmtDate(ev.event_date)}</div>
              {ev.event_time && <div style={{ fontSize: 11, color: '#5B6B7F', marginTop: 3, lineHeight: 1.25 }}>{ev.event_time}</div>}
            </div>
            <div>
              <strong style={{ fontSize: 17 }}>{ev.title}</strong>
              {ev.location && <div style={{ color: '#5B6B7F', fontSize: 14 }}>📍 {ev.location}</div>}
              {ev.description && <p style={{ color: '#555', lineHeight: 1.6, margin: '6px 0' }}>{ev.description}</p>}
              {ev.link && /^https:\/\//.test(ev.link) && (
                <a href={ev.link} target="_blank" rel="noopener noreferrer" style={{ color: GREEN, fontWeight: 700, fontSize: 14 }}>More info →</a>
              )}
            </div>
          </div>
        ))}
        <details style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 18, marginTop: 8 }}>
          <summary style={{ fontWeight: 800, color: GREEN, cursor: 'pointer', fontSize: 16 }}>＋ Add an event (free)</summary>
          <form onSubmit={submitEvent} style={{ marginTop: 16 }}>
            <label style={label}>Event name *<input required value={evForm.title} onChange={(e) => setEvForm({ ...evForm, title: e.target.value })} style={input} /></label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <label style={{ ...label, flex: 1, minWidth: 150 }}>Date *<input required type="date" value={evForm.event_date} onChange={(e) => setEvForm({ ...evForm, event_date: e.target.value })} style={input} /></label>
              <label style={{ ...label, flex: 1, minWidth: 150 }}>Time<input value={evForm.event_time} onChange={(e) => setEvForm({ ...evForm, event_time: e.target.value })} placeholder="e.g. 9am–2pm" style={input} /></label>
            </div>
            <label style={label}>Location<input value={evForm.location} onChange={(e) => setEvForm({ ...evForm, location: e.target.value })} style={input} /></label>
            <label style={label}>Description<textarea rows={3} value={evForm.description} onChange={(e) => setEvForm({ ...evForm, description: e.target.value })} style={input} /></label>
            <label style={label}>Your name / organization<input value={evForm.submitted_by} onChange={(e) => setEvForm({ ...evForm, submitted_by: e.target.value })} style={input} /></label>
            {evMsg && <p style={{ color: GREEN }}>{evMsg}</p>}
            <button type="submit" style={{ background: GREEN, color: 'white', border: 'none', padding: '12px 22px', borderRadius: 24, fontWeight: 800, cursor: 'pointer' }}>
              Submit event
            </button>
          </form>
        </details>
      </main>
    </div>
  );
}
