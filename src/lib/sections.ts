// Owner-reorderable business-page sections (2026-12-29).
export const SECTION_KEYS = ['special', 'story', 'menu', 'gallery', 'reviews', 'hours'] as const;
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
  return out;
}

export const safePhoto = (u: unknown): string | null =>
  typeof u === 'string' && /^https:\/\//.test(u) ? u : null;
