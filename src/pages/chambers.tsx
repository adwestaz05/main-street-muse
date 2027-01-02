import Seo from '../components/Seo';
import { LineIcon, IconTile } from '../components/Icons';
import Link from 'next/link';
import { LogoSeal } from '../components/Logo';
import { AiAnswerSection } from '../components/AiAnswer';
import { VeteranSection } from '../components/Veteran';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Turnstile } from '../components/Turnstile';
import { submitForm } from '../lib/submit';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F', BG = '#F2F5F8', SLATE = '#3D4A5C';
const serif = "Georgia, 'Times New Roman', serif";

const BENEFITS = [
  { icon: 'map', title: 'A visitor guide your town deserves', body: 'Interactive map with licensed shop photos where owners supply them (branded placeholders otherwise), a talk-to-it day planner, historic markers, events, churches, and services — free for visitors, no app download, works on any phone.' },
  { icon: 'chart', title: 'Numbers you can report', body: 'QR coupons redeemed in-store give you countable foot traffic — real numbers for your city and your grant reports, not impressions.' },
  { icon: 'ticket', title: 'A living deals board', body: 'Today’s specials from member shops in one place, moving visitors shop to shop as they plan their day — with private per-shop counts and town totals shared only with permission.' },
  { icon: 'shop', title: 'Member value you can point to', body: 'Every member gets a free listing — no card, no contract; free while your town is in the guide. Shops without websites get a premium mini-website they control. Churches and nonprofits list free.' },
  { icon: 'accessible', title: 'Accessible by design', body: 'Step-free filtering where access is reported with a source and date, plus accessible-only planning — a guide every visitor can use, including the ones other guides forget.' },
  { icon: 'palette', title: 'A website for every member shop', body: 'Shops without websites choose from six premium designs, edit their own content, and we help them avoid matching a same-category neighbor. Your main street looks as good online as it does in person.' },
  { icon: 'handshake', title: 'Founding-town partnership', body: 'We seed your town, verify listings by hand, and keep events current weekly. You introduce us to members — we do the work.' },
  { icon: 'dollar', title: '$50 finder’s fee', body: 'For every business you refer that becomes a paying Premium member, your chamber earns a $50 finder’s fee, paid after that shop’s first full-price paid month clears. Your recommendation pays your organization back.' },
];

