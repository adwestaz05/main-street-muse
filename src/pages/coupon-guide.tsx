import Seo from '../components/Seo';
import Link from 'next/link';
import { LogoLockup } from '../components/Logo';

const step: React.CSSProperties = { background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: '18px 20px', marginBottom: 14 };
const h2: React.CSSProperties = { fontFamily: 'Georgia, serif', color: '#1B2A4A', fontSize: 22, margin: '0 0 8px' };
const p: React.CSSProperties = { lineHeight: 1.7, color: '#2E3440', fontSize: 17, margin: '0 0 8px' };

export default function CouponGuide() {
  return (
    <div style={{ background: '#F2F5F8', minHeight: '100vh' }}>
      <Seo title="Coupons, in plain English — Main & Muse shop guide" description="How Main & Muse coupons work for shop owners: you write the special, customers tap once for a QR code, staff redeem it at the counter, and you see the proof." path="/coupon-guide/" />
      <div style={{ maxWidth: 680, margin: '0 auto', padding: 20 }}>
        <Link href="/" style={{ color: '#1B2A4A', fontSize: 15 }}>← Home</Link>
        <div style={{ margin: '14px 0' }}><LogoLockup size={44} subtitle="Shop owner guide" /></div>
        <h1 style={{ fontFamily: 'Georgia, serif', color: '#1B2A4A', fontSize: 34, margin: '8px 0 6px' }}>
          Coupons, in plain English
        </h1>
        <p style={{ ...p, fontSize: 18 }}>
          One special, one tap for your customer, one code at your counter. No app for them, no scanner to buy for you.
        </p>

        <section style={step}>
          <h2 style={h2}>1. You write your special</h2>
          <p style={p}>Open your edit page (we send you a private code) and type your special in one line — for example, “Free cinnamon roll with any entrée.” That line is your coupon offer.</p>
          <p style={p}>You choose: coupon on or off, how many days a code stays good (1–90), and a limit like “first 50 customers.” You also set a <strong>staff PIN</strong> there — your counter staff enter it to redeem, so a customer can’t redeem their own code.</p>
        </section>

        <section style={step}>
          <h2 style={h2}>2. Your customer taps once</h2>
          <p style={p}>On your page they tap <strong>“Get my coupon code.”</strong> They instantly get a QR code and a short code like <strong>MSM-4K7P2Q</strong>, saved on their phone. No account, no password, nothing to install.</p>
        </section>

        <section style={step}>
          <h2 style={h2}>3. At your counter</h2>
          <p style={p}>They show the QR code. Your staff opens <strong>/redeem</strong> on any phone or tablet, scans it or types the short code, then enters your <strong>staff PIN</strong> to redeem. It tells you if the code was already used, expired, or your limit was reached.</p>
          <p style={p}>Each code works <strong>once</strong>. Nobody can screenshot and reuse it.</p>
        </section>

        <section style={step}>
          <h2 style={h2}>4. You see the proof</h2>
          <p style={p}>Your counts — codes given out, redeemed, and still out there — stay private to your shop and show right in your edit page under “Your coupon.” That is foot traffic you can count — not a promise, a number.</p>
        </section>

        <section style={step}>
          <h2 style={h2}>Good to know</h2>
          <p style={p}>• One active special at a time keeps it simple. Change the line anytime; new codes use the new special.</p>
          <p style={p}>• Turn the coupon off with one switch whenever you like — holidays, busy weekends, anytime.</p>
          <p style={p}>• Stuck? A person answers. <Link href="/contact" style={{ color: '#9A4E20', fontWeight: 700 }}>Contact us</Link> and we will walk you through it.</p>
        </section>
      </div>
    </div>
  );
}
