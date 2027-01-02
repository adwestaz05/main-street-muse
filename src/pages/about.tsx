import Seo from '../components/Seo';
import Link from 'next/link';
import TrustPage, { H2 } from '../components/TrustPage';

export default function About() {
  return (
    <>
      <Seo title="About Main & Muse — one guide, many main streets" description="Main & Muse is a free visitor guide built for America's small towns and the shops that make them worth the drive — real shops, real photos, countable foot traffic." path="/about/" />
    <TrustPage title="About Main & Muse" intro="One guide, many main streets — a free visitor guide built for America's small towns, and the shops that make them worth the drive.">
      <p>Main & Muse helps visitors explore a small town the way a local friend would show it: an interactive map of real shops with real photos, a day planner you can talk to, historic-site markers that read like plaques, town events, churches, and the service providers every town runs on.</p>
      <H2>Why we built it</H2>
      <p>Big travel apps are built for big cities. Small towns — the historic, walkable, family-shop kind — get a pin and a paragraph. Meanwhile the shops on those main streets often have no website at all, and no way to know whether visitor marketing actually brings anyone through the door.</p>
      <p>So we built the guide we'd want as visitors, and the proof shops deserve as businesses: premium pages that act as a mini-website for shops without one, and QR coupons visitors redeem in-store, so owners can count the foot traffic instead of guessing.</p>
      <H2>How it works</H2>
      <p><strong>Visitors</strong> use it free — no account needed. <strong>Businesses</strong> get a free listing — no card, no contract; free while your town is in the guide. Churches and nonprofits list free. Shops that want a full page, a gold map marker, and coupon controls choose a <Link href="/pricing">Premium plan</Link> — no setup fee, no long-term contract, cancel anytime.</p>
      <p><strong>Chambers and tourism partners</strong> get a better visitor guide for their town at no cost, with member discovery, a shared events calendar, and real redemption numbers to report.</p>
      <H2>Accessibility is first-class</H2>
      <p>Step-free filtering, accessible-only planning, and honest labels when accessibility is unknown — because a great day in a small town should be plannable by everyone.</p>
      <H2>Who's behind it</H2>
      <p>Main & Muse was founded by Andrew, who grew up on a farm in Lexington, Kentucky and spent 20+ years in business intelligence before building tools for small businesses. He runs it personally — when a shop claims its page or a chamber writes in, a person answers.</p>
      <p>Want your town on the map, or your shop claimed? <Link href="/contact">Say hello</Link> or <Link href="/claim">claim your page</Link>.</p>
    </TrustPage>
    </>
  );
}
