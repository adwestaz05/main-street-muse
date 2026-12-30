# Main & Muse — Design Standards

One overall site, many small towns. Global surfaces (landing, pricing,
planner) are town-agnostic; towns are data underneath (`src/lib/towns.ts`).

## Palette (classy register, 2026-12-27)
- Navy `#1B2A4A` primary · deep navy `#101A2E` logo/hero base
- Silver blue `#E4EBF2` / `#B9C7D8`, borders `#D5DEE8`, page bg `#F2F5F8`
- Charcoal `#2E3440` text · slate `#5B6B7F` secondary text
- Warm accents only where the eye should land: copper `#9A4E20` for text/white-on-copper (AA); `#C0682F` decorative only
  (prices, specials, links), brass `#C9973F` (stars, badges, premium),
  warm window light `#FFD9A8`
- Georgia serif headlines; clean sans body. Warmth comes from accents,
  photos, and serif — not from the background.

## Logo system
- **Arch mark** (everyday): gold art-deco arch, one lit shop, muse star.
  Headers, map, app icon.
- **MSM monogram seal** (formal): serif MSM in double gold ring.
  Pricing sheet, footers, print/chamber material.
- Both in `src/components/Logo.tsx` (`LogoMark`, `LogoSeal`, `LogoLockup`).

## Layout rules (Andrew, 2026-12-27)
1. **Cards in a row/grid are equal height.** Card = flex column,
   `height: 100%` inside grid cells; content area `flex: 1`.
2. **Card buttons/CTAs pin to the bottom** (`marginTop: 'auto'` with a
   small spacer) so buttons align across cards regardless of text length.
   Applies to suggestion cards, pricing tiers, featured cards, directories.
3. **Four items = 2×2 grid** on mobile (interest chips, example prompts,
   town quick-links). Never 3 + 1 orphan. Use
   `gridTemplateColumns: '1fr 1fr'` for chip groups of four;
   `repeat(auto-fit, minmax(150px, 1fr))` for four link cards.
4. Chip groups that are not four may wrap naturally.
5. Horizontal card rails (suggestions) stretch to equal height; the
   peek of the next card signals scrollability.
6. ♿ icon only in headers — never the word "Accessible" beside it
   (detail belongs in the amenities section). Keep `title`/`aria-label`.
7. Premium = brass ★ badge + gold ring; free = plain. Most Popular
   badge sits on Premium Plus.
8. Every page: one job, simple navigation, town dropdown where a town
   context applies (`TownSelect`), back link top-left.
9. Check every visual change on a phone-width screenshot before calling
   it done; verify live after deploy.

## Audit notes (2026-12-27)
- Planner suggestion buttons aligned; interests + examples 2×2.
- Town quick-links 2×2 on mobile.
- Pricing tiers already flex-column with bottom CTA — keep.
- Welcome featured cards equal height — keep.
- Watch: services/churches directory cards (buttons should pin bottom
  when listings grow), chamber stat cards, example-page menu sections.
