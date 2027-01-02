import Seo from '../components/Seo';
import { LineIcon, IconTile } from '../components/Icons';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogoSeal } from '../components/Logo';
import { OwnerKeySection } from '../components/OwnerKey';
import { AiAnswerSection } from '../components/AiAnswer';
import { VeteranSection } from '../components/Veteran';
import { EarnedTrustRow } from '../components/EarnedTrust';
import { getRef } from '../lib/ref';

const GREEN = '#1B2A4A', BRICK = '#9A4E20', GOLD = '#C9973F', CREAM = '#F2F5F8';
const serif = "Georgia, 'Times New Roman', serif";

type Tier = {
  name: string; price: string; per: string; promo?: string; tagline: string; featured?: boolean;
  cta: string; href: string; code?: string; secondary?: { label: string; href: string }; features: string[];
};
const TIERS: Tier[] = [
  {
    name: 'Free Listing', price: '$0', per: 'no card, no contract',
    tagline: 'Free listing — no card, no contract; free while your town is in the guide. Get on the map: every shop, service, and church in town belongs here.',
    cta: 'Add your business free', href: '/add',
    features: [
      'Map pin (or services / churches directory) — branded placeholder until you supply a photo we may use',
      'Hours, phone, website & today’s special in your popup',
      'Claim your listing and turn coupons on, and your special joins the town deals board with a QR code',
      'Accessibility info shown when it is reported with a source and date — never guessed',
      'Included in the day planner’s recommendations',
      'Town page, history & events bring visitors to your door',
    ],
  },
  {
    name: 'Premium Page', price: '$49.99', per: 'per month', promo: 'First 3 months — then $79.99/mo',
    tagline: 'Your mini-website on Main Street — built for shops without one.',
    cta: 'Start Premium', href: 'https://buy.stripe.com/3cIfZh0r1aBFby53N11Jm09', code: 'FOUNDING49',
    secondary: { label: 'See an example page first', href: '/example' },
    features: [
      'Everything in Free, plus:',
      'Choose from 6 premium page designs — your colors, your photos, your story',
      'Full mini-website: story, photo gallery, menu or services & prices',
      'SEO optimization — we set it up for you so Google can find and read your page clearly (structured profile facts, no guessing)',
      'Answer-ready FAQ at setup — we write it from facts you confirm (coming soon as a self-serve section)',
      'Access, pet & service-animal facts with source and date once you confirm them — reported, never guaranteed',
      'Photo descriptions (alt text) added at setup + links from the map, deals board and planner',
      'Gold ★ premium marker · edit from your phone · coupon controls',
      'Customer reviews on your page (moderated)',
      'Call, text, directions & share buttons built in',
      'Private redemption counts in your monthly report — proof of foot traffic (owner dashboard coming soon)',
      'Page-views report — launching',
    ],
  },
  {
    name: 'Premium Plus', price: '$99.99', per: 'per month', promo: 'First 3 months — then $149.99/mo', featured: true,
    tagline: 'Founding early access for anchors of Main Street. Live now: featured planner boost + done-for-you help. Coming soon: campaign templates + automated reports — founding members get them first.',
    cta: 'Join founding Plus', href: 'https://buy.stripe.com/3cI9AT4HhdNR59H97l1Jm0a', code: 'FOUNDING99',
    features: [
      'Everything in Premium — including the SEO + AI-visibility foundation — plus:',
      'Live now: featured placement boost in day-planner recommendations',
      'Monthly AI & search visibility check — done for you by our team. We ask sample visitor questions, see who gets named, and send you the fix list',
      'Monthly foot-traffic & redemption report — we prepare it and send it to you. You don’t lift a finger',
      'Seasonal refresh of facts, FAQ & specials — we do it, within your 2 done-for-you updates a month',
      'Live now: priority support + up to 2 done-for-you page updates a month',
      'Coming soon: seasonal campaign templates + automated monthly report',
      'Intro price for your first 3 months, then the regular Plus rate; first access to new towns',
    ],
  },
];

