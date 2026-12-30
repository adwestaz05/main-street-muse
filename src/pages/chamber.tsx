import { useEffect, useState } from 'react';
import { LineIcon, IconTile } from '../components/Icons';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { townFromUrl } from '../lib/towns';
import { LogoLockup } from '../components/Logo';
import { TownSelect } from '../components/TownSelect';

const GREEN = '#1B2A4A', BRICK = '#9A4E20', GOLD = '#C9973F';
const serif = "Georgia, 'Times New Roman', serif";

export default function Chamber() {
  const [town] = useState(() => townFromUrl());
  const [stats, setStats] = useState({ issued: 0, redeemed: 0, listings: 0 });
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.rpc('coupon_stats').then(({ data }) => {
      const rows = (data as any[]) || [];
      setStats((s) => ({
        ...s,
        issued: rows.reduce((a, r) => a + Number(r.issued), 0),
        redeemed: rows.reduce((a, r) => a + Number(r.redeemed), 0),
      }));
    });
    supabase.from('businesses').select('id,town,approved').then(({ data }) => {
      setStats((s) => ({ ...s, listings: ((data as any[]) || []).filter((b) => b.approved !== false && (b.town || 'galena') === town.slug).length }));
    });
  }, [town.slug]);

  async function partner(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('business_claims').insert({
      business_slug: `chamber-${town.slug}`, name: form.name, email: form.email,
      message: `Chamber partnership inquiry (${town.name}): ${form.message}`,
    });
    setMsg(error ? 'Could not send yet — please try again soon.' : 'Thanks! We will be in touch about partnering.');
    if (!error) setForm({ name: '', email: '', message: '' });
  }
  const input: React.CSSProperties = { width: '100%', padding: 11, borderRadius: 10, border: '1px solid #ccc', marginTop: 4, boxSizing: 'border-box' };
  const label: React.CSSProperties = { display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 12 };

  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh', color: '#2E3440' }}>
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '20px 20px 50px' }}>
        <Link href={`/town/${town.slug}`} style={{ color: GREEN, fontSize: 14 }}>← {town.name} town page</Link>
        <div style={{ margin: '16px 0 6px' }}><LogoLockup size={44} subtitle={`${town.name}, ${town.state}`} /></div>
        <div style={{ margin: '8px 0' }}><TownSelect current={town.slug} path='/chamber' /></div>
        <h1 style={{ fontFamily: serif, fontSize: 'clamp(30px,6vw,44px)', color: GREEN, margin: '10px 0 8px' }}>
          {town.chamber.name}
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.65, color: '#444', maxWidth: 700 }}>{town.chamber.blurb}</p>
        {(town.chamber.website || town.chamber.phone || town.chamber.email) && (
          <p style={{ color: '#555' }}>
            {town.chamber.website && <a href={town.chamber.website} target="_blank" rel="noopener noreferrer" style={{ color: GREEN, fontWeight: 700 }}>Chamber website →</a>}
            {town.chamber.phone && <> · {town.chamber.phone}</>}
            {town.chamber.email && <> · {town.chamber.email}</>}
          </p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, margin: '24px 0' }}>
          {[
            [String(stats.listings), 'local listings on the map'],
            [String(stats.issued), 'coupon specials claimed'],
            [String(stats.redeemed), 'redemptions counted in-store'],
          ].map(([v, l]) => (
            <div key={l} style={{ background: GREEN, color: 'white', borderRadius: 18, padding: 22, textAlign: 'center' }}>
              <div style={{ fontFamily: serif, fontSize: 38, fontWeight: 800, color: GOLD }}>{v}</div>
              <div style={{ color: '#B9C7D8', fontSize: 14, lineHeight: 1.4 }}>{l}</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontFamily: serif, fontSize: 30, color: GREEN }}>How the partnership works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 16 }}>
          {[
            ['shop', 'Members get discovered', 'Every chamber member can list free on the map and in the services & churches directories. Premium pages give shops without websites a mini-website they edit themselves.'],
            ['ticket', 'Foot traffic you can count', 'Coupon specials are redeemed by QR in-store and counted per business — real numbers for member reports, grant applications, and tourism boards, not guesswork.'],
            ['repeat', 'Referrals that reward', 'Members who refer another business earn a free premium month; the chamber earns a finder’s fee on premium signups it brings in. Everybody wins when Main Street grows.'],
            ['reservations', 'One town calendar', 'Festivals, markets, concerts, and community events in one place on the town page — submitted free, reviewed quickly, shared by visitors planning their day.'],
          ].map(([icon, title, text]) => (
            <div key={title} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 22 }}>
              <IconTile name={icon} />
              <h3 style={{ fontFamily: serif, fontSize: 20, color: GREEN, margin: '10px 0 6px' }}>{title}</h3>
              <p style={{ color: '#555', lineHeight: 1.65, margin: 0 }}>{text}</p>
            </div>
          ))}
        </div>

        <section style={{ background: '#E4EBF2', border: '1px solid #D5DEE8', borderRadius: 12, padding: '28px 24px', marginTop: 30 }}>
          <h2 style={{ fontFamily: serif, fontSize: 28, color: GREEN, marginTop: 0 }}>Partner with Main & Muse</h2>
          <p style={{ color: '#555', lineHeight: 1.65 }}>
            Chamber directors, tourism boards, and main-street associations: tell us about your town
            and we’ll set up your map, directories, event calendar, and member referral program.
          </p>
          <form onSubmit={partner}>
            <label style={label}>Your name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={input} /></label>
            <label style={label}>Email *<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} /></label>
            <label style={label}>About your town / chamber<textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={input}
              placeholder="Town, number of member businesses, what you’d like to accomplish…" /></label>
            {msg && <p style={{ color: GREEN, fontWeight: 600 }}>{msg}</p>}
            <button type="submit" style={{ background: BRICK, color: 'white', border: 'none', padding: '13px 24px', borderRadius: 12, fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>
              Start the conversation
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
