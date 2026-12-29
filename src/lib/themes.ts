// Five premium page designs. Same engine, distinct looks.
// Rule: no two same-category businesses in a town share a template.
export type Theme = {
  id: string; name: string; blurb: string; bestFor: string; why: string;
  primary: string; accent: string; bg: string; card: string; ink: string; muted: string;
  headlineFont: string; radius: number; heroStyle: 'photo' | 'band' | 'frame' | 'masthead';
  align: 'left' | 'center'; menuCols: 1 | 2; dark: boolean;
};
const serif = "Georgia, 'Times New Roman', serif";
const sans = "system-ui, -apple-system, 'Segoe UI', sans-serif";
export const THEMES: Theme[] = [
  { id: 'arch', name: 'The Arch', blurb: 'Navy & brass, serif headlines — our signature.', bestFor: 'Cafés, bookstores, gift shops, professional services', why: 'Calm, trustworthy, easy to read. The safe choice that still looks premium.', primary: '#1B2A4A', accent: '#9A4E20', bg: '#F2F5F8', card: '#FFFFFF', ink: '#2E3440', muted: '#5B6B7F', headlineFont: serif, radius: 24, heroStyle: 'photo', align: 'left', menuCols: 1, dark: false },
  { id: 'charleston', name: 'Charleston', blurb: 'Sage, cream & old-world serif charm.', bestFor: 'Inns, antique shops, boutiques, wedding venues', why: 'Centered, framed, unhurried — like a printed invitation. Sells heritage and care.', primary: '#3F5548', accent: '#8F6423', bg: '#F7F3E9', card: '#FFFDF6', ink: '#33302A', muted: '#6B675C', headlineFont: serif, radius: 14, heroStyle: 'frame', align: 'center', menuCols: 1, dark: false },
  { id: 'mercantile', name: 'Mercantile', blurb: 'Charcoal & copper, bold modern sans.', bestFor: 'Mechanics, breweries, fitness, hardware', why: 'Squared corners and two-column menus. Fast to scan, no fuss, gets to the point.', primary: '#2E3440', accent: '#9A4E20', bg: '#EDEFF2', card: '#FFFFFF', ink: '#23272F', muted: '#5B6472', headlineFont: sans, radius: 8, heroStyle: 'band', align: 'left', menuCols: 2, dark: false },
  { id: 'lantern', name: 'Lantern', blurb: 'Deep plum & warm amber, evening glow.', bestFor: 'Bars, wine shops, theatres, ghost tours, spas', why: 'A true dark design. Feels like evening — perfect for places people visit after dark.', primary: '#E8B25C', accent: '#D98E32', bg: '#241A33', card: '#322544', ink: '#F3ECDF', muted: '#C9BCD9', headlineFont: serif, radius: 20, heroStyle: 'photo', align: 'left', menuCols: 1, dark: true },
  { id: 'porch', name: 'Front Porch', blurb: 'Silver-blue & white, bright and friendly.', bestFor: 'Ice cream, family restaurants, salons, bakeries', why: 'Bright, rounded, welcoming. Big friendly shapes families trust at a glance.', primary: '#2C5F7C', accent: '#9E5F27', bg: '#EFF5F8', card: '#FFFFFF', ink: '#2C3E4A', muted: '#5E7684', headlineFont: sans, radius: 28, heroStyle: 'frame', align: 'center', menuCols: 2, dark: false },
  { id: 'gazette', name: 'The Gazette', blurb: 'Newspaper masthead, rules & columns. Pure heritage.', bestFor: 'Historic shops, museums, general stores, diners', why: 'Reads like the town paper from 1910. Instant credibility in a historic district.', primary: '#1A1A18', accent: '#8A6D2F', bg: '#F4EFE3', card: '#FBF8EF', ink: '#26241F', muted: '#6B665A', headlineFont: serif, radius: 2, heroStyle: 'masthead', align: 'center', menuCols: 2, dark: false },
];
export const ACCENTS = ['#9A4E20', '#8F6423', '#3F5548', '#2C5F7C', '#7A3B4F', '#2E3440'];
export function getTheme(id?: string | null, accentOverride?: string | null, fontOverride?: string | null): Theme {
  const base = THEMES.find((t) => t.id === id) || THEMES[0];
  return {
    ...base,
    accent: accentOverride && /^#[0-9a-fA-F]{6}$/.test(accentOverride)
      ? ({ '#C0682F': '#9A4E20', '#A9762B': '#8F6423', '#C97B3F': '#9E5F27' } as Record<string, string>)[accentOverride.toUpperCase()] || accentOverride
      : base.accent,
    headlineFont: fontOverride === 'sans' ? sans : fontOverride === 'serif' ? serif : base.headlineFont,
  };
}
