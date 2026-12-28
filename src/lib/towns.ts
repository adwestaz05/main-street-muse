// Town registry — adding a town = one entry here + seeded businesses with
// that town slug in Supabase. See docs/NEW-TOWN.md for the full playbook.
export type HistoricSite = {
  name: string; year: string; lat: number; lng: number; address: string; blurb: string;
};
export type Town = {
  slug: string; name: string; state: string; tagline: string;
  center: { lat: number; lng: number }; zoom: number;
  heroPhoto: string; history: HistoricSite[]; comingSoon?: boolean;
  photos: { src: string; caption: string }[];
  facts: { label: string; value: string }[];
  story: string[];
  didYouKnow: string[];
  chamber: { name: string; blurb: string; website?: string; email?: string; phone?: string };
};

export const TOWNS: Town[] = [
  {
    slug: 'galena',
    name: 'Galena',
    state: 'IL',
    tagline: 'The town that time forgot — in the best way.',
    center: { lat: 42.4167, lng: -90.4290 },
    zoom: 16.8,
    heroPhoto: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1400',
    photos: [
      { src: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=900', caption: 'Cafés and coffee bars on Main Street' },
      { src: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=900', caption: 'Brick storefronts from the 1840s and 1850s' },
      { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900', caption: 'Dinner in the historic district' },
    ],
    facts: [
      { label: 'Founded', value: '1826' },
      { label: 'Population', value: '≈3,300' },
      { label: 'County', value: 'Jo Daviess' },
      { label: 'Historic district', value: '85% of town' },
      { label: 'Civil War generals', value: 'Nine' },
      { label: 'Named for', value: 'Lead ore (galena)' },
    ],
    story: [
      'Galena boomed on lead. In the 1820s miners rushed to the hills of Jo Daviess County, and by the 1840s the district produced most of the lead in the United States. Steamboats crowded the Galena River, Main Street filled with brick warehouses and hotels, and for a moment Galena rivaled Chicago in size.',
      'When lead prices fell and the river silted up, the money to rebuild never came — so the 1840s and 1850s town simply stayed. Today about 85% of Galena sits inside its National Register historic district, one of the highest ratios of any American city.',
      'Its most famous resident arrived in 1860 to clerk in his father’s leather store: Ulysses S. Grant. He left in 1861, ended the Civil War, and came home to a house grateful citizens bought him on Bouthillier Street. Eight other Galena men also rose to general — nine in all, from a town of a few thousand.',
    ],
    didYouKnow: [
      'Galena is named for galena, the mineral form of lead sulfide — the town is literally named after what it mined.',
      'At its 1840s peak, the Galena district produced roughly 80% of all the lead made in the United States.',
      'Nine Galena men became Civil War generals — including Ulysses S. Grant, who had been clerking in his father’s leather store.',
      'The DeSoto House Hotel (1855) is Illinois’ oldest operating hotel; Lincoln spoke from its balcony and Grant ran his 1868 presidential campaign from its rooms.',
      'Galena was preserved by hard times: when the lead boom ended, there was no money to tear down and rebuild, so the Victorian town survived intact.',
      'The Dowling House (1826) is Galena’s oldest building — a limestone trading post from the first lead-rush years.',
      'Main Street curves because it follows the base of the bluffs along the Galena River — the whole downtown is a three-block canyon of 1840s–50s brick.',
    ],
    chamber: {
      name: 'Galena Area Chamber of Commerce',
      blurb: 'The chamber connects Galena’s shops, services, churches, and civic groups — and helps visitors discover them. Main Street Muse partners with chambers to bring measurable foot traffic to member businesses.',
    },
    history: [
      { name: 'Dowling House', year: '1826', lat: 42.4171047, lng: -90.4269886, address: '220 Diagonal St',
        blurb: "Galena's oldest building — a limestone trading post and miner's home from the lead-boom days." },
      { name: 'Old Market House', year: '1845', lat: 42.4157466, lng: -90.4273898, address: '123 N Commerce St',
        blurb: "One of the Midwest's oldest market houses: farmers sold produce here, city offices sat upstairs, and the basement was the jail." },
      { name: 'DeSoto House Hotel', year: '1855', lat: 42.4146594, lng: -90.4297195, address: '230 S Main St',
        blurb: "Illinois' oldest operating hotel. Lincoln and Douglas spoke from its balcony; Grant ran his 1868 presidential campaign from rooms 209 and 211." },
      { name: 'Galena History Museum', year: '1858', lat: 42.4155656, lng: -90.4303199, address: '211 S Bench St',
        blurb: "Merchant Daniel Barrows' Italianate mansion, now the Galena & U.S. Grant Museum — lead mining, the Civil War, and nine generals from one small town." },
      { name: 'Ulysses S. Grant Home', year: '1860', lat: 42.4112570, lng: -90.4243948, address: '500 Bouthillier St',
        blurb: 'Galena citizens gave this Italianate home to General Grant in 1865 when he returned from the Civil War; preserved as a state historic site.' },
      { name: 'Elihu B. Washburne House', year: '1843', lat: 42.4105051, lng: -90.4271103, address: '908 Third St',
        blurb: "Home of congressman and Secretary of State Elihu Washburne, Grant's political mentor and neighbor." },
    ],
  },
  // Next towns land here (comingSoon until businesses are seeded):
  // { slug: '...', name: '...', state: '..', tagline: '...', center: {...}, zoom: 16.8,
  //   heroPhoto: 'https://...', history: [...], comingSoon: true },
];

export const DEFAULT_TOWN = TOWNS[0];
export function getTown(slug?: string | null): Town {
  return TOWNS.find((t) => t.slug === slug && !t.comingSoon) || DEFAULT_TOWN;
}
export function townFromUrl(): Town {
  if (typeof window === 'undefined') return DEFAULT_TOWN;
  return getTown(new URLSearchParams(window.location.search).get('town'));
}

// Featured on the landing page — rotate monthly (any town / any shop).
export const FEATURED_TOWN_SLUG = 'galena';
export const FEATURED_SHOP = {
  slug: 'galena-candle-co', name: 'Galena Candle Co.', townSlug: 'galena',
  townLabel: 'Galena, IL', category: 'Shopping',
  blurb: 'Hand-poured candles in the heart of the historic district — the kind of shop you smell before you see.',
  special: '15% off any 2 candles',
  photo: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=900',
};
