# Adding a new town to Main Street Muse

Everything built for Galena replicates: map, GPS near-me, accessibility filter,
history markers, day planner, coupon QR redemption + owner controls, premium
mini-websites, reviews, claims, PWA install. A new town is data + config,
not new code.

## Ideal town profile (PRD v1.1, Andrew 2026-12-27)
10,000–15,000 residents · 500+ local businesses · tourist hotspot /
destination downtown · historic character · chamber/tourism partner for
referrals. Galena is the launch/proof town; expansion targets this profile.

## Checklist per town

1. **Config** — add one entry to `src/lib/towns.ts`: slug, name, state,
   tagline, map center + zoom, hero photo, and historic sites
   (name, year, lat/lng, address, one-paragraph blurb — verify facts and
   coordinates before shipping; OpenStreetMap/Nominatim for coords).
   Start with `comingSoon: true` so it shows on the landing page only.
2. **Businesses** — seed Supabase `businesses` rows with `town = '<slug>'`:
   name, slug (unique across all towns, e.g. `joes-cafe-<town>` if needed),
   category (Restaurant / Cafe / Shopping / Winery / Bar), lat/lng, hours,
   description, special (drives coupons + planner), accessible true/false/null,
   accessibility_notes, phone/email/website, approved = true.
   Add a primary photo per business in `business_photos`.
3. **Flip live** — remove `comingSoon`, push. The town appears in the map
   header town picker, landing page, and `/?town=<slug>` / `/plan?town=<slug>`
   work immediately. Coupons, premium pages, reviews, and planner are
   town-agnostic (they key off the business).
4. **Verify** — map framing (all markers visible portrait), popups, planner
   itinerary sanity, one coupon issue/redeem loop, history popups.
5. **Launch** — premium outreach to shops without websites first (example
   page + claim flow), chamber intro with redemption-count reporting.

## Notes
- Slugs are globally unique (business pages are `/business/<slug>`).
- Owner edit codes, claims, and admin approval work per business as-is.
- Keep specials current: they power coupons, planner ranking, and popups.
- Accessibility data: label unknown as null, never guess.
