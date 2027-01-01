import Seo from '../components/Seo';
import Link from 'next/link';
import TrustPage, { H2 } from '../components/TrustPage';

export default function Contact() {
  return (
    <>
      <Seo title="Contact Main & Muse" description="Questions from shops, chambers, tourism bureaus, or visitors? A person answers — tell us your town and what you need." path="/contact/" />
    <TrustPage title="Contact us" intro="A person answers — usually Andrew himself. Tell us your town and what you need.">
      <H2>Shops & service providers</H2>
      <p>Claim your free listing or set up a Premium Page: <Link href="/claim">claim your page</Link> (two minutes, we verify by hand so nobody can claim someone else's shop). Not listed yet? <Link href="/add">Add your business free</Link>.</p>
      <H2>Chambers, tourism bureaus & economic development</H2>
      <p>Want your town in the guide, or a walkthrough for your board? Email <a href="mailto:contact@mainandmuse.com?subject=Our%20town%20in%20Main%20%26%20Muse">contact@mainandmuse.com</a> and mention your town and organization — we'll reply with a short demo and founding-town details. There's no cost to the chamber.</p>
      <H2>Visitors</H2>
      <p>Spot something wrong — hours, a closed shop, an event date? Email <a href="mailto:contact@mainandmuse.com?subject=Something%20to%20fix">contact@mainandmuse.com</a> with the town and shop name, and we'll fix it. Event organizers can add events free from any town page.</p>
      <H2>What to expect</H2>
      <p>We reply within two business days. We never sell or share your information — see our <Link href="/privacy">privacy policy</Link>.</p>
    </TrustPage>
    </>
  );
}
