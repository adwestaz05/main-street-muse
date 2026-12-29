// Five premium page designs. Same engine, distinct looks.
// Rule: no two same-category businesses in a town share a template.
export type Theme = {
  id: string; name: string; blurb: string;
  primary: string; accent: string; bg: string; card: string; ink: string; muted: string;
  headlineFont: string; radius: number; heroStyle: 'photo' | 'band' | 'frame' | 'masthead';
  align: 'left' | 'center'; menuCols: 1 | 2; dark: boolean;
};
const serif = "Georgia, 'Times New Roman', serif";
const sans = "system-ui, -apple-system, 'Segoe UI', sans-serif";
export const THEMES: Theme[] = [
  { id: 'arch', name: 'The Arch', blurb: 'Navy & brass, serif headlines — our signature.', primary: '#1B2A4A', accent: '#C0682F', bg: '#F2F5F8', card: '#FFFFFF', ink: '#2E3440', muted: '#5B6B7F', headlineFont: serif, radius: 24, heroStyle: 'photo', align: 'left', menuCols: 1, dark: false },
  { id: 'charleston', name: 'Charleston', blurb: 'Sage, cream & old-world serif charm.', primary: '#3F5548', accent: '#A9762B', bg: '#F7F3E9', card: '#FFFDF6', ink: '#33302A', muted: '#6B675C', headlineFont: serif, radius: 14, heroStyle: 'frame', align: 'center', menuCols: 1, dark: false },
  { id: 'mercantile', name: 'Mercantile', blurb: 'Charcoal & copper, bold modern sans.', primary: '#2E3440', accent: '#C0682F', bg: '#EDEFF2', card: '#FFFFFF', ink: '#23272F', muted: '#5B6472', headlineFont: sans, radius: 8, heroStyle: 'band', align: 'left', menuCols: 2, dark: false },
  { id: 'lantern', name: 'Lantern', blurb: 'Deep plum & warm amber, evening glow.', primary: '#E8B25C', accent: '#D98E32', bg: '#241A33', card: '#322544', ink: '#F3ECDF', muted: '#C9BCD9', headlineFont: serif, radius: 20, heroStyle: 'photo', align: 'left', menuCols: 1, dark: true },
  { id: 'porch', name: 'Front Porch', blurb: 'Silver-blue & white, bright and friendly.', primary: '#2C5F7C', accent: '#C97B3F', bg: '#EFF5F8', card: '#FFFFFF', ink: '#2C3E4A', muted: '#5E7684', headlineFont: sans, radius: 28, heroStyle: 'frame', align: 'center', menuCols: 2, dark: false },
  { id: 'gazette', name: 'The Gazette', blurb: 'Newspaper masthead, rules & columns. Pure heritage.', primary: '#1A1A18', accent: '#8A6D2F', bg: '#F4EFE3', card: '#FBF8EF', ink: '#26241F', muted: '#6B665A', headlineFont: serif, radius: 2, heroStyle: 'masthead', align: 'center', menuCols: 2, dark: false },
];
export const ACCENTS = ['#C0682F', '#A9762B', '#3F5548', '#2C5F7C', '#7A3B4F', '#2E3440'];
export function getTheme(id?: string | null, accentOverride?: string | null, fontOverride?: string | null): Theme {
  const base = THEMES.find((t) => t.id === id) || THEMES[0];
  return {
    ...base,
    accent: accentOverride && /^#[0-9a-fA-F]{6}$/.test(accentOverride) ? accentOverride : base.accent,
    headlineFont: fontOverride === 'sans' ? sans : fontOverride === 'serif' ? serif : base.headlineFont,
  };
}
