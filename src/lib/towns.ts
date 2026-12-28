// Town registry — adding a town = one entry here + seeded businesses with
// that town slug in Supabase. See docs/NEW-TOWN.md for the full playbook.
export type HistoricSite = {
  name: string; year: string; lat: number; lng: number; address: string; blurb: string;
};
export type Town = {
  slug: string; name: string; state: string; tagline: string;
  center: { lat: number; lng: number }; zoom: number;
  heroPhoto: string; history: HistoricSite[]; comingSoon?: boolean;
};

export const TOWNS: Town[] = [
  {
    slug: 'galena',
    name: 'Galena',
    state: 'IL',
    tagline: 'The town that time forgot — in the best way.',
    center: { lat: 42.4167, lng: -90.4290 },
    zoom: 16.8,
    heroPhoto: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1400',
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
