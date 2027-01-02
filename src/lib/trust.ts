// Section A trust guards (2027-01-01 audit). Code-side enforcement so the
// site is honest even before the companion SQL migration is run.
export const UNPUBLISHED_SLUGS = new Set(['galena-coffee-co', 'main-street-antiques']);
export const SEEDED_SPECIAL_SLUGS = new Set([
  'galena-cellars', 'fried-green-tomatoes', 'galena-candle-co',
  'galena-coffee-co', 'main-street-antiques',
]);
export function isPaid(tier?: string | null): boolean {
  return tier === 'premium' || tier === 'premium_plus';
}
export function isPublished(b: any): boolean {
  return b && b.approved !== false && !UNPUBLISHED_SLUGS.has(b.slug);
}
// A special is only shown when it is not one of the five seeded offers.
// (Owner-set specials on claimed listings pass; seeded ones never do.)
export function visibleSpecial(b: any): string | null {
  if (!b?.special || SEEDED_SPECIAL_SLUGS.has(b.slug)) return null;
  return b.special;
}
// Coupons only for claimed listings whose owner explicitly enabled them.
// Claimed is proven server-side in issue_coupon(); client-side we require
// explicit true (never the old default-true) and a non-seeded special.
export function couponOffered(b: any): boolean {
  return !!visibleSpecial(b) && b.coupon_enabled === true;
}
// Accessibility/amenity facts only display with a recorded source.
export function accessSourced(b: any): boolean {
  return !!(b?.access_source && String(b.access_source).trim());
}
export function sourcedAccessible(b: any): boolean {
  return accessSourced(b) && b.accessible === true;
}
// Photos of named businesses only display with source + license on record.
// Anything else (hotlinks, Unsplash on a named shop) -> branded placeholder.
export const CATEGORY_PLACEHOLDER = '/images/category-placeholder.svg';
export function licensedPhoto(p: any): string | null {
  if (!p) return null;
  const url = typeof p === 'string' ? null : p.url;
  if (!url || !/^https:\/\//.test(url)) return null;
  if (!p.photo_source || !p.photo_license) return null;
  return url;
}
