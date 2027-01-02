// Owner-reorderable business-page sections (2026-12-29).
// Audit 2027-01-01 (Section D #23): hours & contact (incl. address) must
// sit above reviews — visitors need where/when before social proof. The
// default order reflects that, and normalizeSectionOrder enforces it even
// when a stored owner order puts reviews first; every other relative
// owner ordering is respected as stored.
export const SECTION_KEYS = ['special', 'story', 'menu', 'gallery', 'hours', 'reviews'] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export const SECTION_LABELS: Record<SectionKey, string> = {
  special: 'Special & coupon',
  story: 'Our story',
  menu: 'Menu / offerings',
  gallery: 'Photo gallery',
  reviews: 'Reviews',
  hours: 'Hours & contact',
};
export const DEFAULT_SECTION_ORDER: SectionKey[] = [...SECTION_KEYS];

/** Sanitize a stored order: keep known keys once, append any missing in default order. */
export function normalizeSectionOrder(raw: unknown): SectionKey[] {
  const seen = new Set<string>();
  const out: SectionKey[] = [];
  if (Array.isArray(raw)) {
    for (const k of raw) {
      if (typeof k === 'string' && (SECTION_KEYS as readonly string[]).includes(k) && !seen.has(k)) {
        seen.add(k);
        out.push(k as SectionKey);
      }
    }
  }
  for (const k of DEFAULT_SECTION_ORDER) if (!seen.has(k)) out.push(k);
  // Hours & contact always above reviews (see header note): if the stored
  // owner order has reviews first, lift hours to just before reviews and
  // leave all other sections exactly where the owner put them.
  const hoursAt = out.indexOf('hours');
  const reviewsAt = out.indexOf('reviews');
  if (hoursAt > reviewsAt) {
    out.splice(hoursAt, 1);
    out.splice(reviewsAt, 0, 'hours');
  }
  return out;
}

export const safePhoto = (u: unknown): string | null =>
  typeof u === 'string' && /^https:\/\//.test(u) ? u : null;
