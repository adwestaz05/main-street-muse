import Seo from '../components/Seo';
import Link from 'next/link';
import TrustPage, { H2 } from '../components/TrustPage';

export default function Terms() {
  return (
    <>
      <Seo title="Terms of use — Main & Muse" description="The short, fair version: Main & Muse is free for visitors, free listings — no card, no contract, free while your town is in the guide — and paid plans carry no long-term contract." path="/terms/" />
    <TrustPage title="Terms of use" intro="The short, fair version: free for visitors, free listings while your town is in the guide, paid plans with no long-term contract.">
      <p><em>Last updated January 1, 2027.</em></p>
      <H2>The guide</H2>
      <p>Main & Muse is a visitor guide. We work to keep hours, events, and details accurate, but businesses change — please confirm before traveling for something specific. Event dates marked approximate should be confirmed with the organizer.</p>
      <H2>Free listings</H2>
      <p>Any legitimate local business, service provider, church, or nonprofit may list free — no card, no contract; free while your town is in the guide. We review submissions before they appear and may decline or remove listings that are inaccurate, misleading, or not a fit for a family visitor guide.</p>
      <H2>Premium plans</H2>
      <p>Premium Page and Premium Plus are monthly plans at the prices shown on our <Link href="/pricing">pricing page</Link>, including any introductory period stated there. No setup fee and no long-term contract — cancel anytime and your page stays up through the paid period, then returns to a free listing. Founding-town introductory pricing applies for the first 3 months stated at signup, then the regular monthly rate applies.</p>
      <H2>Coupons</H2>
      <p>Coupons are offers from the individual shop, on the terms the shop sets (expiry, limits). A coupon code is one-time use. Shops honor their own offers; tell us if one isn't honored and we'll follow up.</p>
      <H2>Your content</H2>
      <p>Photos and text you add to your page remain yours. By adding them you give us permission to display them in the guide. Don't upload content you don't have the right to use.</p>
      <H2>Reviews</H2>
      <p>Visitor reviews are moderated before appearing. Keep them honest and about your experience.</p>
      <H2>Changes</H2>
      <p>If we change these terms materially, we'll update this page and note the date. Questions: <Link href="/contact">contact us</Link>.</p>
    </TrustPage>
    </>
  );
}
