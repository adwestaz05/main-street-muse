import Seo from '../components/Seo';
import TrustPage, { H2 } from '../components/TrustPage';

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy policy — Main & Muse" description="Plain language: Main & Muse collects as little as possible, never sells your information, and visitors don't need an account." path="/privacy/" />
    <TrustPage title="Privacy policy" intro="Plain language: we collect as little as possible, we never sell your information, and visitors don't need an account.">
      <p><em>Last updated December 28, 2026.</em></p>
      <H2>Visitors</H2>
      <p>You can browse maps, town pages, events, and the day planner without an account and without giving us your name or email. If you tap "Near me," your device asks permission and your location is used on your device to show what's close — it is not stored on our servers. If you claim a coupon, we store the coupon code, the shop, and whether it was redeemed, so the shop can count redemptions; the code is not tied to your identity.</p>
      <H2>Businesses</H2>
      <p>When you add or claim a listing, we store the business information you provide (name, hours, photos, menu, specials) and a contact email for verification and account messages. Premium page owners edit with a private code; we store only a hashed version of that code. Coupon settings and redemption counts belong to your shop and are shown to you.</p>
      <H2>What we never do</H2>
      <p>We never sell personal information. We never share your contact details with other businesses or advertisers. We don't run third-party ad trackers.</p>
      <H2>Service providers</H2>
      <p>We use a small number of providers to run the guide: map tiles (Mapbox), hosting (Cloudflare), and our database (Supabase). They process data only to provide those services.</p>
      <H2>Photos and listings</H2>
      <p>Listings compiled from public sources are labeled as unclaimed until the owner claims the page. We only display a photo of a named business when its source and license are on record; otherwise we show a branded placeholder. Owners can replace photos, correct information, or request removal at any time — contact us and we'll act promptly.</p>
      <H2>Your choices</H2>
      <p>Ask us to correct or delete your business information, or to remove a listing, via the contact page. We'll confirm when it's done.</p>
    </TrustPage>
    </>
  );
}
