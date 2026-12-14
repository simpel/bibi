# Design decisions — Bibi

## Public site, staff app and public pages are rebuilt on one design system — 2026-12-13
**Chose:** one token source (`packages/ui/src/styles/tokens.css`) and `@bibi/ui` components first, pages after **Over:** page-level overrides **Why:** the site read as AI-generated and the app had drifted into duplicates
**Applies to:** everything **Status:** current

## Three typefaces with fixed roles — 2026-12-13
**Chose:** Source Serif 4 Regular (400, optical sizes) for page titles and marketing display; Schibsted Grotesk for paragraphs and all UI; Archivo Expanded (wdth 125, 600–700) for wayfinding labels and key figures **Over:** Fraunces + Inter; Source Serif at 300 (too thin) or 500 (too heavy) **Why:** Fraunces and Inter read as the default AI look; three roles give hierarchy without decoration
**Applies to:** type **Status:** current

## Serif only for page titles — 2026-12-13
**Chose:** serif for the page's one title and display figures; h2/h3 in Schibsted Grotesk semibold **Over:** serif for every heading **Why:** when every heading is serif the serif signals nothing, and dense screens get heavy
**Applies to:** type, every page **Status:** current

## Blue is the one interactive colour — 2026-12-13
**Chose:** blue accent (`blue-9`) for primary action, links, focus and selection **Over:** green (round five), ink, lime, ten pale accents (rounds one to three) **Why:** blue follows every pattern from Radix, Material 3, Primer, Carbon, Atlassian, Stripe, Linear and Refactoring UI; green collided with success and "Confirmed"
**Applies to:** colour **Status:** current

## Neutral base, status colours keep their meaning — 2026-12-13
**Chose:** ink on white, cool greys, success green / attention amber / danger red as pale pills **Over:** cream, olive and brass (Nordic Manor palette) **Why:** organizations set their own status colours, so the base must stay neutral; semantic colours come before the brand
**Applies to:** colour, Badge **Status:** current

## Dark mode stays — 2026-12-13
**Chose:** light by default, dark selectable; every token has a dark value **Over:** removing dark mode **Why:** the product needs it
**Applies to:** tokens, every component **Status:** current

## Airy spacing — 2026-12-13
**Chose:** more space between sections, taller rows, hairline borders, flat cards **Over:** round one's density **Why:** the design should feel light as a contrast to the heavy display type
**Applies to:** spacing, Card, DataTable **Status:** current

## Mobile first with a bottom tab bar — 2026-12-13
**Chose:** design at 375px first; bottom tab bar (4 destinations + More) on phones, sidebar from tablet **Over:** the sidebar as a drawer **Why:** staff use phones on the floor; thumbs reach the bottom
**Applies to:** App frame, every template **Status:** current

## Fewer features per page — 2026-12-13
**Chose:** at most 5 tabs (order 10 → 5, item 8 → 4); one status badge plus at most one attention badge per card; no dashed borders, rings, live pulse or legend **Over:** today's cue-rich cards and long tab bars **Why:** a cleaner, more focused design; the cues needed a legend to be read
**Applies to:** Record, OrderDayCard, BookingTone, LiveBorder, `docs/specs/home.md` **Status:** current

## All 89 building blocks documented, and unified — 2026-12-13
**Chose:** one Badge, flat Card, one InputGroup, one focus style, one Wizard, one tab bar, shared states in `@bibi/ui` **Over:** documenting the library as it is **Why:** use the design system as the chance to merge duplicates
**Applies to:** components **Status:** current

## Never name the reference customer — 2026-12-13
**Chose:** neutral invented venue names in docs, prompts, copy, fixtures and examples **Over:** naming the reference customer **Why:** decided in the design handoff
**Applies to:** everything **Status:** current

## Allergens are an example, not a selling point — 2026-12-13
**Chose:** show configurable lists in general (diets, accessibility, equipment), allergens as one example **Over:** leading with the EU's 14 allergens **Why:** the feature is generic
**Applies to:** marketing, examples **Status:** current

## States are standalone, never badges; fact labels differ from values — 2026-12-13
**Chose:** a state or status as its colour dot plus name (`StatusBadge`, no frame); fact labels in the wide label type, values in sans **Over:** status badges, and labels in the same face as values **Why:** "labels like state for a badge is a bad design pattern"; labels and values in the same font read as one (owner's comment on AvailabilityCalendar)
**Applies to:** StatusBadge, OrderStatusBadge, KeyFacts, facts in cards and hover cards; badges stay for counts and attention **Status:** current
