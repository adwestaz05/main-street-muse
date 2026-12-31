# St Andrews, Scotland — showcase town sources (checked 2026-12-31)

International showcase/preview town (Andrew, 2026-12-31). Chosen over Dingle,
Ireland and Rothenburg, Germany: English-first, three walkable historic
streets (North / Market / South), a university + golf tourism draw, a
town-centre BID as chamber analogue, and strong official-source data
(VisitScotland, Historic Environment Scotland, University of St Andrews).
Businesses seed via `seed-st-andrews-showcase.sql` (Andrew runs it in
Supabase). No specials invented; accessibility unknown (null) for all rows —
never guessed. Hours/phone only where stated on the official site.

## Town facts / story / historic sites
- VisitScotland St Andrews guide (pilgrimage, 1413 learning, golf since
  1552, R&A founded 1754, Old Course Opens):
  https://www.visitscotland.com/places-to-go/st-andrews
- Historic Environment Scotland — Cathedral / St Rule's Tower (8th-century
  monastery, c.1130 church, begun 1160–2, dedicated 1318, 33m tower):
  https://www.historicenvironment.scot/visit/all/st-andrews-cathedral/
- HES — Castle (Bishop Roger 1189–1202, 1546–47 siege mine/countermine):
  https://www.historicenvironment.scot/visit/all/st-andrews-castle/
- HES — West Port (1587, civic pride not fortification):
  https://www.historicenvironment.scot/visit/all/st-andrews-west-port/history-and-stories/
- University of St Andrews facts (teaching 1410, papal bull 1413, Scotland's
  oldest): https://www.st-andrews.ac.uk/about/facts/
- St Salvator's Chapel (founded 1450):
  https://www.st-andrews.ac.uk/about/history/st-salvators/
- Holy Trinity Town Kirk (South Street site 1410–1412):
  https://arts.st-andrews.ac.uk/corpusofscottishchurches/site.php?id=158866
- BID St Andrews (town-centre BID, member-led):
  https://www.bidstandrews.com/about-bid-st-andrews
- Population 16,460 (2022): secondary sources citing census/locality data —
  https://www.usp.scot/Town?mainTownName=St%20Andrews and
  http://citypopulation.de/en/uk/scotland/fife/S52000573__st_andrews/
  FLAG: direct NRS locality table not retrieved; verify before calling it
  census-verified in marketing copy.
- Coordinates: Mapcarta (based on OpenStreetMap) / British Listed Buildings
  (source stated as Historic Scotland) per site; Swilcan Bridge coordinate
  from Wikipedia — re-check against OSM before production reliance.
- No official town-level visitor total verified — none published.

## Businesses (16) — official site per row, all checked 2026-12-31
Food & drink:
- Jannettas Gelateria — http://www.jannettas.co.uk/
- Fisher & Donaldson — https://www.fisheranddonaldson.com/our-stores/st-andrews-church-street/
  FLAG: new 125 South Street flagship announced (est. winter 2026);
  re-verify Church Street address before relying on it.
- Mitchell's — http://www.mitchellsstandrews.co.uk/
- Forgan's St Andrews — https://forgansstandrews.co.uk
- TAILEND — https://www.thetailend.co.uk/ (address corroborated by Food
  Standards Agency rating record)
- The Criterion Bar — https://www.criterionstandrews.co.uk/
- The Adamson — http://theadamson.com/
- St Andrews Brewing Co. — https://www.standrewsbrewingcompany.com/venues/st-andrews-south-street

Shops & attractions:
- Topping & Company Booksellers — https://www.toppingbooks.co.uk/contact/
- Auchterlonies of St Andrews — https://auchterlonies.com/
- Bonkers — https://bonkers.uk.com/
- Artery St Andrews — https://www.arterygifts.com/
- The R&A World Golf Museum — http://www.worldgolfmuseum.com/
- The Byre Theatre — https://byretheatre.com/
- Wardlaw Museum — https://www.st-andrews.ac.uk/museums/wardlaw-museum/
- St Andrews Heritage Museum & Garden — http://www.standrewsmuseum.com/

Excluded after checking: J & G Innes (permanently closed per place data),
Northpoint Café / Taste (no official website found), The Doll's House
(not verified).

## Photo placeholder
Hero/gallery use existing illustrative images, captioned as placeholders —
not St Andrews. Gemini prompt for a real St Andrews hero (camera-settings
language, never "photorealistic") is in
`~/workspace/main-street-muse/social-launch/fb-post-st-andrews-showcase.md`.
Swap in Andrew's generated image via scripts/make-photos.js pattern, or a
licensed photo, before calling the town launched.

## Honest limits
- Showcase/preview only: no partner agreement, no claimed pages, no live
  specials/coupons, no events seeded, no accessibility data.
- Premium pricing/tax (VAT, GBP) and consumer-law review required before
  selling anything in Scotland. Visitor side first.
