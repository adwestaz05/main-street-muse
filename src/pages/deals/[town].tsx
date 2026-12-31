import Deals from '../deals';
import { TOWNS } from '../../lib/towns';

// Per-town deals pages prerendered with unique title/H1/meta/canonical
// (/deals/<town>/) so each town's deals are indexable, not one Galena shell.
export async function getStaticPaths() {
  return {
    paths: TOWNS.filter((t) => !t.comingSoon).map((t) => ({ params: { town: t.slug } })),
    fallback: false,
  };
}
export async function getStaticProps({ params }: { params: { town: string } }) {
  return { props: { townSlug: params.town } };
}
export default function TownDeals({ townSlug }: { townSlug: string }) {
  return <Deals townSlug={townSlug} />;
}