const COMPARE: [string, string, string, string][] = [
  ['Map pin / directory listing', '✓', '✓', '✓'],
  ['Coupon QR specials (claimed listings, owner-enabled)', '✓', '✓ + controls', '✓ + campaigns (coming soon)'],
  ['Day planner inclusion', '✓', '✓', '★ Featured (live)'],
  ['Mini-website (story, menu, photos)', '—', '✓', '✓'],
  ['AI-visibility foundation (structured facts, FAQ, dated access facts, alt text)', '—', '✓ At setup', '✓ At setup'],
  ['SEO optimization — set up so Google can find & read your page', 'Listing only', '✓ We set it up for you', '✓ + monthly check by our team'],
  ['Monthly AI & search visibility check + fix list', '—', '—', '✓ Done for you by our team'],
  ['Self-edit from your phone', '—', '✓', '✓ + 2 updates/mo'],
  ['Gold premium marker', '—', '✓', '✓'],
  ['Reviews on your page (Premium only)', '—', '✓', '✓'],
  ['Redemption reporting (private)', '—', 'Monthly report', 'Monthly report — we prepare it for you'],
  ['Featured events placement', '—', '—', 'Coming soon'],
];

const PORTAL_URL = process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL || '';

export default function Pricing() {
  const [checkout, setCheckout] = useState<string | null>(null);
  // Stripe Payment Link params, resolved after mount (hydration-safe):
  // prefilled_promo_code applies the intro code automatically, and
  // client_reference_id carries the sales-rep ref code (else the town)
  // so the subscription can be attributed in Stripe.
  const [clientRef, setClientRef] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCheckout(params.get('checkout'));
    const town = params.get('town') || (() => { try { return localStorage.getItem('msm-town'); } catch { return null; } })();
    const ref = getRef() || (town && /^[a-z0-9-]{2,60}$/.test(town) ? town : null);
    setClientRef(ref);
  }, []);
  const tierHref = (t: Tier) => {
    if (!t.code) return t.href;
    const u = new URL(t.href);
    u.searchParams.set('prefilled_promo_code', t.code);
    if (clientRef) u.searchParams.set('client_reference_id', clientRef);
    return u.href;
  };
  return (
    <div style={{ background: CREAM, minHeight: '100vh', color: '#2E3440' }}>
      <Seo title="Pricing for shops & services — Main & Muse" description="Free listing — no card, no contract; free while your town is in the guide. Or choose a Premium Page mini-website with coupon controls and a gold map marker. No setup fee, no long-term contract." path="/pricing/" />
      <style>{`@media print { .no-print { display: none !important; } body { background: white; } }`}</style>
      <div style={{ maxWidth: 1020, margin: '0 auto', padding: '22px 20px 56px' }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" onClick={() => window.print()}
            style={{ background: 'white', color: GREEN, border: `1.5px solid ${GREEN}`, padding: '10px 18px', borderRadius: 6, fontWeight: 800, cursor: 'pointer', minHeight: 44 }}>
            Print / save as PDF
          </button>
        </div>

        {checkout === 'success' && (
          <div role="status" style={{ background: GREEN, color: 'white', border: `2px solid ${GOLD}`, borderRadius: 18, padding: '18px 20px', marginTop: 22, textAlign: 'center', lineHeight: 1.6 }}>
            <strong style={{ fontSize: 18 }}>Welcome to Main &amp; Muse — your subscription is active.</strong><br />
            We&apos;ll email your premium page setup steps shortly — watch for a message from contact@mainandmuse.com.
            Meanwhile, <Link href="/claim" style={{ color: GOLD, fontWeight: 800 }}>claim your business listing</Link> so we can build your page.
          </div>
        )}
        {checkout === 'cancelled' && (
          <div role="status" style={{ background: 'white', color: '#2E3440', border: '1px solid #D5DEE8', borderRadius: 18, padding: '16px 20px', marginTop: 22, textAlign: 'center', lineHeight: 1.6 }}>
            Checkout cancelled — no charge was made. Your free listing stays free, and founding intro pricing is here when you&apos;re ready.
          </div>
        )}

        <header style={{ textAlign: 'center', padding: '34px 10px 8px' }}>
          <h1 style={{ fontFamily: serif, fontSize: 'clamp(32px,6vw,50px)', color: GREEN, margin: '0 0 10px', lineHeight: 1.12 }}>
            Put your business on<br />the Main Street map
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.65, color: '#555', maxWidth: 680, margin: '0 auto' }}>
            Visitors already walk your street with a phone in hand. Main & Muse turns that
            phone into a guide to your door — with coupon specials redeemed in-store and counted,
            so you can see the foot traffic it brings.
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 18, margin: '32px 0 14px', alignItems: 'stretch' }}>
          {TIERS.map((t) => (
            <section key={t.name} style={{
              background: t.featured ? GREEN : 'white', color: t.featured ? 'white' : '#2E3440',
              border: t.featured ? `3px solid ${GOLD}` : '1px solid #D5DEE8',
              borderRadius: 12, padding: '28px 24px', position: 'relative',
              boxShadow: t.featured ? '0 14px 34px rgba(27,42,74,0.35)' : '0 4px 16px rgba(60,50,30,0.07)',
              display: 'flex', flexDirection: 'column',
            }}>
              {t.featured && (
                <span style={{ position: 'absolute', top: -15, left: '50%', transform: 'translateX(-50%)', background: GOLD, color: '#2E3440', fontWeight: 900, fontSize: 13, padding: '6px 16px', borderRadius: 6, whiteSpace: 'nowrap' }}>
                  ★ FOUNDING — EARLY ACCESS
                </span>
              )}
              <h2 style={{ fontFamily: serif, fontSize: 26, margin: '4px 0 2px', color: t.featured ? 'white' : GREEN }}>{t.name}</h2>
              <div style={{ margin: '8px 0' }}>
                <span style={{ fontFamily: serif, fontSize: 52, fontWeight: 800, color: t.featured ? GOLD : BRICK }}>{t.price}</span>
                <span style={{ color: t.featured ? '#B9C7D8' : '#5B6B7F', fontWeight: 600 }}> {t.per}</span>
              </div>
              {t.promo && (
                <p style={{ margin: '-2px 0 10px', fontWeight: 800, fontSize: 14, color: t.featured ? GOLD : BRICK }}>{t.promo}</p>
              )}
              <p style={{ lineHeight: 1.6, color: t.featured ? '#CBD8E6' : '#555', marginTop: 0 }}>{t.tagline}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 22px', lineHeight: 1.55, flex: 1 }}>
                {t.features.map((f) => (
                  <li key={f} style={{ padding: '6px 0 6px 26px', position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 0, color: t.featured ? GOLD : GREEN, fontWeight: 900 }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <a href={tierHref(t)} className="no-print" style={{
                display: 'block', textAlign: 'center', textDecoration: 'none', fontWeight: 900, fontSize: 16,
                padding: '14px 18px', borderRadius: 12,
                background: t.featured ? GOLD : GREEN, color: t.featured ? '#2E3440' : 'white',
              }}>
                {t.cta} →
              </a>
              {t.code && (
                <p className="no-print" style={{ textAlign: 'center', fontSize: 13.5, lineHeight: 1.55, margin: '10px 0 0', color: t.featured ? '#CBD8E6' : '#5B6B7F' }}>
                  Intro code{' '}
                  <strong style={{ color: t.featured ? GOLD : BRICK, letterSpacing: 0.5 }}>{t.code}</strong>{' '}
                  is applied for you at checkout — ends Mar 31, 2027 or first 100 shops.
                </p>
              )}
              {t.secondary && (
                <Link href={t.secondary.href} className="no-print" style={{
                  display: 'block', textAlign: 'center', marginTop: 10, fontWeight: 700, fontSize: 14.5,
                  color: t.featured ? GOLD : BRICK,
                }}>
                  {t.secondary.label}
                </Link>
              )}
            </section>
          ))}
        </div>

        <EarnedTrustRow />

        <p style={{ textAlign: 'center', color: '#5B6B7F', fontSize: 14 }}>
          Founding intro pricing for our first towns — the code shown on each plan is applied automatically at Stripe checkout; codes end Mar 31, 2027 or after the first 100 shops per plan. No setup fee, no long-term contract. After the first 3 intro months, Premium renews at $79.99/mo and Premium Plus at $149.99/mo (the then-current regular rates); cancel anytime before renewal and you keep access through the paid month — no cancellation fee.
        </p>

        <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 12, padding: '26px 22px', marginTop: 26, overflowX: 'auto' }}>
          <h2 style={{ fontFamily: serif, fontSize: 28, color: GREEN, marginTop: 0 }}>Compare the tiers</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15, minWidth: 560 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: `2px solid ${GREEN}` }}></th>
                {['Free', 'Premium $79.99', 'Plus $149.99'].map((h) => (
                  <th key={h} style={{ padding: '10px 8px', borderBottom: `2px solid ${GREEN}`, color: GREEN }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([row, a, b, c]) => (
                <tr key={row}>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E1E8F0', fontWeight: 600 }}>{row}</td>
                  {[a, b, c].map((v, i) => (
                    <td key={i} style={{ padding: '10px 8px', borderBottom: '1px solid #E1E8F0', textAlign: 'center', color: v === '—' ? '#bbb' : '#2E3440' }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={{ background: '#E4EBF2', border: '1px solid #D5DEE8', borderRadius: 12, padding: '22px 24px', marginTop: 20, lineHeight: 1.65 }}>
          <p style={{ margin: 0, color: '#2E3440' }}>
            <strong style={{ color: GREEN }}>SEO, in plain English:</strong> we set your page up so Google and AI assistants can find and read it clearly — the right facts, in the right places, kept current. Nobody can honestly promise you a #1 ranking, and we won’t. What we promise is the setup, the monthly check, and the fix list — <strong>done for you by our team.</strong>
          </p>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16, marginTop: 26 }}>
          {[
            ['ticket', 'Proof, not promises', 'Every deals-board redemption is counted at your counter by QR scan. If Main & Muse isn’t bringing people in, you’ll know — and so will we.'],
            ['repeat', 'Refer a neighbor, earn a month', 'When a referred business becomes a paying Premium member, both the referring member and the new member earn a free month. Chambers earn a finder’s fee on signups they bring in. Main Street grows together.'],
            ['town', 'Built for small towns', 'History markers, church listings, local services, events, accessibility — the whole town on one map, launching in Galena, Illinois and expanding town by town.'],
          ].map(([icon, title, text]) => (
            <div key={title} style={{ background: '#E4EBF2', border: '1px solid #D5DEE8', borderRadius: 12, padding: 24 }}>
              <IconTile name={icon} />
              <h3 style={{ fontFamily: serif, fontSize: 21, color: GREEN, margin: '10px 0 6px' }}>{title}</h3>
              <p style={{ color: '#555', lineHeight: 1.65, margin: 0 }}>{text}</p>
            </div>
          ))}
        </section>

        {PORTAL_URL && (
          <p className="no-print" style={{ textAlign: 'center', marginTop: 26 }}>
            Already a member?{' '}
            <a href={PORTAL_URL} style={{ color: BRICK, fontWeight: 800 }}>Manage or cancel your subscription</a>
            {' '}— self-serve, no phone call needed.
          </p>
        )}

        <OwnerKeySection />
        <AiAnswerSection />
        <VeteranSection />

        <footer style={{ textAlign: 'center', marginTop: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><LogoSeal size={64} dark={false} /></div>
          <div style={{ fontFamily: serif, fontSize: 24, color: GREEN }}>Main & Muse</div>
          <p style={{ color: '#5B6B7F', lineHeight: 1.6 }}>
            Hidden gems on main streets around the world.<br />
            <span className="no-print">
              <Link href="/about" style={{ color: BRICK, fontWeight: 700 }}>About</Link> ·{' '}
              <Link href="/town/galena" style={{ color: BRICK, fontWeight: 700 }}>Visit Galena</Link> ·{' '}
              <Link href="/add" style={{ color: BRICK, fontWeight: 700 }}>List free</Link>
            </span>
          </p>
          <p style={{ color: '#5B6B7F', fontSize: 14 }}>© 2027 Main & Muse. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
