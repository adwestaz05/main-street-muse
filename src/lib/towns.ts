import { useEffect, useState } from 'react';

// Town registry — adding a town = one entry here + seeded businesses with
// that town slug in Supabase. See docs/NEW-TOWN.md for the full playbook.
export type HistoricSite = {
  name: string; year: string; lat: number; lng: number; address: string; blurb: string; photo?: string;
};
export type Town = {
  slug: string; name: string; state: string; tagline: string;
  // ISO country + currency for structured data / prices. Never assume
  // US/USD: St Andrews is GB/GBP. `state` is the display region
  // (US state code, or 'Scotland').
  country: string; currency: string;
  // IANA timezone for "open now" / planner day (Section D-20). Tuba City
  // is Navajo Nation: America/Denver (observes DST, unlike most of AZ).
  timezone: string;
  center: { lat: number; lng: number }; zoom: number;
  heroPhoto: string; history: HistoricSite[]; comingSoon?: boolean;
  // Showcase/preview town: fully explorable, but labeled everywhere as a
  // preview (not yet a partner town) so visitors never mistake it for a
  // launched Main & Muse town. Businesses are real + sourced; photos may
  // be illustrative placeholders until licensed/owned photos land.
  showcase?: boolean;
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
    country: 'US',
    currency: 'USD',
    timezone: 'America/Chicago',
    tagline: 'The town that time forgot — in the best way.',
    center: { lat: 42.4167, lng: -90.4290 },
    zoom: 16.8,
    heroPhoto: '/images/galena-main-street.webp',
    photos: [
      { src: '/images/galena-main-street.webp', caption: 'Illustrative photo — brick storefronts like Galena’s 1840s–50s Main Street' },
      { src: '/images/cafe-counter.webp', caption: 'Illustrative photo — a small-town café counter' },
      { src: '/images/step-free-entrance.webp', caption: 'Illustrative photo — a step-free shop entrance' },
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
      blurb: 'The chamber connects Galena’s shops, services, churches, and civic groups — and helps visitors discover them. Main & Muse partners with chambers to bring measurable foot traffic to member businesses.',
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

  {
    slug: 'fredericksburg-tx',
    name: 'Fredericksburg',
    state: 'TX',
    country: 'US',
    currency: 'USD',
    timezone: 'America/Chicago',
    tagline: 'German heritage, Texas wine, one very wide Main Street.',
    center: { lat: 30.2752, lng: -98.8720 },
    zoom: 16.2,
    heroPhoto: '/images/fredericksburg-cafe.webp',
    photos: [
      { src: '/images/fredericksburg-cafe.webp', caption: 'Illustrative photo — coffee on Main Street, limestone storefronts beyond' },
      { src: '/images/cafe-counter.webp', caption: 'Illustrative photo — a bakery café counter' },
      { src: '/images/step-free-entrance.webp', caption: 'Illustrative photo — a step-free shop entrance' },
    ],
    facts: [
      { label: 'Founded', value: '1846' },
      { label: 'Population', value: '≈11,900' },
      { label: 'County', value: 'Gillespie' },
      { label: 'Founded by', value: 'German settlers' },
      { label: 'Main Street', value: '150+ shops' },
      { label: 'Known for', value: 'Wine & peaches' },
    ],
    story: [
      'Fredericksburg began on May 8, 1846, when 120 German settlers arrived by wagon train from New Braunfels under John O. Meusebach. He named the Hill Country town for Prince Frederick of Prussia and laid it out the Rhine way: one long, wide Main Street, a central market square, and town lots paired with farmland outside town.',
      'In 1847 settlers built the octagonal Vereins Kirche in the middle of Main Street as shared church, school, meeting hall, and refuge, and Meusebach ratified a treaty with Penateka Comanche leaders that spring. The German imprint stayed: limestone buildings, Sunday houses for weekend church and trade, and churches anchoring social life.',
      'The twentieth century added a national story: native son Chester W. Nimitz commanded U.S. Pacific forces in WWII, and his grandfather\u2019s steamboat-fronted hotel became the National Museum of the Pacific War. Today Main Street holds 150+ shops, tasting rooms, and restaurants — the heart of Texas wine country.',
    ],
    didYouKnow: [
      'Fredericksburg was named for Prince Frederick of Prussia by John O. Meusebach, who led the first wagon train of 120 German settlers here in 1846.',
      'The Meusebach\u2013Comanche Treaty, ratified in Fredericksburg in May 1847, opened more than three million acres to settlement.',
      'Sunday houses — tiny second homes near church — let farm families stay in town for weekend worship and trade; they survive clustered near St. Mary\u2019s.',
      'Fleet Admiral Chester W. Nimitz, WWII Pacific commander, was born in this landlocked German town in 1885 — that is why the Pacific War museum is here.',
      'The Marktplatz has been the town center since 1846, with the Vereins Kirche replica at its heart.',
      'Chain stores are kept out of the National Historic District, so Main Street stays local.',
    ],
    chamber: {
      name: 'Fredericksburg Chamber of Commerce',
      blurb: 'The chamber and the Convention & Visitor Bureau help visitors discover Fredericksburg\u2019s shops, wineries, and restaurants. Main & Muse partners with chambers to bring measurable foot traffic to member businesses.',
    },
    history: [
      { name: 'Vereins Kirche', year: '1847', lat: 30.2752440, lng: -98.8723280, address: '100 W Main St (Marktplatz)',
        blurb: 'Octagonal "Society Church" — Fredericksburg\u2019s first public building, serving as church, school, meeting hall, and refuge. The replica houses local-history exhibits.' },
      { name: 'National Museum of the Pacific War', year: '1860', lat: 30.2723753, lng: -98.8683416, address: '328 E Main St',
        blurb: 'Charles Henry Nimitz\u2019s steamboat-facade hotel became the museum honoring his grandson, Fleet Admiral Chester W. Nimitz, and the Pacific war.' },
      { name: 'Pioneer Museum', year: '1934', lat: 30.2778878, lng: -98.8762278, address: '325 W Main St',
        blurb: 'A 3.5-acre complex — Kammlah House, a Sunday house, one-room school, and log cabin — interpreting German pioneer life.' },
      { name: 'Old Gillespie County Courthouse', year: '1882', lat: 30.2752977, lng: -98.8735534, address: '115 W Main St',
        blurb: 'Alfred Giles-designed native-limestone courthouse, in service until 1939, restored as the Pioneer Memorial Library.' },
      { name: 'St. Mary\u2019s Catholic Church', year: '1906', lat: 30.2771167, lng: -98.8769243, address: '306 W San Antonio St',
        photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/St._Mary%27s_Catholic_Church_July_2017_2_%28Main_Church%29.jpg/960px-St._Mary%27s_Catholic_Church_July_2017_2_%28Main_Church%29.jpg.webp', blurb: 'Gothic Revival native-stone "painted church" beside the older 1863 Marienkirche, known for stained glass and a painted interior.' },
      { name: 'Fort Martin Scott', year: '1848', lat: 30.2503273, lng: -98.8477470, address: '1606 E Main St',
        blurb: 'Restored U.S. Army frontier post, active 1848\u20131853, now a Texas Historical Commission state historic site.' },
    ],
  },
  {
    slug: 'cottonwood-az',
    name: 'Cottonwood',
    state: 'AZ',
    country: 'US',
    currency: 'USD',
    timezone: 'America/Phoenix',
    tagline: 'The walkable heart of Arizona wine country.',
    center: { lat: 34.7474, lng: -112.0272 },
    zoom: 16.4,
    heroPhoto: '/images/cottonwood-old-town.webp',
    photos: [
      { src: '/images/cottonwood-old-town.webp', caption: 'Illustrative photo — a desert old-town main street at golden hour' },
      { src: '/images/fredericksburg-cafe.webp', caption: 'Illustrative photo — coffee before the tasting rooms' },
      { src: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=900', caption: 'Verde Valley wine country' },
    ],
    facts: [
      { label: 'Founded', value: '1879' },
      { label: 'Population', value: '≈12,700' },
      { label: 'County', value: 'Yavapai' },
      { label: 'Elevation', value: '≈3,320 ft' },
      { label: 'Old Town', value: 'National Register' },
      { label: 'Known for', value: 'Wine tasting rooms' },
    ],
    story: [
      'Cottonwood began as a farm settlement in the 1870s along the Verde River, where a grove of cottonwood trees marked a natural campsite for travelers heading into the mountains. Settlers sold hay and produce to soldiers at Camp Verde and miners in Jerome, a post office opened in 1885, and in 1908 pioneers cleared Main Street with a mule team.',
      'The defining chapter came with copper. When the Clarkdale and Clemenceau smelters rose in the 1910s as company towns where workers could own neither home nor business, independent Cottonwood became the place people chose for freedom. Its Main Street filled with masonry storefronts — rebuilt fireproof after the 1925 blaze — that still line Old Town today.',
      'When the Clemenceau smelter closed in 1936, the Cottonwood Women\u2019s Club fed families and raised money for the WPA-built Civic Center. Cottonwood incorporated in 1960 and grew into the Verde Valley\u2019s hub. Today Old Town\u2019s walkable blocks hold a dozen wine tasting rooms, chef-run restaurants, and antique and gift shops, minutes from the thousand-year-old Sinagua pueblo at Tuzigoot.',
    ],
    didYouKnow: [
      'Cottonwood took its name from a circle of 16 cottonwood trees near the Verde River where travelers camped and rested their horses.',
      'Main Street was created in 1908 when Charles Stemmer and Alonzo Mason dragged a mule team through the brush to clear it.',
      'Old Town was the independent town between two company towns — in Clarkdale and Clemenceau, residents could not own their home or a business.',
      'A 1925 fire destroyed every building on one side of Main Street; afterward fire codes barred wood construction, which is why Old Town is masonry.',
      'Tuzigoot means "crooked water" in Apache, for the river bend below the pueblo; the copper company sold the site to the county for one dollar so it could become a national monument.',
    ],
    chamber: {
      name: 'Greater Verde Valley Chamber of Commerce',
      blurb: 'The regional chamber runs two visitor centers in Cottonwood and connects Verde Valley shops, tasting rooms, and services. Main & Muse partners with chambers to bring measurable foot traffic to member businesses.',
    },
    history: [
      { name: 'Tuzigoot National Monument', year: 'c. 1125', lat: 34.7710770, lng: -112.0253378, address: '25 Tuzigoot Rd, Clarkdale',
        blurb: 'Largest, best-preserved Sinagua pueblo ruin in the Verde Valley — about 110 rooms on a limestone ridge above the Verde River, designated a national monument in 1939.' },
      { name: 'Cottonwood Commercial Historic District', year: '1908', lat: 34.7474000, lng: -112.0272000, address: '712\u20131124 N Main St',
        blurb: 'Main Street created in 1908; early-20th-century masonry storefronts listed on the National Register in 2000.' },
      { name: 'Rialto Theater Building', year: '1923', lat: 34.7473484, lng: -112.0275651, address: '914 N Main St',
        blurb: 'Historic movie theater, now home to The Tavern Grille.' },
      { name: 'Cottonwood Civic Center', year: '1939', lat: 34.7460837, lng: -112.0271381, address: '805 N Main St',
        blurb: 'Built by WPA workers with money raised by the Cottonwood Women\u2019s Club, who also fed families after the Clemenceau smelter closed in 1936.' },
      { name: 'Old Cottonwood Jail', year: '1929', lat: 34.7496040, lng: -112.0272740, address: '1101 N Main St',
        blurb: 'River-rock jail marking the Old Town end of the Jail Trail to Dead Horse Ranch State Park.' },
      { name: 'Clemenceau Heritage Museum', year: '1923', lat: 34.7402868, lng: -112.0268412, address: '1 N Willard St',
        blurb: 'Free museum in the former Clemenceau Public School, with the restored 1918 bank/post office and a working model-railroad diorama.' },
    ],
  },
  {
    slug: 'tuba-city-az',
    name: 'Tuba City',
    state: 'AZ',
    country: 'US',
    currency: 'USD',
    timezone: 'America/Denver',
    tagline: 'Gateway to the Hopi Mesas, heart of the Western Navajo Nation.',
    center: { lat: 36.1245, lng: -111.2340 },
    zoom: 14.2,
    heroPhoto: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400',
    photos: [
      { src: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900', caption: 'High-desert roads of the Painted Desert country' },
      { src: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=900', caption: 'Red rock and big sky, northern Arizona' },
    ],
    facts: [
      { label: 'Navajo name', value: 'Tó Naneesdizí' },
      { label: 'Population', value: '8,072 (2020)' },
      { label: 'Elevation', value: '≈4,900 ft' },
      { label: 'County', value: 'Coconino' },
      { label: 'Trading post', value: 'Since 1870' },
      { label: 'Known for', value: 'Dinosaur tracks' },
    ],
    story: [
      'Hopi farmers cultivated the springs of Moenkopi Wash for centuries before Father Garcés documented their crops here in 1776. The town takes its name from Tuuvi, a Hopi man from Oraibi who invited Mormon settlers to the springs around 1870; a trading post opened the same year and still operates today.',
      'In 1903 the U.S. government bought out the Mormon improvements — the town sat on Indian land — and made Tuba City headquarters of the Western Navajo Agency. It remains the Navajo Nation\'s largest community, with the Hopi villages of Upper and Lower Moenkopi just south, a Hopi exclave surrounded by Navajo land.',
      'Today Tuba City is the western gateway to the Hopi Mesas and a crossroads on US-160 between the Grand Canyon and Monument Valley — with 200-million-year-old dinosaur tracks five miles west of town.',
    ],
    didYouKnow: [
      'Arizona does not observe daylight saving time — but the Navajo Nation does, so Tuba City clocks run an hour ahead of Flagstaff in summer.',
      'Five miles west on US-160 you can walk among ~200-million-year-old dinosaur tracks, free, with local Navajo guides.',
      'The Moenkopi Legacy Inn was the first motel built on Hopi tribal land in 50 years.',
      'Tuba City is a dry town — no alcohol sales on the reservation.',
      'Its Navajo name, Tó Naneesdizí, means "tangled waters," for the springs that made farming here possible.',
    ],
    chamber: {
      name: 'Discover Navajo & Experience Hopi',
      blurb: 'Visitor information for the Navajo Nation and Hopi Tribe — tours, arts, and cultural experiences start here.',
      website: 'https://discovernavajo.com',
    },
    history: [
      { name: 'Tuba City Trading Post', year: '1870', lat: 36.130155, lng: -111.240240, address: '10 Main St', blurb: 'Commerce site since 1870 serving Navajo, Hopi, and Paiute drawn by the springs; the present building dates to about 1905 and still sells rugs, jewelry, and pottery.' },
      { name: 'Navajo Code Talkers Exhibit', year: '1942', lat: 36.130070, lng: -111.240882, address: '10 Main St', blurb: 'Honors the Navajo Marines whose language-based code was essential to Allied victory in World War II.' },
      { name: 'Moenkopi Villages', year: '1870', lat: 36.112590, lng: -111.222592, address: 'Moenkopi, south of Tuba City', blurb: 'Hopi farming villages founded by Oraibi families in a green, spring-fed valley. Please respect privacy — visit with a Hopi guide.' },
      { name: 'Moenave Dinosaur Tracks', year: '~200M yrs', lat: 36.110000, lng: -111.320000, address: 'US-160, ~5 mi west', blurb: 'Hundreds of Early Jurassic three-toed tracks in Moenave sandstone, free to visit with local Navajo guides for tips. Pin approximate.' },
      { name: 'Coal Mine Canyon', year: 'Geologic', lat: 36.077159, lng: -110.996155, address: 'Southeast of Tuba City', blurb: 'Remote Painted Desert canyon of banded spires and hoodoos. Tribal land — check permit and guide requirements before visiting.' },
    ],
  },
  {
    // International showcase/preview town (Andrew, 2026-12-31): real,
    // sourced businesses + historic sites, labeled showcase everywhere.
    // Sources + checked dates: docs/ST-ANDREWS-SHOWCASE-SOURCES.md
    // Businesses seed via seed-st-andrews-showcase.sql (Andrew runs it).
    slug: 'st-andrews-scotland',
    name: 'St Andrews',
    state: 'Scotland',
    country: 'GB',
    currency: 'GBP',
    timezone: 'Europe/London',
    showcase: true,
    tagline: 'Medieval streets, Scotland’s first university, and the home of golf.',
    center: { lat: 56.3406, lng: -2.7974 },
    zoom: 15.4,
    heroPhoto: '/images/st-andrews-main-street.webp',
    photos: [
      { src: '/images/st-andrews-main-street.webp', caption: 'Illustrative photo — a cobbled historic street and cathedral ruins, in the spirit of St Andrews' },
      { src: '/images/cafe-counter.webp', caption: 'Illustrative placeholder photo — a small-town café counter, not St Andrews' },
      { src: '/images/step-free-entrance.webp', caption: 'Illustrative placeholder photo — a step-free shop entrance, not St Andrews' },
    ],
    facts: [
      { label: 'Monastery site', value: '8th century' },
      { label: 'Population (2022)', value: '16,460' },
      { label: 'Region', value: 'Fife' },
      { label: 'University', value: 'Founded 1413' },
      { label: 'Golf played since', value: 'At least 1552' },
      { label: 'Known for', value: 'Cathedral & golf' },
    ],
    story: [
      'St Andrews began as a place of pilgrimage. A Celtic monastery stood on the cathedral site from the 8th century, a church dedicated to St Rule followed around 1130, and work on what became Scotland’s largest cathedral began in 1160–2. When it was dedicated in 1318, with Robert the Bruce present, St Andrews was the headquarters of the Scottish Church — and pilgrims walked the paths of Fife to reach the shrine of St Andrew.',
      'Learning arrived next. Teaching began in the town in 1410 and the University of St Andrews was formally constituted by papal bull in 1413 — Scotland’s oldest university and the third oldest in the English-speaking world. Its colleges and chapels still thread through the same three historic streets visitors wander today: North Street, Market Street, and South Street.',
      'Then there is the golf. Golfers have teed off in St Andrews since at least 1552, The Royal and Ancient Golf Club was founded here in 1754, and the Old Course has hosted more Open Championships than any other course. Park once and the whole story is walkable: cathedral ruins at one end of town, bookshops and bakeries in the middle, and the Swilcan Bridge at the other.',
    ],
    didYouKnow: [
      'St Rule’s Tower rises 33 metres over the cathedral ruins — it may have served as a beacon guiding pilgrims to the shrine of St Andrew.',
      'St Andrews Cathedral was by far the largest church in Scotland, and the seat of the nation’s leading bishops and archbishops.',
      'Teaching at St Andrews began in 1410; the university was formally constituted by papal bull in 1413, making it Scotland’s oldest.',
      'The West Port (1587) was never really a fortification — St Andrews was not a walled city, so the gate was a symbol of civic pride at the entrance to South Street.',
      'During the 1546–47 siege of St Andrews Castle, attackers dug a mine into the rock and defenders dug a countermine to meet it — both passages still survive.',
      'The Old Course has had 18 holes since 1764, and St Andrews rules set 18 as the length of a round — the standard golf still uses worldwide.',
    ],
    chamber: {
      name: 'BID St Andrews',
      blurb: 'BID St Andrews is the independent, not-for-profit Business Improvement District working to improve St Andrews town centre as a place to work, live, and visit, led by its member businesses. This Main & Muse guide is a showcase town — no partnership is in place yet.',
      website: 'https://www.bidstandrews.com/about-bid-st-andrews',
    },
    history: [
      { name: 'St Andrews Cathedral ruins', year: '1160', lat: 56.34007, lng: -2.78783, address: 'The Pends, St Andrews KY16 9QL',
        blurb: 'Once Scotland’s largest and most magnificent church, begun in 1160–2 and dedicated in 1318. The 33m St Rule’s Tower may have been a beacon for pilgrims heading for the shrine of St Andrew.' },
      { name: 'St Andrews Castle', year: '1189', lat: 56.34215, lng: -2.79041, address: 'The Scores, St Andrews KY16 9AR',
        blurb: 'Begun under Bishop Roger as his official residence, the castle served as bishop’s palace, fortress, and state prison across 450 years. Its 1546–47 siege left a mine and countermine dug into the rock.' },
      { name: 'Holy Trinity Church (Town Kirk)', year: '1412', lat: 56.3398, lng: -2.7955, address: 'South Street, St Andrews',
        blurb: 'The parish church moved to this South Street site in 1410–1412. Only the tower, part of the west wall, and most of the pillars survive from the 15th-century building.' },
      { name: 'West Port', year: '1587', lat: 56.3387, lng: -2.8007, address: 'South Street, St Andrews',
        blurb: 'Built in 1587 as a monumental entrance to South Street — more a symbol of civic pride than a fortification, since St Andrews was never a defensively walled city.' },
      { name: 'University of St Andrews — St Salvator’s Chapel', year: '1413', lat: 56.34138, lng: -2.79436, address: 'North Street, St Andrews KY16 9AL',
        blurb: 'Scotland’s oldest university, formally constituted in 1413 and the third oldest in the English-speaking world. St Salvator’s Chapel was founded in 1450 as part of Bishop James Kennedy’s College of the Holy Saviour.' },
      { name: 'Old Course / Swilcan Bridge', year: '1552', lat: 56.3432, lng: -2.8070, address: 'Old Course, St Andrews',
        blurb: 'Golf has been played in St Andrews since at least 1552, and the Old Course has hosted more Open Championships than any other course. The little stone Swilcan Bridge is its most famous crossing.' },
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
  const fromUrl = new URLSearchParams(window.location.search).get('town');
  if (fromUrl) {
    const t = getTown(fromUrl);
    try { localStorage.setItem('msm-town', t.slug); } catch (e) {}
    return t;
  }
  try {
    const saved = localStorage.getItem('msm-town');
    if (saved) return getTown(saved);
  } catch (e) {}
  return DEFAULT_TOWN;
}

export const FEATURED_TOWN_SLUG = 'galena';

// 1200x630 share image per town (scripts/make-og.py from heroPhoto).
export function townOgImage(town: Town): string {
  return `/og/town-${town.slug}.jpg`;
}
export function townLocale(town: Town): string {
  return town.country === 'GB' ? 'en-GB' : 'en-US';
}
export function currencySymbol(currency: string): string {
  return currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
}
// Shop of the Month hidden until a real shop consents (Section A).
export const FEATURED_SHOP = null;

// Hydration-safe town resolution (Section C-19): first render always
// matches the prerendered HTML (DEFAULT_TOWN, or a static-prop town);
// ?town= / localStorage are read only after mount, in useEffect.
// Pages whose data effects key off the town must depend on town.slug
// (or gate on `ready`) so they refetch once the real town resolves.
export function useTown(initial?: Town): { town: Town; ready: boolean } {
  const [town, setTown] = useState<Town>(initial || DEFAULT_TOWN);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!initial) setTown(townFromUrl());
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { town, ready };
}

// Valid ?town= slug only (no localStorage, no default): forms that must
// start blank use this to preselect solely from an explicit valid link.
export function validTownSlugFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const slug = new URLSearchParams(window.location.search).get('town');
  return slug && TOWNS.some((t) => t.slug === slug && !t.comingSoon) ? slug : null;
}