export default function Chambers() {
  const [wf, setWf] = useState({ org: '', town: '', name: '', email: '', phone: '', message: '' });
  const [wmsg, setWmsg] = useState('');
  const [wsaving, setWsaving] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  async function submitWalkthrough(e: React.FormEvent) {
    e.preventDefault(); setWsaving(true); setWmsg('');
    const payload = {
      business_slug: 'chamber-walkthrough', name: wf.name, email: wf.email, phone: wf.phone,
      message: `Walkthrough request — ${wf.org}, ${wf.town}. ${wf.message}`.trim(),
    };
    const result = await submitForm('chamber-walkthrough', payload, turnstileToken, async () => {
      const { error } = await supabase.from('business_claims').insert(payload);
      return { error };
    });
    setWsaving(false);
    if (!result.ok) setWmsg('That did not send — please email contact@mainandmuse.com and mention your town.');
    else { setWmsg('Received \u2713 We will reply within two business days to set up your 15-minute walkthrough.'); setWf({ org: '', town: '', name: '', email: '', phone: '', message: '' }); }
  }
  const wInput: React.CSSProperties = { width: '100%', padding: '13px 15px', minHeight: 50, borderRadius: 8, border: '1.5px solid #B9C7D8', marginTop: 6, boxSizing: 'border-box', fontSize: 16, background: 'white', color: '#2E3440' };
  const wLabel: React.CSSProperties = { display: 'block', marginBottom: 14, fontSize: 15, fontWeight: 700, color: NAVY, textAlign: 'left' };
  return (
    <div style={{ background: BG, minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#2E3440' }}>
      <Seo title="For chambers & tourism bureaus — Main & Muse" description="A free visitor guide for your town: interactive map, day planner, deals board, and QR coupons that give chambers countable foot traffic to report." path="/chambers/" />
      <header style={{ background: `linear-gradient(135deg,${DEEP},${NAVY})`, color: 'white', padding: '44px 20px 38px', textAlign: 'center', borderBottom: `3px solid ${BRASS}` }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><LogoSeal size={76} /></div>
        <p style={{ letterSpacing: 3, fontSize: 12, fontWeight: 800, color: '#FFD9A8', margin: '0 0 8px' }}>FOR CHAMBERS & ECONOMIC DEVELOPMENT</p>
        <h1 style={{ fontFamily: serif, fontSize: 38, lineHeight: 1.15, margin: '0 auto 12px', maxWidth: 640 }}>Your town, beautifully easy to explore.</h1>
        <p style={{ color: '#D7E1EE', lineHeight: 1.65, maxWidth: 600, margin: '0 auto 22px', fontSize: 17 }}>
          Main & Muse is a free visitor guide built for small towns — and a measurable foot-traffic engine for the shops on your main street. No cost to your chamber. Ever.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/town/galena/" style={{ background: BRASS, color: '#2E3440', textDecoration: 'none', padding: '14px 26px', borderRadius: 12, fontWeight: 900 }}>See a live town guide</Link>
          <Link href="#walkthrough" style={{ background: 'transparent', color: 'white', border: '2px solid #8FA5C0', textDecoration: 'none', padding: '12px 24px', borderRadius: 12, fontWeight: 800 }}>Book a 15-minute walkthrough</Link>
        </div>
      </header>

      <main style={{ maxWidth: 980, margin: '0 auto', padding: '34px 20px 10px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: 16 }}>
          {BENEFITS.map((b) => (
            <section key={b.title} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 22, display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: 10 }}><IconTile name={b.icon} /></div>
              <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 21, margin: '0 0 8px' }}>{b.title}</h2>
              <p style={{ color: SLATE, lineHeight: 1.65, margin: 0 }}>{b.body}</p>
            </section>
          ))}
        </div>

        <section style={{ background: NAVY, color: 'white', borderRadius: 12, padding: '30px 26px', margin: '26px 0', textAlign: 'center' }}>
          <h2 style={{ fontFamily: serif, fontSize: 28, margin: '0 0 10px' }}>How the partnership works</h2>
          <p style={{ color: '#D7E1EE', lineHeight: 1.7, maxWidth: 680, margin: '0 auto 18px' }}>
            1. We build your town guide and seed verified listings. &nbsp;2. You link to it from your visitor page and introduce member shops. &nbsp;3. Visitors plan days and redeem coupons in-store. &nbsp;4. You get town-level redemption totals shops agree to share — and a $50 finder’s fee for every referred shop that goes Premium, paid after its first full-price paid month clears.
          </p>
          <Link href="/pricing" style={{ color: '#FFD9A8', fontWeight: 800 }}>See what shops pay (free listing included) →</Link>
        </section>

        <AiAnswerSection />

        <VeteranSection />


        <section id="walkthrough" style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '28px 24px', margin: '26px auto', maxWidth: 640 }}>
          <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 26, margin: '0 0 8px', textAlign: 'center' }}>Book a 15-minute walkthrough</h2>
          <p style={{ color: SLATE, lineHeight: 1.65, textAlign: 'center', margin: '0 0 20px' }}>Tell us your town and organization. A person answers — we reply within two business days.</p>
          <form onSubmit={submitWalkthrough}>
            <label style={wLabel}>Organization *<input required value={wf.org} onChange={(e) => setWf({ ...wf, org: e.target.value })} style={wInput} placeholder="Chamber, tourism board, EDC…" /></label>
            <label style={wLabel}>Town &amp; state *<input required value={wf.town} onChange={(e) => setWf({ ...wf, town: e.target.value })} style={wInput} /></label>
            <label style={wLabel}>Your name *<input required value={wf.name} onChange={(e) => setWf({ ...wf, name: e.target.value })} style={wInput} /></label>
            <label style={wLabel}>Email *<input required type="email" value={wf.email} onChange={(e) => setWf({ ...wf, email: e.target.value })} style={wInput} /></label>
            <label style={wLabel}>Phone<input value={wf.phone} onChange={(e) => setWf({ ...wf, phone: e.target.value })} style={wInput} /></label>
            <label style={wLabel}>Anything we should know?<textarea rows={3} value={wf.message} onChange={(e) => setWf({ ...wf, message: e.target.value })} style={wInput} /></label>
            <Turnstile onToken={setTurnstileToken} />
            {wmsg && <p role="status" style={{ color: wmsg.startsWith('Received') ? NAVY : '#b00', lineHeight: 1.55 }}>{wmsg}</p>}
            <button disabled={wsaving} type="submit" style={{ background: COPPER, color: 'white', border: 'none', padding: '14px 26px', borderRadius: 12, fontWeight: 900, cursor: 'pointer', minHeight: 52, width: '100%' }}>{wsaving ? 'Sending…' : 'Request my walkthrough'}</button>
          </form>
        </section>

        <section style={{ textAlign: 'center', padding: '26px 0 36px' }}>
          <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 26, margin: '0 0 8px' }}>Founding towns are onboarding now</h2>
          <p style={{ color: SLATE, lineHeight: 1.65, maxWidth: 560, margin: '0 auto 18px' }}>Galena, Illinois · Fredericksburg, Texas · Cottonwood, Arizona — and room for yours. A person answers, usually our founder.</p>
          <Link href="/contact" style={{ background: COPPER, color: 'white', textDecoration: 'none', padding: '14px 28px', borderRadius: 12, fontWeight: 900, display: 'inline-block' }}>Bring Main & Muse to your town</Link>
        </section>
      </main>

      <footer style={{ background: DEEP, color: '#B9C7D8', padding: '26px 20px', textAlign: 'center', fontSize: 14 }}>
        <p style={{ margin: 0 }}>
          <Link href="/" style={{ color: '#FFD9A8' }}>Home</Link> · <Link href="/about" style={{ color: '#FFD9A8' }}>About</Link> ·{' '}
          <Link href="/pricing" style={{ color: '#FFD9A8' }}>Pricing</Link> · <Link href="/contact" style={{ color: '#FFD9A8' }}>Contact</Link> ·{' '}
          <Link href="/privacy" style={{ color: '#FFD9A8' }}>Privacy</Link> · <Link href="/terms" style={{ color: '#FFD9A8' }}>Terms</Link>
        </p>
        <p style={{ margin: '8px 0 0' }}>© 2027 Main & Muse. All rights reserved.</p>
      </footer>
    </div>
  );
}
