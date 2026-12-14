# Demo data

Specification for `pnpm --filter @bibi/core seed:demo` (ADR 0025). Two fictional organizations set up completely differently with the same code, to show the configurable domain (ADR 0021), two more for product screenshots, one in each language, and one that has set up nothing.

- **Lindholmen Experience Center**: conferences, exhibition and restaurant. Uses everything: vocabularies with allergens, run sheets to the kitchen, bundles, item states and a status grid.
- **Vingaleden Archipelago Tours**: boat tours in the Gothenburg archipelago. No food, no allergens, other statuses and other requirements.
- **Locaura Inc** (`locaura-inc-demo`) and **Locaura AB** (`locaura-ab-demo`): obviously fictional twins for product screenshots (start page, docs), Locaura Inc with all its data in English and Locaura AB with all of it in Swedish. See [Screenshot organizations](#screenshot-organizations-locaura-inc-and-locaura-ab).
- **Kvarnby Manor** (`kvarnby-demo`): has just signed up and set up nothing. One admin, Ida Wallin (`ida.wallin@kvarnby-demo.bibi.test`), and only what `provisionOrganization` gives a real sign-up: the profile (`Europe/Stockholm`), the default order statuses and grid, inbox endpoints, and the first setup `PENDING`, so signing in opens the welcome setup (ADR 0061). No items, customers or orders. Seeded after the other two (`seed-blank-org.ts`, data in `data/kvarnby/`); its check asserts setup `PENDING`, one member and no items or orders. The mega admin is its admin too, and the dev user switcher lists it. Tests that pass their own `orgs` skip it.

All dates are relative to the day of the run: `D` = today, `D+3` = in three days. Times are local time in the zone `effectiveTimeZone` resolves (ADR 0064): order-level times (`desired*`, `holdsUntil`) in the organization's zone, lines in their venue's.

**Time zones (ADR 0064):** both organizations have `Europe/Stockholm` on their profile. Vingaleden's venue Saltholmen has its own zone, `Europe/Oslo` (the same offset all year, so its times read the same); Lindholmen's venue inherits (`timeZone` null).

## Checks after seeding (CI)

The script ends with checks that make CI fail if the demo does not show what it should:

1. The number of rows per entity and organization matches the tables below.
2. Vingaleden has no vocabulary called "Allergens", and none of its run sheets include food.
3. Lindholmen's kitchen order for order L5 is **blocked**: anaphylaxis to crustaceans against a mandatory dish.
4. Lindholmen's kitchen order for order L3 is **not** blocked: the nut allergy has an alternative in the customisation group.
5. Orders F2 and F3 hold the same room and time with soft holds. Both lines are `Prebooked`, F2 was held before F3 (its newest `LineStateChange` is older; no queue).
6. Order F6's `holdsUntil` has passed and its line is still `Prebooked` until `order.expireHolds` runs.
7. Every write has a row in `AuditLog` with actor `SYSTEM`, except each user's own profile, working hours and settings, saved as that user (ADR 0061, 0046), and the done demo task, marked done by its assignee (ADR 0117).
8. Lindholmen's status grid drives status moves: moving L11 to Confirmed books its room line and skips its overridden lunch line, and moving L12 to Confirmed is refused because L4 has a hard hold on the same room, and nothing changes.
9. Every projection matches what is rebuilt from owned data (ADR 0051): `reconcile-checks.ts` registers a `rebuild` query and a `compare` function per projection (`reconcile.ts`), and `checks.ts` runs them all and fails with the first differing rows. Today: line holds in `Occupancy` (`HOLD`, `SETUP` and `TEARDOWN` with `lineId`, written only by the database trigger `sync_line_occupancy`, ADR 0053, 0059) against the lines that have not ended (same item, kind and period; a soft or hard hold also its setup and teardown buffers of the same kind, and each allocated unit for its demand's windows with the line's kind and the allocation's id, ADR 0059), the `Record` supertable rows against the seven tables that extend them (same base, type, status and fields, ADR 0056), and every order's `statusId` and every line's `stateId` against its newest `OrderStatusChange` and `LineStateChange` (`history-reconcile.ts`, ADR 0054; an order without history, or a line with a state but no history, differs). Vitest calls the same `reconcileProjections`.
10. Lindholmen's alternative groups (ADR 0052, `alternative-checks.ts`): L13's "Workshop room" (Hönö or Styrsö) is open after its quote was sent, and both options are soft holds; L14's "Planning room" was chosen when its quote was accepted (`quote.accept` with `chosenLineIds`), so Planning in Hönö is the group's `chosenLineId` and still holds (Booked by the grid), and Planning in Styrsö is `Released` and holds nothing. `checkDemoHolds` expects the Styrsö option released too.
11. Status history is owned data (ADR 0054), made by the same operations as the moves: every order's history starts without a from status, by `TEMPLATE` for the orders made from a predefined order and by `MANUAL` otherwise; an order in a quote-event status got there by `QUOTE_EVENT` (or started there from a template); every board card's time in status is its newest change (`pipeline-checks.ts`, `board-checks.ts`). Lindholmen's moves into "Final count locked" carry an `ACCEPTED_QUOTE` gate (ADR 0067 §5, from any status): for each status that can move there, moving the first open order in its start status without an accepted quote is refused with that gate named and changes nothing (`fact-guard-checks.ts`).
12. Setup and teardown buffers (ADR 0059, 0103, `buffer-checks.ts`): every line's effective setup and teardown minutes and their sources follow line → layout → item → type; the first value set wins, never the larger or the sum. Lindholmen's Conference room type has 15/15, Vinga (auditorium) overrides the teardown with 30, L13's Workshop in Hönö (a soft hold) has its own setup of 30, Meal has 30/15 and Equipment 10/10. The room lines of the predefined orders (L7, L10) book a layout by name: L7's Boardroom layout has 20 setup minutes, longer than the type's 15, so its setup is 20 with source `LAYOUT`. The soft and hard holds on rooms then have `SETUP` and `TEARDOWN` rows of their own kind (check 9).

13. Pools (ADR 0059, `pool-checks.ts`): a type flagged `pool` in the data files is a pool of interchangeable units. Lindholmen's Wireless microphone type has ten units (Wireless microphone 01 to 10, bookable, setup and teardown 5). `item.freeUnits` for the type in a window far from every booking lists all ten in name order, the prepick is the first, and a second call answers the same.
14. Bundles (ADR 0059, `bundle-checks.ts`): every bundle an order expands is one bundle line with one part line per part of the bundle item that is not a customisation option (`Line.parentLineId`). Its sent quote freezes the bundle line with one VAT row per rate (`vatRows`, at least two: Lindholmen's Conference day mixes the room at 25 % with coffee and lunch at 12 %) that sum exactly to its total and VAT, and the part lines as order lines with `parentLineId` that do not count (`inTotal` false).
15. Demands and allocations (ADR 0059, `allocation-checks.ts`): the Projector and the Mobile sound system each need one technician (the Technician pool of two, a Person type) for their SETUP and TEARDOWN windows. Every hard-held line whose item has demands has each mandatory slot filled (`lineAllocation.list`), and each allocated unit is no longer free (`item.freeUnits`) in the windows its demand holds it for, so an overlapping setup gets the other technician. Lindholmen must show at least one: L4's Sound for the conference line (Mobile sound system, D+5 09–13, Booked) holds Technician 1 for its 10-minute setup and teardown, `HARD` like its line. L11's untimed Projector hire line has an unfilled slot and holds nothing. That the allocation holds match exactly is the `line-holds` reconciliation (check 9).
16. Member profiles (ADR 0068, `member-profile-checks.ts`): staff items are linked to members by `memberProfile.setItems` right after the items (`data/lindholmen/staff.ts`, `seed-staff.ts`). Erik Lund has schedule kind `SHIFTS` and holds two staff items, Technician 1 and Host 1 (two positions). Lena Strand is `CASUAL` and holds Technician 2. `memberProfile.get` returns exactly those items and the schedule kind for each member in the data files (a missing link or a wrong kind fails). Vingaleden has no staff items and no profiles.
16. Working hours per organization (#449, `seed-shared-member.ts`): Lindholmen's Lena Strand is also a member of Vingaleden. She works Monday–Friday 08–17 at Lindholmen and Saturday–Sunday 10–16 at Vingaleden, each saved as her through `workingHours.set`, and `workingHours.get` must read those two patterns in the two organizations.
16. Time zones (ADR 0064, `time-zone-checks.ts`): each organization's profile has its zone, Saltholmen stores `Europe/Oslo` and Lindholmen's venue stores `null`, and `effectiveTimeZone` resolves each venue to its own zone, else the organization's.
16. Domain join (ADR 0078, `domain-join-checks.ts`): each organization is provisioned with its first admin as the creator, so it claims its demo domain (`lindholmen-demo.bibi.test`, `vingaleden-demo.bibi.test`) with domain join on. A new verified user at that domain is offered the organization on `/welcome` and joins as `member` on Join. The claim is audited as the admin, the one write check 7 allows as a user besides each user's own profile, hours and settings.
16. Pending invitee (ADR 0078, `seed-pending-invitee.ts`): Nora Vik (`nora.vik@lindholmen-demo.bibi.test`, verified) belongs to no organization and has a pending Vingaleden invitation as `manager` with an invite code, valid 30 days from the seed. `domainOffers` must offer her exactly Lindholmen (her domain). In `next dev` she is listed in the dev switcher under Vingaleden with role `invited`, and `/welcome/join` shows her code (`listDevInvitationCodes`), so one sign-in walks the whole welcome flow: the Lindholmen offer, the code, the list and the primary organization. Lena Strand (check above) is the seeded user with several organizations.
17. Date, clock and number formats (ADR 0046, #482, `user-settings-checks.ts`): Erik Lund saves `YYYY_MM_DD`, `H12`, `COMMA_DOT` and `CODE` through `userSettings.update` as himself (`displayFormats` in `data/lindholmen/lindholmen.ts`), so he sees `2026-08-27 2:30 PM` and `1,234.50 SEK`. Every other user has no settings row and sees the defaults (`27 Aug 2026, 14:30`). Each member's formats are read back as that member.
18. Opening hours (ADR 0064 rule 10, `hours-checks.ts`): each demo venue reads back, through `venueHours.get`, the open weekdays and the dated exception its data sets.
19. Financials (ADR 0077, `finance-checks.ts`): each organization has one SENT invoice per `money.invoice` order, and the paid one is paid in full (Lindholmen: L1 and ten of L16–L28 paid; L2, L23, L25 and L28 open). Lindholmen has its four revenue accounts. Every invoice is raised in the organization's accounting system (ADR 0106): Lindholmen's in Fortnox, Vingaleden's VW1 in Fortnox and VW2 in Visma. Vingaleden has no accounts.
20. Floor plans and layouts (ADR 0099, 0102, 0103, `seed-floor-plans.ts`, `floor-plan-checks.ts`): each organization imports the starter furniture library (a door and a window among it). Every room gets its layouts with `layout.create` (typed capacity and the name's setup minutes from the configuration) and is drawn with `layout.save`. Each Lindholmen room's people limit (`maxPeople`) is one person per m² of its area; a boat's is its largest layout's capacity. A room line on an order with more people than the room's limit gets the limit as its own quantity (a breakout holds part of the group), so every saved line stays within its limit. Lindholmen's Hönö (12 × 7.5 m, a screen, a door on the bottom wall that is an emergency exit and a window on the left wall, both snapped onto the wall) has a U-shape of eight tables with chairs on the outside only (`seatsTop: 0`) and two Banquet layouts: "Banquet" (six numbered round tables, 60 seats) and "Banquet, long tables" (nine long tables, 54 seats); the seeded layouts keep their typed capacity. No layout stands in the exit's no-block zone. Vingaleden's M/S Kajan has a Seated layout of six round tables for 8 that takes its capacity from the seats (48). Lindholmen's Knippla (workshop) is an L-shaped room (14 × 11 m, its walls and a door, no drawn layouts). Every drawn layout has no warnings.
20. Table booking (ADR 0119, `seed-dining.ts`, `seed-reservations.ts`, `dining-checks.ts`, after the floor plans): Lindholmen has two restaurant rooms, both items of the Conference room type with setups, set up with `diningRoom.set`. **Kajen** (slug `kajen`, 20 × 12 m, two windows, an emergency exit) has a Dinner layout of 14 numbered tables (five round 2-seaters, seven 4-seaters, two 6-seaters, each with a party range; 11 and 12 are walk-ins, not bookable online) and a Lunch layout copied from it with `layout.create` (`copyFromId`). Dinner has three combinations: Long table (7 + 8, 6-8 people), Window pair (11 + 12, 3-4, not online) and Big group (4 + 5 + 6, 9-12, not online). Two sittings: Lunch (Mon-Fri, starts 11:30-13:30, layout Lunch, 20 covers per slot, an exception on 23 December with starts 12:00-14:00, "Christmas lunch") and Dinner (Tue-Sat, starts 17:00-21:00, layout Dinner, 24 covers per slot, turn times 90 min for 1-2, 120 for 3-4, 150 for more, deposit from 8 people at 200 kr per person, closed on 24 December of the seed year). **Terrassen** (slug `terrassen`, the summer terrace, a long narrow 24 × 6.5 m deck with an emergency exit) has one Terrace layout of 10 tables (six round 2-seaters, four 4-seaters), one combination (Long table, 8 + 9, 5-8 people) and two sittings with 16 covers per slot: Terrace lunch (every day, 11:30-14:00) and Early dinner (Thu-Sun, 17:00-20:00). Both rooms open for booking until the end of the local day 60 days after the seed's today (venue zone). The organization's one booking page (`bookingPage.update`, on Kajen's setup) has the organization's slug (`lindholmen-demo`, unique across Bibi) and intro and policy in sv and en, and is published; its colour and contact details are the organization's brand (below). Reservations (`reservation.create` as SYSTEM): about 30 for Kajen over today and the next seven days (lunch Mon-Fri, dinner Tue-Fri, a few with a need count against the Allergens list), among them one seated and one completed today, one cancelled and one no-show yesterday, plus an online-only block on tables 11 and 12 tonight; about 10 for Terrassen over today and the next three days. A table taken at that time is skipped. Vingaleden has none. `checkDemoDining` asserts, per room, the item, the drawn tables (and which are not online), the combinations, the sittings, enough reservations (Kajen also one of each outcome) and the published page. The layout count check includes the copies. `deleteOrganizations` removes the table booking rows first.
20. Intake preview (ADR 0081, `preview-checks.ts`, after the grid checks): `order.previewLines` with L12's Strategy meeting line (Styrsö, D+5 10–12) as a draft line reports a `HARD_CLASH` naming L4's reference (its Booked Styrsö line) with `refusesCreate` false, since Lindholmen's entry status New starts a conference room Prebooked (soft). The first package with a guest range (Lindholmen: Small meeting, 2–6; Vingaleden: its package, 1–12) previewed for one guest above its maximum lands in `OUTSIDE_RANGE`. The preview writes nothing.
21. Option quantities (ADR 0082, `option-quantity-checks.ts`): the Three-course dinner's Main course is a split group (choose 1–2 different main courses). L9's Team dinner (14, D+8 17–20) chooses Beetroot carpaccio, Cloudberry parfait and the main course split 10 Venison fillet + 4 Celeriac steak with `line.chooseOptions`; the two main course lines get a line price of 0 kr (`line.update`), so the quote lists them (`INCLUDED`, not counted). Each option line stores its quantity, and L9's accepted quote freezes them as order lines of 10 and 4. The Conference lunch's Main course is split too (choose 1–4): L11's Board lunch splits it 7 Oven-baked cod loin + 3 Mushroom risotto at 0 kr on the line, frozen as 7 and 3 on L11's quotes.
22. Intake create (ADR 0081 decisions 9 and 11, `intake-create-checks.ts`, after the preview check): inside a transaction that is rolled back, `order.create` makes an order for the first order's customer and contact with one line D+400 for 14 of the item with a split group (Lindholmen: the Three-course dinner, every group's least pick, 10 + 4 of the main courses), the line's options and one need (a requirement type made for the check, the first list value × 2), with `intakeKey`. The same call again returns the same order. Exactly one order has the key, with the line, its option lines and the need. Nothing stays in the demo data.
23. Similar customers (ADR 0081, `similar-customer-checks.ts`): `customer.findSimilar` for the name "NORDKUST LOGISTIK" and a nordkust.test email returns exactly the organization's Nordkust Logistik customers (Lindholmen: Nordkust Logistik AB and Nordkust Logistik i Göteborg), each by both `NAME` and `EMAIL_DOMAIN`, and a gmail.com address matches nothing. Vingaleden has no such customer and skips it.
24. Intake showcase (ADR 0081, `showcase-checks.ts`, after the preview check): `order.previewLines` with the Small meeting package on the period of L7 (D+1 10-12, 4 guests; L7 holds Asperö) puts it in `CLASHES`, the Wine tasting package (8-16 guests) previewed for 14 guests on a free day (D+400) is `AVAILABLE` with its three lines, and `customer.findSimilar` for a `kvarnby.test` address finds exactly Kvarnby Design AB. Lindholmen only. The preview writes nothing.
25. Add-ons (ADR 0088, `add-on-checks.ts`, after the option quantities): L11's Board meeting (Styrsö, D+6 09–12) has a Projector add-on for the morning only (Projector for the morning, 09–10:30, quantity 1, the item's 450 kr), and its Break buffet (Afternoon break, D+6 10:30–10:50) picks Carrot cake in its Snack group (choose 1) with Oat ball (25 kr) and Fresh fruit (20 kr) as add-ons at their own line price (dishes have none), following the buffet's period and headcount. Each data add-on is an `ADD_ON` line under its line (the options `OPTION` lines), one without its own time has its line's period, and every sent quote of L11 freezes each add-on as an order line with role `ADD_ON` and its line's `parentLineId`, counted (`inTotal`) with a positive total, right after its parent (`position`), and the quote's total excl. VAT is the sum of its counted lines.
26. Default choices (ADR 0089, `choice-default-checks.ts`, after the option quantities): each package line's stored default choices match the data files (Lindholmen's Afternoon break buffet: Carrot cake), the buffet line of L10, made from that package, has Carrot cake as its option line, and L4's Morning coffee (Morning break, whose Snack group needs one pick) has none chosen and reads with the line warning `UNCHOSEN_REQUIRED_GROUP`.
27. Notifications (ADR 0094, `notification-checks.ts`): every order's main assignee was told with an `ASSIGNED` notification, made by the `followUp` of `order.create`, `order.createFromTemplate` and `assignment.assign` (the seed acts as SYSTEM, so nobody is skipped as the actor); status moves and sent run sheets notify the people on the order the same way. No notification is for a non-member. Nothing is seeded by hand: the commands make them. Anna Berg (Lindholmen) is assigned L8 and follows L2–L6, W1, W2 and Maria's and Sara's generated orders, so she has notifications of every seeded kind; afterwards she marks her 4 oldest read with `notification.markRead` as herself (`notificationReads` in the data file, `seed-notification-reads.ts`), and the check asserts 4 read and at least one unread.
28. Brand (ADR 0124, `seed-profiles.ts`, `brand-checks.ts`): `organizationProfile.update` sets each organization's brand from its data: Lindholmen accent `#0b5c7a`, phone +46 31 555 01 00, hej@lindholmen-demo.bibi.test and 10 quote validity days; Vingaleden accent `#1f5f3f`, phone +46 31 555 02 00, bokning@vingaleden-demo.bibi.test and the default 7. Both show on the booking page and in customer emails. `checkDemoBrand` asserts the four values. Kvarnby sets nothing.

The checks that run today:
- **Dashboard (ADR 0079, 0080, 0086):** `checkDemoDashboard` (`dashboard-checks.ts`, see Dashboard data): the Workload tab's status cards and their trends, what needs attention, scheduled orders, utilisation and booked-ahead value of `dashboard.summary`, and won and lost orders and the money trends of `finance.overview` over the last six months.
- **Comments (ADR 0115):** `seed-comments.ts`: the first seeded staff member comments on the first order with a line that goes on a run sheet, once on the whole order and once on that line, and a second member replies to the order comment mentioning its author (a `COMMENT_MENTIONED` notification), before the run sheets are generated. `checkDemoComments` (`comment-checks.ts`) asserts the line comment is on the order's current run sheet.
- **Order versions (ADR 0116):** `checkDemoVersions` (`version-checks.ts`): every order's newest version holds the order as it is now (versions are captured by the same operations that seed the lines), every sent quote points at a version of its own order, and L4, changed after its quote (`changeAfterQuote`), no longer equals that quote's version; no data of its own.
- **Needs you (ADR 0110, spec: home):** `checkDemoNeedsYou` (`needs-you-checks.ts`): read as each member, `myWork.tasks` shows at least two kinds of task in an organization with orders, from the orders' assignees, run sheets, holds, quotes, messages, invoices and tasks already seeded; no data of its own.
- **Tasks (ADR 0117, 0120):** `checkDemoTasks` (`task-checks.ts`), see Tasks under Lindholmen. The `records` and `record-relations` reconciliations cover tasks too, `task-holds` their room holds and `task-status` their pipeline status (ADR 0121).
- **Part 1 (roles):** the members per organization, and that every user has their fixed role (ADR 0034) according to the tables.
- **Permission overrides (ADR 0050):** `checkDemoPermissions` (`permission-checks.ts`) asserts that every documented override is stored for its member (via `permission.get`). Lindholmen has two: Maria Holm (`manager`) has `payment:read` denied, so she handles bookings but does not see money; Peter Sjoberg (`member`) has `item:write` and `item:write` allowed, so he reads everything and also keeps the catalogue up to date. Seeded with `permission.update` in `seed-roles.ts` from the `overrides` of the user in `data/lindholmen/lindholmen.ts`.
- **Part 2 (configuration):**
  - The number of rows per organization matches for venue, vocabularies, vocabulary values, layouts, responsibilities, types, fields, items and capacities (point 1 for what exists).
  - Each responsibility covers the item types and has the default followers of the table below, in order (its join rows, ADR 0056).
  - Archiving a field that records have values for is refused with `CONFLICT`, and the refusal lists the blocking records in `issues` (`checkDemoRecords`, `record-checks.ts`, ADR 0056). Nothing changes.
  - `LINK` values are `RecordLink` rows (ADR 0056, `checkDemoLinks`, `link-checks.ts`, run from `config-checks.ts`): as many rows as the data files give (Lindholmen: L1 Host Mats Olsson, L3 Host Eva Sund; Vingaleden none), each pointing at an active record, no LINK field key in any `Record.fields`, and archiving a linked contact is refused with `CONFLICT` and leaves it active.
  - Vingaleden has no vocabulary "Allergens" (the first half of point 2).
  - Lindholmen's imported vocabulary "Allergens" has 14 values.
  - The number of item parts (`ItemPart`) per organization matches the data files.
- **Part 3 (catalog):** the whole catalog of both organizations is seeded via `item.create` as SYSTEM, parts after the items they contain, and Nordkust management team via `item.saveAsBundle` right after its customer. The checks compare with the data files per organization: the number of items (Lindholmen 77, Vingaleden 9), customer-specific bundles (Lindholmen 1), item parts (`ItemPart`, choice options included) and customisation groups (`ItemCustomisationGroup`). The test also verifies that the Three-course dinner has the groups Starter, Main course and Dessert over 8 parts, and that Nordkust management team belongs to Nordkust Logistik. Every customisation group in the tables is "choose 1" (`minPick` = `maxPick` = 1), except the Three-course dinner's Main course: split between guests, choose 1–2 (ADR 0082, check 21).
- **Part 2 (configuration), item type groups (ADR 0101):** before the types, every organization with item types gets the groups Spaces, Food & drink and Extras through `itemTypeGroup.create` (`item-type-groups.ts`, the way the welcome flow does) and each item type is created with its `groupId`: bookable rooms and spaces (Conference room, Boat) in Spaces, Dish, Drink and Meal in Food & drink, every other item type in Extras. `checkDemoItemTypeGroups` (`item-type-group-checks.ts`) asserts the three groups in order and that every demo item type is in its group.
- **Part 2 (configuration), item states:** every item type with states in the data files gets them from a template (ADR 0044) through `itemState.create`, initial state first; the type's default state "Active" is archived and the template's Released state becomes the type's expiry state (`entityType.update` `expiryStateId`). Templates: bookable (Prebooked `SOFT` `expires`, Booked `HARD` `inRunSheets`, Released), food (Estimated, Ordered, Locked `inRunSheets`, Released) and other (Planned, Confirmed `inRunSheets`, Released; on a `BOOKABLE` type Planned holds `SOFT` and Confirmed `HARD`). Lindholmen: Conference room and Equipment bookable, Dish, Drink and Meal food, Tour and Guide other; Package keeps "Active". Vingaleden: Boat and Skipper bookable, Tour and Add-on other. Lindholmen also has the line type Line (base `LINE`).
- **Part 4 (customers), started:** the number of customers and contact persons per organization matches the data files, and Nordkust Logistik has its price list with a general discount of 15 %. Order statuses and the status grid follow when those operations exist.
- **Part 5 (orders), started:** the number of orders per organization matches the data files, each with its customer, type, title (written in the data files, e.g. "Region strategy days"; generated density orders get the customer and their shape's label, "Hisingen Energi sales kickoff", `demo-title.ts`, so the seed never calls a model), desired period, headcount, own fields, main assignee and 0–2 followers by name (ADR 0034; `checkDemoAssignments` compares the counts). Each order is created through `order.create` in the entry status and then moved to its status. A status with a quote event (Lindholmen's Quote sent and Confirmed) is reached through the order's quote (ADR 0052): the order gets an untimed line of the item named in its `quote` (`line.create`, counting the headcount) unless one of its lines already has that item, then `quote.create` (valid 30 days, a live view of the priced lines) and `quote.send`, which freezes every priced line as an order line, and for Confirmed also `quote.accept`. L4's Conference lunch line is changed to 14 after its quote was accepted (`changeAfterQuote`), so L4 differs from its accepted quote; any other status (all of Vingaleden's, and Completed, Lost) through `order.changeStatus` (`checkDemoOrders` compares the number of orders per status and checks the minimum configuration: one entry and one closing status). The statuses are the organization's own (see Order statuses and the pipeline part below): open orders after the deal are Confirmed, L1, L2 and V1 Completed, L6 ("Budget") Lost, V2 ("Weather") Called off – weather, V3 Weather OK and V4 Weather hold. Requirements and the other lines follow. Responsibility assignments are derived (ADR 0055): no row exists for them except the explicit choices of `choices` in the data files, made through `assignment.assign` and `assignment.unfollow` (L11 only, in `seed-order-choices.ts`); `checkDemoChoices` (`choice-checks.ts`) asserts that exactly those rows are stored and that on every seeded order with lines each applicable responsibility's derived assignee and followers equal its defaults except those choices.
- **Part 5, predefined orders (ADR 0043):** each organization has its predefined orders (packages in the UI) from `data/<org>/templates.ts` (Lindholmen 3, Vingaleden 1), each with a guest range (ADR 0081), created with `orderTemplate.create` after the pipeline. Every seeded order is created with its customer's first contact (ADR 0081), and L3 carries a booking note. L7 (Small meeting) and L10 (Afternoon break) are created with `order.createFromTemplate`, not by hand, and start in the template's status, Confirmed. The Afternoon break package preselects Carrot cake on its buffet line (ADR 0089), so L10's buffet has it as its option line. `checkDemoTemplates` asserts the template and line counts against the data files and that each order made from a template has one line per template line, each in the state the status grid gives its item type for the template's status (the room Booked, the meal Ordered).
- **Part 5, holds (checks 5 and 6):** the leads F2, F3 and F6 stay before the quote (New) and each gets one room line through `line.create`, which starts in Prebooked, a soft hold. F2 (Kickoff) and F3 (Product launch) hold Vinga (auditorium) on D+45 09–17 with `holdsUntil` D+5; F6 (Team day) holds Hönö on D+12 with `holdsUntil` D−1. `checkDemoHolds` verifies that every seeded line of a lead without an override starts in its initial state, that F2 and F3 are two overlapping lines in a `SOFT` state with F2's `heldAt` before F3's, then runs `order.expireHolds` once: F6's line is Released and F2's and F3's lines are still Prebooked. The holds themselves are not checked by hand: the `line-holds` reconciliation (check 9) runs right after the expiry and compares every stored hold with what the lines say. The seed never writes `Occupancy` for a line; the holds appear by trigger when `line.create`, `line.changeState` and the status moves change the lines. `reset.ts` deletes the lines before the items, and their holds go with them (`ON DELETE CASCADE`), so the triggers need no special handling; the allocations go before the lines (their chain links cut first, ADR 0059) and the demands with their tags before the items. After seeding, F6's line is therefore already Released.
- **Part 5, pipeline and status grid (checks 8 and 10):** after the item types and states and before any order, `seed-pipeline.ts` gives each organization its own pipeline from `data/<org>/pipeline.ts`: the statuses are created with `orderStatus.create` (name and colour, flags then set with `orderStatus.update`) and their gates set with `orderStatus.setGates` (`gatesIn` in the data files become from-any gates; every status is free, ADR 0076, except those in `restrictedMoves`, set with `orderStatus.setTransitions` and `ONLY_THESE`) (the organization is provisioned with `pipeline: "none"`, so the default statuses of ADR 0043 are not created), then the grid is set with `statusGrid.setCell`. Lindholmen uses the conference-estate set (the status table above). Its grid: New, Site visit and Quote sent set Conference room to Prebooked and Tour and Guide to Planned; Confirmed sets Conference room and Equipment to Booked, Dish and Meal to Ordered and Tour and Guide to Confirmed. Cells left out keep the state (food and equipment before the deal, Drink throughout). Vingaleden uses its own tour-company set (below): Request and Weather hold set Boat and Skipper to Prebooked and Tour to Planned, Confirmed and Weather OK set them to Booked and Confirmed; Add-on has no cells. `checkDemoPipeline` (check 10) asserts per organization the number of statuses, restricted moves, status gates, item states and grid cells against the data files, one entry and one closing status, and exactly one initial state per item type. The same templates ship for every organization: `orderStatus.importTemplate` and `statusGrid.importTemplate` with `default` and `conference-estate`, and `provisionOrganization` applies `default`. The grid template matches by state name, so it fills the cells of every type that has a state of that name. The `event` flags of the status table come from the conference-estate template (`QUOTE_SENT` on Quote sent, `QUOTE_ACCEPTED` on Confirmed); Vingaleden's statuses have none, so both cases are covered. `checkDemoQuoteEvents` (`quote-event-checks.ts`) asserts that every order line has a `lineId` of a line on its quote's order, that exactly the accepted quotes of orders with `changeAfterQuote` (L4) differ from their orders, each flagging only that line's quantity, that each order made through a quote sits in its event status with one quote that is `SENT` (Quote sent) or `ACCEPTED` with `acceptedAt` and method `MANUAL` (Confirmed, accepted by SYSTEM so `acceptedBy` is empty), that orders made from a predefined order (L7, L10) have no quote, and that an organization without event statuses has only the quotes of its `won` orders (ADR 0079). New lines start in their entry status's cell. L4 gets a Styrsö line (D+5 09–13) and a Mobile sound system line (Sound for the conference, same time), which the grid moves to Booked (hard holds) when the seed confirms L4; the sound system's line gets a technician by prepick when it is added (check 15). L11 (Göta, D+6, Lead) has a Styrsö line (Board meeting, with its own unit price of 800 kr, ADR 0052) with a Projector add-on for 09–10:30 (ADR 0088), a Break buffet (Afternoon break with Carrot cake as its pick and Oat ball and Fresh fruit as add-ons, check 25), a Conference lunch line (Board lunch, its main course split between the guests: 7 cod loin and 3 mushroom risotto, ADR 0082) overridden to Locked with `line.changeState` and an untimed Projector hire line (quantity 1, no time, so it holds nothing and is not on the calendar). The other seeded lines have no quantity of their own and count the order's headcount (guaranteed if set, else estimated). L12 (Hisingen, D+5 10–12, Lead) soft-holds Styrsö inside L4's booking. `checkDemoGrid` then moves L11 to Confirmed (by accepting its quote; a status with an event cannot be entered with `order.changeStatus`) (its Styrsö line becomes Booked, the overridden lunch stays Locked) and tries to move L12 to Confirmed (it makes and sends a quote first, which moves L12 to Quote sent), which must be refused with `CONFLICT` naming the L12 line and leave L12 and its line unchanged. After seeding, L11 is therefore already Confirmed. `checkDemoArchive` (`archive-checks.ts`, run before `checkDemoGrid` so L11 is still in Quote sent) previews removing a populated status that no predefined order starts in (Quote sent, with a target status without an event and without a `REASON` or `ACCEPTED_QUOTE` gate as the target, since no order can be moved into an event status and the preview gives no reason) and a non-initial item state that lines use (with the type's initial state as the target), through `orderStatus.archivePreview` and `itemState.archivePreview`: every order or line moves and nothing blocks. The preview rolls back, so the seeded data is unchanged.
- **Busy calendar (#488, `density-checks.ts`):** after the fixtures, each organization gets generated orders from its `data/<org>/density.ts` (see Busy calendar below). `checkDemoDensity` asserts that every day from D−7 to D+30 has at least the weekday's minimum of blocks on the density's assets: lines that start that day and are not released. The generated orders also go through every other check (counts per status, assignees, prices, holds, quotes, reconciliation); they never touch an asset on a day a fixture uses it, so the fixtures' checks mean what they did.
- **Pipeline board (check 9):** `checkDemoBoard` runs `pipeline.board` (the default board, which has one phase per status) and asserts one column per seeded status, every seeded order on exactly one card in a known column (the closing orders of the retention window sit in the Closed lane). Cards also carry the held and booked line counts. No new data: the existing orders already cover every status.
- **Boards with phases (ADR 0067, 0111, `board-layout-checks.ts`):** `orderStatus.create` gives every organization the default view "Pipeline" (one phase per status, open statuses first, closing last), shared with everyone; no other views are seeded. `checkDemoBoardLayout` asserts per organization that the default view is the only board and is shared with the organization, that it has one active phase per status, that every status is in at most one phase, and, with `pipeline.board({ boardId, closedWithinDays: 365 })`, that every seeded order whose status is in a phase of the board is on exactly one card, in that phase's column, and that `unmappedCount` is the number of orders whose status is off the board. No new orders: the existing ones cover every status.
- **Part 5, money (ADR 0057, 0100):** an order's `money` in the data files gives it a deposit request and payments. Lindholmen's L3 gets a SENT deposit request "Advance at confirmation" of 5 000 kr (`deposit.create`, `deposit.send`), carrying the VAT split of its priced lines (ADR 0093). Each payment pays its own SENT deposit, since a quote is not paid directly (ADR 0106): L5 gets a card payment of 10 000 kr (`payment.create` with `depositId`) and L4 a Swish payment of 2 000 kr (`payment.create` with method `SWISH`, then `payment.startAttempt` by the public token, as the pay page does) and a manual payment of 3 000 kr (`payment.recordManual`, "Bank transfer"). Each is marked paid by the provider's `attempt.succeeded` signal through `payment.applySignal`, as the webhook would, except the manual one. L5's card payment then gets a refund of 500 kr (`payment.refund`, "One guest fewer") whose signal never comes: the seed runs `payment.retryRefunds` as the worker's `payment.refundRetry` job would 20 minutes later, which reads the refund at the provider (`refundStatus`) and completes it (ADR 0100). No provider is ever called: `withDemoPayments` (`demo-payments.ts`) installs a memory provider for Stripe (account CONNECTED at once), Swish (credentials connect, on-demand attempts), Fortnox and Visma (OAuth, invoicing, ledger) for the run, with a throwaway `INTEGRATION_SECRET_KEY` when the environment has none, and restores the built-in adapters afterwards. The seed connects Stripe first (`paymentAccount.startOnboarding`, `paymentAccount.sync`) and then each provider in the organization's `providers` (`integration.connect`; for OAuth providers also `integration.completeConnect` with the state from the consent URL), but only the first accounting system, since a venue has one at a time (ADR 0108): Lindholmen Stripe, Swish and Fortnox, Vingaleden Stripe and Fortnox. An invoice raised in the other one switches to it first (`ensureDemoLedger`: `integration.disconnect` of the connected one, then connect, which moves the INVOICE route): Vingaleden's VW1 is raised in Fortnox, then the seed switches to Visma for VW2. Money needs a connected accounting system (ADR 0106); with no INVOICE route saved yet, the connected one takes the documents (Fortnox first). `checkDemoPayments` (`payment-checks.ts`) asserts that every order with an accepted quote has the balance `payment.balance` derives (the quote's total minus its SUCCEEDED payments not on an invoice, counted straight from the rows), that there are as many SENT deposit requests as the data files give (one per `deposit` plus one per card, Swish and manual payment), and that the SUCCEEDED payments add up to the data files' `paidKr`, `swishKr` and `manual` amounts. Payments against invoices are left out of that check, since invoiced orders are billed from their invoices (`checkDemoFinance`, ADR 0077). `checkDemoProviders` (`provider-checks.ts`) asserts that exactly the wanted providers were connected and end DISCONNECTED (the last step of the seed's money part, `seed-disconnect.ts`, disconnects every fake connection inside `withDemoPayments` once the history, the routes and the finance are seeded, so Administration → Integrations shows nothing connected until an admin connects a real account; the history keeps pointing at the rows), that the Swish payment is SUCCEEDED with a SUCCEEDED Swish attempt and the manual one has no provider, that every credit note is ISSUED (with a provider reference when its invoice was raised in a provider), that every invoice is raised in a ledger with its provider reference and is paid only through an INVOICE payment or a card payment the provider registered, and that no refund is left PENDING (L5's lost refund SUCCEEDED). The routes and the deposit rule (ADR 0090, 0100) come last in the money part: `seed-payment-settings.ts` saves each organization's `PaymentSettings` and `PaymentMethodRoute` rows with `paymentSettings.update` as SYSTEM. Lindholmen gets a 30 % deposit rule, a 1 000 000 minor-unit minimum (10 000 kr, paid in full below it) and the routes card to Stripe, Swish to Swish and invoice to Fortnox; Vingaleden gets no rule and invoices to Visma. `checkDemoPaymentSettings` (`payment-settings-checks.ts`) reads them back with `paymentSettings.get`.
- **Part 5, value estimates (ADR 0074):** an order's `estimatesKr` in the data files are its estimates in order, each set with `order.update` so it lands in the estimate history. Lindholmen's L3 is estimated at 60 000 kr and raised to 85 000 kr; its accepted quote differs from both. F2 is estimated at 150 000 kr, then 120 000 kr, and F3 at 95 000 kr. Other orders have no estimate, so the board falls back to their priced lines. `checkDemoEstimates` (`estimate-checks.ts`) asserts that the stored histories equal the data files'.
- **Inbox (ADR 0085, `inbox-checks.ts`):** every organization is provisioned with its EMAIL endpoint (`<slug>@MAIL_INBOUND_DOMAIN`, stored as the slug) and its API endpoint. After the orders, `seed-inbox.ts` records the venue's own booking address `bokning@<slug>.bibi.test` as forwarding to the inbox address (`inboundEndpoint.setEmail`, keeping the slug) and stores three messages as SYSTEM: a mailed booking request to the organization address (Linnea Kvist of Kvarnby Design, "Wine tasting for 14 on 21 November", worded for the E2E draft model so "Read the request" fills it in) and a customer reply on the first order, both through `inboundMessage.receive` as the EMAIL adapter would, and a partner request ("Team day for 30", with form fields) through `inboundMessage.submit` on the API endpoint, then marks the partner request read (`inboundMessage.markRead`) so the inbox shows both its unread and its read table. `checkDemoInbox` asserts both endpoints and the own address, that the inbox (no order) holds exactly the EMAIL and the API request with only the mail unread, and that the reply is the one message on an order and also has its `InboundEmail` copy (expand phase).
- **All parts:** point 7.
- **Without a pipeline (`seed:demo -- --skip-pipeline`, ADR 0044):** the same organizations with roles, configuration, catalog and customers, but no order statuses, no grid and no orders, and every item type keeps its one default state "Active" (the state templates are not applied). The organizations are provisioned with setup status `PENDING`, so their admins land in the welcome setup (ADR 0061). `checkDemoSetupNeed` asserts the setup status (`PENDING` here, `COMPLETED` on a normal run), that `orderStatus.list` is empty, no grid cells and one state per item type; on a normal run it asserts the opposite. The customer and order counts expect no orders. `guard.ts` is unaffected: production is refused either way.

## Exceptions and sign-in

- The organization, the users and the memberships are Better Auth tables. They are written directly (`seed/demo/users.ts`), the same way sign-up and `addMember` do. Everything else goes through `execute` as `SYSTEM`, except each user's profile and working hours (`seed-profiles.ts`, ADR 0061), saved through `profile.update` and `workingHours.set` as that user because `self:*` operations refuse SYSTEM. The organization profile gets the venue's address. Admins get `admin` directly, the others get their role via `member.assignRole`. Right after, `provisionOrganization` gives each organization its defaults (a minimal set of order statuses, ADR 0043) as SYSTEM, the same way Better Auth's `afterCreateOrganization` hook does for a real sign-up.
- The users' email is `firstname.lastname@<slug>.bibi.test`, e.g. `anna.berg@lindholmen-demo.bibi.test`. Sign in with a magic link; the email ends up in Mailpit.
- **Mega admin (development):** when `seed:demo` runs for the demo organizations, it also creates `mega.admin@admin.bibi.test` ("Mega Admin"): a superadmin (`user.role = "superadmin"`, ADR 0015) and the `admin` of every demo organization, written directly like the other users (`seed-mega-admin.ts`). It is created once and kept across reseeds (same id), only its memberships are rebuilt. It is not part of any organization's member count (the checks run before it is added), and tests that pass their own `orgs` do not create it. `checkDemoMegaAdmin` (`mega-admin-checks.ts`, run by `run-mega-admin.ts`) asserts the superadmin role and the `admin` membership. The dev user switcher lists it as a top-level entry above the organizations.
- **AI models (development):** the same platform step gives every AI feature that has no model yet its demo model (`data`-style list in `ai-models.ts`: Claude Sonnet for `assistant.chat` and `order.intakeDraft`, Claude Haiku for `order.title`, a 1536-dimension embedding model for `search.embedding`), written as `AiSetting` rows updated by the mega admin (`seed-ai-models.ts`), so the assistant and search work right after `seed:demo`. A model a superadmin already chose in `/admin/ai-models` is never overwritten. `checkDemoAiModels` (`ai-model-checks.ts`) asserts every feature in `AI_FEATURES` has one. The ids are Vercel AI Gateway ids and can be changed in `/admin/ai-models`; the embedding feature needs a reindex when its model changes.
- Access uses the fixed roles as presets (ADR 0034, 0050): `member` reads everything except audit, assistant and API keys and changes nothing but comments (ADR 0115) and the inbox, `manager` also works in bookings and selling (customers, orders, lines, quotes, payments, run sheets), `admin` can do everything, including configuration and members. Admins add per-member overrides (Maria Holm and Peter Sjoberg in Lindholmen show both directions). What each person answers for (sales, coordinator, kitchen, caretaker) comes with responsibilities, not roles.
- Part 2 seeds the configuration and the bookable spaces: Lindholmen's 10 conference rooms and Vingaleden's 3 boats, each in the organization's venue. Part 3 seeds the rest of the catalog (dishes, drinks, meals, guides, tours, equipment, packages, skippers, trips and add-ons) in the same venue. A part has no layout of its own, so "Knippla in the Cabaret layout" and "The View, Banquet" are seeded as the room only; the layout is chosen on the line. Tour group sizes ("max 25 people") are not seeded, since Tour has no `SETUPS`. The requirement type is seeded with the other types; the requirements themselves come in part 5, after each order's lines (`seed-requirements.ts`).

---

# Lindholmen Experience Center

Slug `lindholmen-demo`. Venue: Lindholmspiren 1, 417 56 Göteborg. Opening hours (ADR 0064): weekdays 07–22, Saturday 09–18, closed on Sunday and on Christmas Eve (2026-12-24).

## Configuration

### Roles
Fixed roles (ADR 0034). The function in parentheses is what the person answers for; see Responsibilities below.

| User | Role |
|---|---|
| Anna Berg | admin |
| Erik Lund (sales) | manager |
| Sara Nilsson (sales) | manager |
| Johan Ek (coordinator) | admin |
| Maria Holm (coordinator) | manager |
| Ali Karimi (kitchen) | manager |
| Peter Sjoberg (caretaker) | member |
| Lena Strand (finance) | manager |

### Responsibilities
Seeded in part 2 via `responsibility.create` as SYSTEM, after the item types. Followers are optional.

| Responsibility | Covers (item types) | Default assignee | Default followers |
|---|---|---|---|
| Sales | Bundle | Erik Lund | Sara Nilsson |
| Coordinator | Conference room, Equipment, Tour, Guide | Johan Ek | Maria Holm |
| Head of kitchen | Dish, Drink, Meal | Ali Karimi | – |

### Vocabularies
| Vocabulary | Values |
|---|---|
| Allergens | Imported template "EU 14 allergens": Gluten, Crustaceans, Eggs, Fish, Peanuts, Soy, Milk, Tree nuts, Celery, Mustard, Sesame, Sulphur dioxide/sulphites, Lupin, Molluscs |
| AV and equipment | Imported template: Handheld microphone, Headset microphone, Lectern microphone, Lectern, Flipchart, Projector, Video conference kit |
| Languages | Imported template: Swedish, English, German, French, Spanish, Mandarin, Arabic |
| Diet | Vegetarian, Vegan, Halal, Pork-free |
| Severity | Intolerance, Allergy, Anaphylaxis |
| Accessibility | Wheelchair, Hearing loop, Guide dog |
| View | River, Courtyard, None |
| Dresscode | Casual, Blazer, Dark suit |

### Layout setup minutes
Layouts belong to rooms (see Conference rooms); a layout's setup minutes come from its name, the same in every room: Theatre 15, Classroom 30, U-shape 30, Boardroom 20, Cabaret 40, Banquet 60, Reception 15. A layout with none inherits the room's, then the type's (ADR 0103).

### Item types
Setup and teardown minutes are the type's defaults (ADR 0059); an item or a line overrides them.

| Type | Capabilities | Own fields |
|---|---|---|
| Conference room | `BOOKABLE`, `SETUPS`, `PRICED`; setup 15, teardown 15 min | Floor (number), Area m² (number), Ceiling height m (number), Daylight (yes/no), View (choice: View) |
| Dish | – | Allergens (multi-choice: Allergens), Diet (multi-choice: Diet) |
| Drink | `PRICED` | Allergens (multi-choice), Alcoholic (yes/no) |
| Meal | `PRICED`, `BUNDLE`, `CUSTOMISATIONS`; setup 30, teardown 15 min | Service style (choice: Buffet, Plated, Finger food) |
| Tour | `PRICED`, `BUNDLE`, `CUSTOMISATIONS`, `BOOKABLE` | Language (multi-choice: Swedish, English, German) |
| Guide | `BOOKABLE` | Language (multi-choice) |
| Equipment | `BOOKABLE`, `PRICED`; setup 10, teardown 10 min | Inventory number (text) |
| Wireless microphone | `BOOKABLE`; setup 5, teardown 5 min; a pool (check 13) | Inventory number (text) |
| Technician | `BOOKABLE`; Person (staffing); a pool (checks 13 and 15) | – |
| Host | `BOOKABLE`; Person (staffing); not a pool (check 16) | – |
| Bundle | `PRICED`, `BUNDLE`, `CUSTOMISATIONS` | Minimum quantity (number) |

### Other types
| Base entity | Types and fields |
|---|---|
| Customer | Company (Framework agreement yes/no) · Public sector (Peppol-ID) · Association. Every customer is a business with its org no. in `organizationNumber` (ADR 0106); Public sector customers set `requiresBuyerReference` (ADR 0105) |
| Contact | Contact person (Role: choice Orderer, Invoice recipient, Organizer) |
| Order | Conference (Purpose, Host: link to a Contact person) · Event (Dresscode: choice Dresscode, Speaker/entertainment) · Tour (School class yes/no) |
| Requirement | Requirement (field Severity: choice Severity). One type for every list: the dialog picks the list, then its value, so a type per list would only repeat it |
| Task | Site visit (plural Site visits, shape `MEETING`) · Final headcount due (plural Final headcounts due, shape `DEADLINE`), ADR 0117 |

### Order statuses (ADR 0043)
| Status | Flags |
|---|---|
| New | `entry`, `tasks` |
| Site visit | `tasks` |
| Quote sent | `event` `QUOTE_SENT` |
| Confirmed | `event` `QUOTE_ACCEPTED`, gates in: `ASSIGNEE` |
| Final count locked | gates in: `ASSIGNEE`, `ACCEPTED_QUOTE`; restricted: only to Completed and Cancelled |
| Completed | `closes`, `invoiceable`, gates in: `ASSIGNEE` |
| Lost | `closes`, gates in: `REASON` |
| Cancelled | `closes`, gates in: `REASON` |

### Item states and the status grid (ADR 0044)
| Item type | States (initial first) |
|---|---|
| Conference room, Equipment (`BOOKABLE`) | Prebooked (`SOFT`, `expires`), Booked (`HARD`), Released |
| Dish, Drink, Meal | Estimated, Ordered, Locked (`inRunSheets`), Released |
| Tour, Guide | Planned, Confirmed, Released |

| Status | Rooms and equipment | Food | Tours and guides |
|---|---|---|---|
| New, Site visit, Quote sent | Prebooked | Estimated | Planned |
| Confirmed | Booked | Ordered | Confirmed |
| Final count locked | keep | Locked | keep |
| Completed, Lost, Cancelled | Released | Released | Released |

### Order templates
| Template | Type | Status | Lines (offset from the order start, length) |
|---|---|---|---|
| Small meeting | Conference | Confirmed | Asperö (Boardroom) 0 min, 2 hours; Coffee and tea 0 min, 2 hours, no quantity (the headcount) |
| Afternoon break | Conference | Confirmed | Öckerö (Cabaret) 0 min, 3 hours; Afternoon break 60 min, 30 min, no quantity (the headcount), Carrot cake preselected (ADR 0089) |
| Wine tasting (8-16 guests) | Conference | Confirmed | Hönö (Cabaret) 0 min, 3 hours; Wine package (2 glasses) 30 min, 90 min, no quantity; Mobile sound system 0 min, 3 hours, quantity 1 (needs a technician from the pool, so Create may show a pool shortage) |

L7 and L10 are created with `order.createFromTemplate` from these (see Orders). Both start in Confirmed, so the grid books the room (Booked) and orders the meal (Ordered); Coffee and tea is a drink and keeps its initial state.

### Run sheets
| Run sheet | Item types | Requirements | To (responsibility, ADR 0034) |
|---|---|---|---|
| Kitchen order | Dish, Drink, Meal | Allergens, Diet | Head of kitchen |
| Setup order | Conference room, Equipment | Accessibility | Coordinator |
| Guide brief | Tour, Guide | Accessibility | Coordinator |

The definitions (`data/<org>/run-sheets.ts`) are made with `runSheetDefinition.create` right after the responsibilities, before any order, so the orders' line and need commands generate versions (ADR 0092). After the orders, `seed-run-sheets.ts` runs `runSheet.generate` for every order with an active line of an included type in an `inRunSheets` state, which gives orders made without a later line command their first version; an unchanged run sheet keeps its version. Lindholmen's Kitchen order is regenerated during the seed, so it has an older, non-current version. `checkDemoRunSheets` (`run-sheet-checks.ts`) asserts that each organization with definitions has run sheets and that the default assignee of a current one's responsibility finds it with `involves:me is:current` as a member; the `run-sheet-current` reconciliation checks `RunSheet.current`.

### Finance (ADR 0077)
- Organization number 556677-8899. Revenue accounts per item type, mapped on the connected ledger: Conference room 3010, Meal 3051, Dish 3051 and Drink 3052. Every other type uses Default revenue, 3001; Deposits is 2420 (a new Fortnox connection is pre-mapped to both, ADR 0123).
- `seed-finance.ts` maps the item types' accounts (`accountMapping.set`) after the sales; there is no SIE export (ADR 0106).
- Invoices: L1 and L2 are invoiced after their events and sent (`invoice.create`, `invoice.send`). L1 is paid in full by card, marked SUCCEEDED by the paid signal. L2 is unpaid and due five days ago, so it is overdue on Financials.
- A year of history (`data/lindholmen/year-orders.ts`): L16–L28 are Completed events from D−325 to D−7 across seven customers (rooms with quantity 1, meals and coffee), each invoiced two days after the event with 30 days to pay. Each step runs at its own date through the context clock (`OperationContext.now`, ADR 0064), so `sentAt`, `paidAt` and the refund date are in the past and every month of the last twelve has an invoice. Ten are paid by card; L19's payment gets a partial refund of 2 000 kr at D−200, started in Bibi with `payment.refund` and confirmed by the provider's `refund.succeeded` signal (ADR 0100). L25 gets a credit note of 1 000 kr (`invoice.credit`, "Fewer guests than invoiced"), so it owes less; Fortnox issues the credit. L23 (over 60 days), L25 (31–60) and L28 (not due) stay open, so with L2 every aging bucket has money. Vingaleden has no finance block and no accounts; it has two provider invoices (ADR 0100): VW1 is raised in Fortnox (the INVOICE route is set to it first) and paid there, its payment mirrored by `invoice.sync` from the fake's payment list as the Topics stream would, and VW2 is raised in Visma, open, with a credit note of 100 kr confirmed by Visma and a card payment of 50 kr that Bibi registers on the Visma invoice (`registerPayment`), so Visma's books hold it and its poll does not count it again. VW3 is won and not yet invoiced, a Confirmed trip at D+10, so the dashboard has value booked ahead on any day of the month.

## Catalog

Every item has a Lucide icon (`data/item-icons.ts`): many have their own by name (Scrambled eggs `egg-fried`, Vinga `theater`, Sunset tour `sunset`), the rest their type's (rooms `presentation`, dishes `utensils`, drinks `wine`, meals `salad`, tours `map`, boats `ship` and so on). No demo item or package has an uploaded image, so the app shows icons.

### Conference rooms (10)
Price per hour excl. VAT. Each room has layouts named after its arrangements, each with its own capacity; the room's people limit (`maxPeople`) is one person per m² of its area. Vinga (auditorium) has its own teardown of 30 minutes (the type's is 15).

| Room | Floor | m² | Daylight | View | Layouts (capacity) | SEK/h |
|---|---|---|---|---|---|---|
| Vinga (auditorium) | 1 | 260 | yes | River | Theatre 220, Classroom 120, Banquet 160, Reception 250 | 4,500 |
| Hönö | 2 | 90 | yes | River | Theatre 70, Classroom 40, U-shape 28, Cabaret 48, Banquet 56 | 1,900 |
| Öckerö | 2 | 70 | yes | Courtyard | Theatre 50, Classroom 30, U-shape 22, Cabaret 36 | 1,500 |
| Styrsö | 3 | 45 | yes | River | Boardroom 16, U-shape 14 | 950 |
| Vrångö | 3 | 45 | yes | Courtyard | Boardroom 14, U-shape 12 | 900 |
| Donsö | 3 | 32 | yes | River | Boardroom 10 | 700 |
| Brännö | 3 | 32 | yes | Courtyard | Boardroom 10 | 650 |
| Asperö | 3 | 20 | no | None | Boardroom 6 | 450 |
| Knippla (workshop) | 1 | 120 | yes | Courtyard | Classroom 50, Cabaret 60, Reception 100 | 2,200 |
| The View (roof terrace) | 5 | 150 | yes | River | Banquet 90, Reception 150 | 3,800 |

Kajen (restaurant, floor 1, 240 m², people limit 60, SEK 1,200/h) and Terrassen (terrace restaurant, 156 m², people limit 30, SEK 800/h) are an eleventh and a twelfth conference-room item set up for table booking; see check 20, Table booking.

### Dishes (24)
| Dish | Allergens | Diet |
|---|---|---|
| Sourdough bread with butter | Gluten, Milk | Vegetarian |
| Yoghurt with granola | Milk, Gluten, Tree nuts | Vegetarian |
| Scrambled eggs | Eggs, Milk | Vegetarian |
| Fresh fruit | – | Vegan |
| Cinnamon bun | Gluten, Milk, Eggs | Vegetarian |
| Carrot cake | Gluten, Eggs, Milk, Tree nuts | Vegetarian |
| Oat ball | Gluten | Vegan |
| Oven-baked cod loin, browned butter | Fish, Milk | Pork-free |
| Veal roast with red wine sauce | Milk, Celery, Sulphur dioxide/sulphites | Pork-free |
| Mushroom risotto | Milk | Vegetarian |
| Lentil stew with coconut rice | Celery | Vegan |
| Green salad and bread | Gluten | Vegan |
| Skagen shrimp salad on rye bread | Crustaceans, Eggs, Gluten, Mustard | – |
| Beetroot carpaccio with chèvre | Milk, Tree nuts | Vegetarian |
| Venison fillet, celeriac purée | Milk, Celery, Sulphur dioxide/sulphites | Pork-free |
| Pan-fried pike-perch, mussel sauce | Fish, Molluscs, Milk, Sulphur dioxide/sulphites | Pork-free |
| Celeriac steak, mustard vinaigrette | Celery, Mustard | Vegan |
| Chocolate fondant with hazelnut | Tree nuts, Eggs, Milk, Gluten | Vegetarian |
| Cloudberry parfait | Eggs, Milk | Vegetarian |
| Lemon sorbet | – | Vegan |
| Toast Skagen | Crustaceans, Gluten, Eggs | – |
| Charcuterie and cheese | Milk, Mustard, Sulphur dioxide/sulphites | – |
| Hummus with vegetable sticks | Sesame | Vegan |
| Spiced nuts | Tree nuts, Peanuts | Vegan |

### Drinks (6)
| Drink | Price | Allergens | Alcohol |
|---|---|---|---|
| Coffee and tea | SEK 35/pp | – | no |
| Mineral water | SEK 25/each | – | no |
| Sparkling welcome drink | SEK 95/pp | Sulphur dioxide/sulphites | yes |
| Alcohol-free bubbly | SEK 65/pp | – | no |
| Lager from Göteborg | SEK 85/each | Gluten | yes |
| Wine package (2 glasses) | SEK 225/pp | Sulphur dioxide/sulphites | yes |

### Meals (6)
Parts without a customisation group are mandatory. Meals are sold at 12 % VAT (`vatRatePercent` on the item); everything else uses the venue's default of 25 %.

| Meal | Price/pp | Parts |
|---|---|---|
| Conference breakfast | 125 | Sourdough bread, Yoghurt with granola, Scrambled eggs, Fresh fruit, Coffee and tea |
| Morning break | 65 | Coffee and tea + **choose 1:** Cinnamon bun, Oat ball, Fresh fruit |
| Afternoon break | 65 | Coffee and tea + **choose 1:** Carrot cake, Oat ball, Fresh fruit |
| Conference lunch | 245 | Green salad and bread, Mineral water + **main course, split between guests, choose 1–4:** Cod loin, Veal roast, Mushroom risotto, Lentil stew |
| Three-course dinner | 595 | **Starter, choose 1:** Skagen shrimp salad, Beetroot carpaccio · **Main course, split between guests, choose 1–2:** Venison fillet, Pike-perch, Celeriac steak · **Dessert, choose 1:** Chocolate fondant, Cloudberry parfait, Lemon sorbet |
| Reception buffet | 245 | Toast Skagen, Charcuterie and cheese, Hummus with vegetable sticks, Spiced nuts (all mandatory) |

### Guides and tours
- Guides (`BOOKABLE`): Emma Lind (Swedish, English), Oskar Ahl (Swedish, German), Nora Falk (Swedish, English).
- Exhibition tour: 60 min, max 25 people, SEK 1,450 per group. **Choose 1 guide.**
- Evening tour: 90 min, max 25 people, SEK 2,200 per group. **Choose 1 guide.** Shows that something bookable can sit in a customisation group.
- Design workshop: 120 min in Knippla, SEK 395/pp. Contains the room Knippla in the Cabaret layout.

### Equipment
Projector (SEK 450), Mobile sound system (SEK 900), Extra whiteboard (SEK 150), Hearing loop (SEK 0).

Wireless microphone: a pool of ten interchangeable units (Wireless microphone 01 to 10, inventory numbers LEC-MIC-001 to LEC-MIC-010), a type of its own (check 13).

The Projector and the Mobile sound system each need one technician for their setup and teardown (`itemDemand.create` right after the item, check 15). Technician: a pool of two people (Technician 1 and 2), the Person type Technician, seeded after the equipment. Host 1 is the only item of the Person type Host, a second position for check 16.

### Bundles (5 in the catalog + 1 customer-specific)
| Bundle | Price/pp | Contents (offset from start) |
|---|---|---|
| Half-day conference | 545 | **Room, choose 1:** Hönö, Öckerö, Styrsö, Vrångö (+0:00, 4 h) · Morning break (+1:30) · Conference lunch (+3:30) |
| Full-day conference | 795 | **Room, choose 1:** Hönö, Öckerö, Styrsö, Vrångö (+0:00, 8 h) · Morning break (+1:30) · Conference lunch (+3:30) · Afternoon break (+6:00) |
| Day + evening | 1,016 | Sparkling welcome drink (+0:00) · **Room, choose 1:** Hönö, Öckerö (+0:15, 7 h) · Morning break (+1:30) · Conference lunch (+3:00) · Evening tour (+8:00) · Reception buffet (+9:30) |
| Evening event | 1,290 | Evening tour (+0:00) · Sparkling welcome drink (+1:30) · The View, Banquet (+1:30, 5 h) · Three-course dinner (+2:00) · Wine package (+2:00) |
| Conference day | 695 | Vrångö (+0:00, 8 h) · Morning break (+1:30, 30 min) · Conference lunch (+3:30, 1 h); no customisations, expanded on L15 (ADR 0059) |
| Nordkust management team *(customer: Nordkust Logistik)* | 595 | Styrsö, Boardroom (+0:00, 4 h) · Morning break (+0:30) · Conference lunch (+3:00) |

## Customers

Contact persons have the type Contact person; the role in parentheses is its Role field. Contacts without a role in the table are Orderer, except Eva Sund (Organizer), Ekonomienheten (Invoice recipient) and Ulla Berg (Organizer).

| Customer | Type | Contacts | Price list |
|---|---|---|---|
| Nordkust Logistik AB | Company (framework agreement) | Karin Wallin (orderer), Fakturor Nordkust (invoice recipient) | Nordkust framework agreement: −15% on everything |
| Hisingen Energi AB | Company | Mats Olsson | – |
| Västra Sjukvårdsregionen | Public sector (Peppol, requires buyer's reference) | Eva Sund (reference VSR-2026-0412), Ekonomienheten | – |
| Kvarnby Design AB | Company | Linnea Kvist | – |
| Göta Advokatbyrå KB | Company | Henrik Strand | – |
| Älvstrand Tech AB | Company | Amir Haddad | – |
| Göteborgs Seglarsällskap | Association | Ulla Berg | – |
| Nordkust Logistik i Göteborg | Company | Per Lind (per.lind@nordkust.test) | – |

Nordkust Logistik i Göteborg is a near-duplicate of Nordkust Logistik AB, registered separately by mistake; both have a contact at nordkust.test. It is what `customer.findSimilar` suggests (ADR 0081, check 23).

## Orders

The main assignee (A) and followers (F) are given by first name (ADR 0034): the coordinator answers for an order and the salesperson follows it.

### Leads, holds and quotes
| # | Customer | What | Status | Shows |
|---|---|---|---|---|
| F1 | Göteborgs Seglarsällskap | Anniversary party, 150 people, D+60 | New, no assignee yet | the inbox |
| F2 | Hisingen Energi | Kickoff, 100 people, D+45 in Vinga | Site visit, A Erik. Vinga D+45 09–17 `Prebooked`, `holdsUntil` D+5 | a soft hold |
| F3 | Kvarnby Design | Product launch, 80 people, D+45 in Vinga | Site visit, A Sara. Vinga on the same time `Prebooked` (held later than F2) | overlapping soft holds, "held since" |
| F4 | Västra Sjukvårdsregionen | Workshop, 30 people, D+40 | Quote sent. Quote v1 (40 people) replaced by **v2 (30 people) `SENT`**, valid until D+10 | quote versions |
| F5 | Göta Advokatbyrå | Evening event, 40 people, D+20 | Lost, reason "Price". Quote v1 `DECLINED` | loss reason |
| F6 | Älvstrand Tech | Team day, 20 people, D+12 | Site visit. `holdsUntil` D−1, room line `Prebooked` until `order.expireHolds` runs | expiry |

### Orders after the deal
| # | Customer · type | When | Count | Contents | Status | A / F | Shows |
|---|---|---|---|---|---|---|---|
| L1 | Hisingen Energi · Conference | D−21 | 40 | Full-day conference in Hönö (U-shape), Conference lunch line; invoiced, paid by card | Completed | Johan / Erik | history, a paid invoice (ADR 0077) |
| L2 | Kvarnby Design · Event | D−10 | 80 | Evening event, Three-course dinner line; invoiced, unpaid, due five days ago | Completed | Maria / Sara, Anna | history, an overdue invoice (ADR 0077) |
| L3 | Västra Sjukvårdsregionen · Conference | D+3 | 60 | Day + evening in Hönö (Theatre) + Projector. In the evening the Reception buffet is replaced by the Three-course dinner. | Final count locked, a sent deposit request of 5 000 kr (ADR 0057) | Johan / Erik, Maria, Anna | **Requirements:** Gluten × 4 (Allergy), Tree nuts × 1 (Anaphylaxis), Vegetarian × 8, Wheelchair × 1. The nuts give "may contain" without blocking. See note below. |
| L4 | Göta Advokatbyrå · Conference | D+5 09–13 | 12 | Half-day conference, Styrsö (Boardroom), Booked by the grid, + Conference lunch (14 after the quote was accepted), + Morning coffee (Morning break 10:30–10:50, snack not chosen yet, ADR 0089) | Confirmed | Maria / Sara, Anna | simple order, the hard hold that blocks L12, an order that differs from its accepted quote |
| L5 | Älvstrand Tech · Event | D+14 | 120 | Vinga (Reception) + Reception buffet + Wine package | Confirmed, 10 000 kr of the accepted quote paid by card (ADR 0057) | Maria / Erik, Anna | **Blocked kitchen order:** Crustaceans × 2 (Anaphylaxis) against Toast Skagen, which is mandatory |
| L6 | Hisingen Energi · Conference | D+30 | 25 | Full-day conference | Cancelled, reason "Budget" | Erik / Anna | cancellation |
| L7 | Göta Advokatbyrå · Conference | D+1 10–12 | 4 | Asperö (Boardroom) + Coffee and tea | Confirmed, payment link sent | Sara / – | order from the Small meeting template, payment pending |
| L10 | Hisingen Energi · Conference | D+4 13–16 | 6 | Öckerö (Cabaret) + Afternoon break | Confirmed, on invoice | Johan / Erik | order from the Afternoon break template, invoice |
| L8 | Göteborgs Seglarsällskap · Tour | D+2 14:00 | 22 | Exhibition tour with guide Oskar (German) | Confirmed | Anna / Sara | Tour type, bookable guide |
| L9 | Kvarnby Design · Conference | D+8 09–20 | 18 | Design workshop + Conference lunch + Team dinner for 14 (Three-course dinner, main course split 10 Venison / 4 Celeriac steak) | Confirmed | Maria / Sara | activity that contains a room; split option quantities frozen in the accepted quote (check 21) |
| L11 | Göta Advokatbyrå · Conference | D+6 09–13 | 10 | Styrsö (Boardroom, own price 800 kr) with a Projector add-on 09–10:30 + Break buffet (Afternoon break: Carrot cake picked, Oat ball and Fresh fruit as add-ons) + Conference lunch (main course split 7 cod, 3 risotto), the lunch line overridden to Locked, + Projector hire without a time | Quote sent (check 8 moves it to Confirmed) | Maria / – | a line state override that survives a status move; the only explicit responsibility choices: Head of kitchen answers as Johan instead of the default Ali, and Maria has left Coordinator's default followers (ADR 0055); add-ons nested on the program, its sent quote and the kitchen run sheet (check 25, ADR 0088) |
| L12 | Hisingen Energi · Conference | D+5 10–12 | 8 | Styrsö, a soft hold inside L4's booking | Lead | Erik / – | a status move blocked by a hard hold (check 8, e2e) |
| L13 | Kvarnby Design · Conference | D+20 09–12 | 14 | Workshop in Hönö **or** Styrsö (alternative group "Workshop room", both `Prebooked`) + Conference lunch | Quote sent | Maria / – | alternatives: the quote shows both rooms and counts the cheaper as a "from" price (check 10) |
| L14 | Älvstrand Tech · Conference | D+25 09–12 | 16 | Planning in Hönö **or** Styrsö (alternative group "Planning room") + Conference lunch; the customer picked Hönö on accept | Confirmed | Johan / – | a chosen alternative: Hönö Booked by the grid, Styrsö released (check 10) |
| L15 | Hisingen Energi · Conference | D+18 09–17 | 24 | Conference day expanded with `line.expandBundle`: the bundle line (695 kr per person, `Active`) and part lines Vrångö (`Prebooked`), Morning break and Conference lunch (`Estimated`) | Quote sent | Johan / Erik | a bundle line and part lines; the quote charges the bundle line only, with VAT per rate (25 % and 12 %) that sums exactly (check 14) |

**Note on L3:** the nut allergy hits Chocolate fondant, which has the alternatives Cloudberry parfait and Lemon sorbet. The result is "may contain" and no blocking (check 4). The replacement is made on the order's copy of the package, so the catalog package is not changed (snapshot, ADR 0021). L3 thus also shows that a package can be adapted for a single occasion.

## Tasks (ADR 0117, 0120, 0121)

Created after the orders and their comments with `task.create` as SYSTEM (`seed-tasks.ts`, data in `data/lindholmen/tasks.ts`), a task with a customer with its first contact, each with an explicit assignee, who is told (`ASSIGNED` with the task as subject). Times are local in the organization's zone. Lindholmen's task types are Site visit, Final headcount due and To-do (no shapes, ADR 0120). The prebook and book lie beyond the busy calendar (D+30), on days no fixture uses their rooms. Vingaleden has no task types and no tasks. A task without an order starts in the entry status New (it holds tasks, ADR 0121); Kvarnby's site visit is then moved to Site visit with `task.move`. The tasks with an order have no status.

| Type | Customer | Due | Rooms | Order | Assignee | State |
|---|---|---|---|---|---|---|
| Site visit | Kvarnby Design | next Thursday after D (D+1 to D+7) 14:00 | Vinga (auditorium), related | – | Erik | open: a prospect before any order, in Site visit on the pipeline |
| Site visit | Västra Sjukvårdsregionen | D−14 10:00 | Vinga (auditorium), related | L3 | Johan | done D−14 10:00, marked done by Johan himself (`task.complete` as him) |
| Final headcount due | Göta Advokatbyrå | D−1 12:00 | – | L4 | Anna | open and overdue: Anna's `TASK_DUE` need in LATE |
| Site visit | Hisingen Energi | D+3 10:00 | Öckerö, prebooked D+35 08–17 (soft hold) | – | Erik | open |
| Site visit | Älvstrand Tech | D+5 13:00 | Knippla (workshop), booked D+38 09–16 (hard hold) | – | Johan | open |
| To-do | – | – | – | – | Anna | open, no customer and no due time |

`checkDemoTasks` (`task-checks.ts`): the organization has exactly the data files' tasks in order, each task with an `order` is linked and has no status, each open task without one sits in its `status` (else the entry status), the done one has its assignee as `doneById`, each open task past its due time is its assignee's `TASK_DUE:<taskId>` need in LATE (`myWork.tasks` read as that member), and there is one active `SOFT` task hold per prebooked room and one `HARD` per booked room of the open tasks. The `task-holds` reconciliation compares every task hold with the tasks' rooms, and `task-status` checks every task's status: none with an order, and every open, active task without one in a status that holds tasks (flagged, active, not closing), unless no status does.

## Busy calendar (generated, #488)

So the calendar's week and month views look like a real season, both organizations get deterministic generated orders from D−7 to D+30 (`density-orders.ts`, data in `data/<org>/density.ts`), seeded after the fixtures. No random numbers: a fixed spread per day offset decides how many blocks a day gets, which assets and which times, so every run of the same day gives the same orders. Each block is on its own asset, and an asset a fixture uses on a day (its lines, its predefined order's lines or its bundle's parts, `used-asset-days.ts`) is left alone that day, so no generated line can collide with another line.

| | Lindholmen (G1, G2, …) | Vingaleden (T1, T2, …) |
|---|---|---|
| Blocks per day | 2–5 rooms on weekdays (2–4 on Friday), 0–1 on Saturday, none on Sunday (closed) | 2–3 boat trips every day (10–12, 13–15:30, 17:30–20), each with a skipper line |
| Per order | up to 3 rooms (plenary and breakouts) | up to 2 trips |
| Customers and people | the seven customers in turn, Conference with a Purpose; Maria, Johan, Sara, Erik and Lena assigned in turn (Anna follows Maria's and Sara's) | Hisingen Energi (Charter), Familjen Rask (Round trip), Kvarnby Design (Charter); Per or Stina assigned |
| Up to D+14 (Vingaleden D+10) | Confirmed through an accepted Conference lunch quote, every fifth Quote sent | Confirmed and Weather OK, every fourth Weather hold |
| Further out | New, Site visit, Quote sent and Confirmed in turn | Request, Weather hold and Confirmed in turn |

About 40 Lindholmen orders with 90 room lines and about 57 Vingaleden orders with 190 boat and skipper lines; the exact numbers depend on the weekday of the run.

## Dashboard data (ADR 0079, 0080, 0086, `dashboard-checks.ts`)
`dashboard.summary` (the Workload tab) and `finance.overview` (the Financials tab) need closed orders, estimates on open ones and holds, all made through core operations as SYSTEM.

- **Won and lost.** `DemoOrder.won` makes the order's quote (`quote` item, `quote.send`) and accepts it, then moves the order to its `status` with `order.changeStatus` (Completed; for L13 "Final count locked", which needs an accepted quote; for VW3 Confirmed). Lindholmen (`data/lindholmen/closed-orders.ts`): W1, W2, W3 won (Conference lunch quote on a room line, past days D-40, D-75, D-110), X1 Lost ("Went to a competitor", estimate 72 000 then 64 000 kr) and X2 Cancelled (Budget, 28 000 kr) lost. Vingaleden (`data/vingaleden/closed-orders.ts`): VW1, VW2 and VW3 won (a Coffee on board line is quoted; Vingaleden has no quote event statuses, so the quote is the only fact that makes them won), VX1 Cancelled and VX2 "Called off – weather" lost. Lost orders have estimates. The existing L1, L2 and V1 (Completed without a quote) and L6 (Lost) also count as lost.
- **Open statuses.** Every open status has an order with an estimate or a priced line: Lindholmen L9, L11, L12 and L13 (Final count locked) got estimates beside L3, F2 and F3; Vingaleden V5 (Request), V6 (Confirmed), V3 and V4 got estimates.
- **Holds.** The busy calendar's blocks (hard and soft holds from D-7) give every bookable type utilisation above 0 in the range. Closed orders release their lines, so the closed orders add none. Expiring holds: Lindholmen's F2 and F3 (`holdsUntil` D+5) and Vingaleden's V5 (a soft hold on RIB Snabben on D+16, `holdsUntil` D+4).
- **Overdue.** Lindholmen's open invoices past due (L2, L23, L25) give the attention list its overdue row; Vingaleden's two provider invoices are paid (VW1) or not past due in the dashboard's finance block, which it lacks, so it has none.
- **Run sheets.** The seeded run sheets are unsent, so the unsent-run-sheets list has rows in both organizations.
- **Dates.** A past order (`day` on or before today) reaches its closing status at its own day through the context clock (`seed-clock.ts`, ADR 0064): `recordStatusChange` stamps `OrderStatusChange.changedAt` with `nowOf`, so closings spread over the last year, as the invoices do. Won also counts a sent invoice (L16–L28 and the other invoiced past events), so those are won; orders without a quote or invoice are lost.
- **Check.** `checkDemoDashboard` runs `dashboard.summary` from the first of this month to four weeks ahead in each organization and asserts: every open status card has orders, an estimated or agreed value and a trend against the month's start, at least one expiring hold, an overdue row where the organization has a finance block, orders scheduled, utilisation above 0 for at least one type and some value booked ahead. It then runs `finance.overview` for the last 182 days and asserts at least the data files' won orders, won orders in at least 2 months and lost orders in at least 2 months, and, with a finance block, an invoiced and a received trend above 0. The board check reads closed orders of the last year (`closedWithinDays: 365`).

## Scaled Lindholmen (accepted, not built yet)

Decided in the data-model interview of 2026-10-24 (#455). Lindholmen grows to 50 users, 2 venues and 100 generated orders that show on the calendar and on the boards. The generator is built in later orders; this section is what it must reach. Series, shifts, several boards, gates and a per-venue time zone depend on #441, #442 and #443 and are not in the code yet, so the checks below are written against what those orders add.

### Fixtures stay

- L1–L15 and F1–F6 above stay in the same organization as hand-checked fixtures. Their rows, statuses and checks 1–15 do not change.
- The generated users and orders are added after the fixtures and never edit or hold against them. Generated counts below are in addition to the fixtures, except the user count (50 in total, fixtures included).

### Generator rules

- **Deterministic.** One fixed RNG seed in the data files, never `Math.random`. All dates are relative to the run day `D`, so the spread keeps its shape on any day. The same run day gives the same rows.
- **Hard holds only in free slots.** The generator picks a room and period that is free at that moment (`item.freeUnits` and the room's existing holds, including setup and teardown buffers and the fixtures' holds) before a line becomes a hard hold. If none is free it moves the line to the next free slot. Soft holds may overlap, as F2 and F3 do.
- Every row is made through core operations as `SYSTEM` (the rule of this file), never by writing `Occupancy` or history directly.

### Users (50)

| Group | Count | Pattern | Roles |
|---|---|---|---|
| Floor staff (waiters, technicians, bartenders) | 25 | shifts | mostly `member`, a few `manager` as shift leads |
| Office staff (sales, billing, managers, admins) | 15 | weekly working-hours pattern (`workingHours.set`) | spread over `admin`, `manager` and `member` |
| Casual staff | 10 | ad hoc shifts | `member` |

- The 8 existing users count towards the groups (office staff). Across the 50, every role has at least 2 users and `member` is the largest group.
- The email rule above applies (`firstname.lastname@lindholmen-demo.bibi.test`), with unique names.

### Venues (2)

- The existing Lindholmspiren 1 venue and a second venue in another time zone than Europe/Stockholm. Each venue has its own rooms; the second venue needs only enough rooms to carry its orders.
- Times follow ADR 0064 (accepted, not built yet): every stored time is an instant and the zone is read through `effectiveTimeZone`. The fixtures keep Europe/Stockholm.

### Orders (100 generated)

| Kind | Count | Shape |
|---|---|---|
| Single-room bookings | 50 | one room line, optionally one meal line |
| Day packages | 30 | one bundle line expanded with `line.expandBundle` (Half-day conference, Full-day conference, Conference day) |
| Series | 20 | about 6 series, in both modes of the series model from #441–#443; every series has at least 2 orders |

Spread over time, from D−90 to D+180:

| Window | Status | Lines |
|---|---|---|
| D−90 to D−1 | Completed, closed and invoiced | Released |
| D to about D+30 | Confirmed (a few Final count locked) | hard holds, Booked by the grid |
| about D+30 to D+180 | New, Site visit or Quote sent | soft holds, `Prebooked` |

- Roughly 40 % of orders are past, 25 % near and 35 % far; each window holds all three kinds.
- Every order has a customer, a type, a headcount and an assignee drawn from the 50 users by access level.

### Boards (at least 2)

- At least two boards over the same orders, each with its own columns. At least one board has gates that refuse some moves, e.g. a move into a column that requires an assignee or an accepted quote.
- Every generated order is on exactly one card of each board it belongs to, in a known column.

### Checks that prove it

1. User count is 50 in `Member`, split 25 / 15 / 10 by group, with every role present.
2. Venue count is 2 and their time zones differ.
3. Order count is the fixtures plus 100, split 50 / 30 / 20, with the series count and both modes present.
4. The status and window distribution matches the tables above: past orders are in a closing invoiced status, near ones Confirmed, far ones before the quote.
5. Every generated order with a calendar period shows on the calendar, and every one is on a board card (extends `checkDemoBoard`).
6. At least one move per gated board is refused with `CONFLICT` and changes nothing.
7. No two hard holds overlap on the same room, buffers included; the `line-holds` reconciliation (check 9) passes.
8. Seeding twice on the same run day gives identical rows (names, periods, statuses).
9. Fixtures: checks 1–15 still pass unchanged.

---

# Vingaleden Archipelago Tours

Slug `vingaleden-demo`. Venue: Saltholmen, 426 76 Västra Frölunda. Opening hours: every day 08–20, 10–15 on New Year's Eve (2026-12-31). No food and no allergens. The same code, another world.

## Configuration

### Roles
Fixed roles (ADR 0034).

| User | Role |
|---|---|
| Per Vinga | admin |
| Stina Holm (tour desk) | manager |
| Kalle Ek (skipper) | member |
| Jonna Sand (skipper) | member |

### Responsibilities
| Responsibility | Covers (item types) | Default assignee | Default followers |
|---|---|---|---|
| Tour desk | Tour, Add-on | Stina Holm | – |
| Skipper | Boat, Skipper | Kalle Ek | Jonna Sand |

### Vocabularies
| Vocabulary | Values |
|---|---|
| Harbor | Saltholmen, Lilla Bommen, Styrsö Bratten, Vrångö |
| Accessibility | Wheelchair, Walker, Stroller |
| Life jacket | Child under 15 kg, Child 15–40 kg |
| Certification | Ship officer class VIII, Boat license |
| Languages | Imported template: Swedish, English, German, French, Spanish, Mandarin, Arabic |
| Age groups | Imported template: Child (under 7), Child (7-12), Youth (13-17), Adult, Senior (65+) |

### Layout setup minutes
Layouts belong to boats (see Catalog); setup minutes by layout name: Seated 10, Standing 5, Deck reception 20.

### Item types
| Type | Capabilities | Own fields |
|---|---|---|
| Boat | `BOOKABLE`, `SETUPS`, `PRICED` | Registration number (text), Toilet on board (yes/no), Max knots (number) |
| Skipper | `BOOKABLE` | Certification (choice: Certification) |
| Tour | `PRICED`, `BUNDLE`, `CUSTOMISATIONS` | Departure harbor (choice: Harbor), Distance nm (number) |
| Add-on | `PRICED` | – |

### Other types, statuses, item states and run sheets
- Customer: Company · Private (no fields). Company is a business type, Private a private type (`buyerKind`), and each customer takes its type's kind (ADR 0106). Companies carry their org no. in `organizationNumber`; Familjen Rask is private, with the Skatteverket test number 19121212-1212 as `personalIdentityNumber`.
- Contact: Contact person (no fields).
- Order: Charter · Round trip.
- Requirement: Requirement, no fields (one type for every list).
- Order statuses (no `event` flags: its orders move by `order.changeStatus`): Request (`entry`, `tasks`), Weather hold (`tasks`), Confirmed, Weather OK, Completed (`closes`, `invoiceable`), Called off – weather (`closes`, gates in: `REASON`), Cancelled (`closes`, gates in: `REASON`); Confirmed and Weather OK have gates in: `ASSIGNEE`.
- Item states: Boat and Skipper (`BOOKABLE`): Prebooked (`SOFT`), Booked (`HARD`), Released. Tour and Add-on: Planned, Confirmed, Released. The grid sets Prebooked and Planned in Request and Weather hold, Booked and Confirmed from Confirmed on, and Released in the closing statuses.
- Run sheets: **Pier order** to Skipper with the item types Boat, Skipper and Add-on and the requirements Accessibility and Life jacket.
- Order templates: **Lighthouse tour with blankets** (Round trip, starts in Request): the Lighthouse tour to Vinga for 90 minutes and Blankets and rain gear, both without a quantity, so they count the headcount (ADR 0052). No order is made from it; it shows a template in an organization without conference rooms. Line type: Line (base `LINE`).

## Catalog
Boats have layouts with a capacity each (`Seated 48`); a boat's people limit is its largest layout's capacity.

| Item | Type | Details | Price |
|---|---|---|---|
| M/S Kajan | Boat | Seated 48, Standing 80, Deck reception 60, toilet | SEK 3,200/h |
| M/S Tern | Boat | Seated 24, Standing 40, toilet | SEK 2,100/h |
| RIB Snabben | Boat | Seated 12, 40 knots | SEK 2,600/h |
| Kalle Ek | Skipper | Ship officer class VIII | – |
| Jonna Sand | Skipper | Boat license | – |
| Sunset tour | Tour | Saltholmen, 18 nm. **Boat, choose 1:** Kajan, Tern · **Skipper, choose 1** · 2.5 h | SEK 495/pp |
| Lighthouse tour to Vinga | Tour | Saltholmen, 14 nm. RIB Snabben + skipper Jonna · 1.5 h | SEK 650/pp |
| Blankets and rain gear | Add-on | – | SEK 40/pp |
| Coffee on board | Add-on | Shows that food can exist without allergen vocabularies | SEK 35/pp |

## Customers and orders
Customers: Hisingen Energi AB (Company, the same name as at Lindholmen but a completely separate row in another organization; contact Mats Olsson), Familjen Rask (Private; contact Johan Rask), Kvarnby Design AB (Company; contact Linnea Kvist).

Per Vinga is the main assignee of V1–V3 and Stina Holm follows them; V4 is assigned to Stina Holm.

| # | Customer · type | When | Count | Contents | Status | Shows |
|---|---|---|---|---|---|---|
| V1 | Hisingen Energi · Charter | D−7 | 40 | Sunset tour with Kajan, Standing | Completed | history |
| V2 | Kvarnby Design · Charter | D−2 | 20 | Sunset tour with Tern | Called off – weather | an organization-defined closing status |
| V3 | Familjen Rask · Round trip | D+2 | 9 | Lighthouse tour to Vinga + Blankets | Weather OK | **Requirements:** Wheelchair × 1, Life jacket child under 15 kg × 2 → Pier order |
| V4 | Hisingen Energi · Charter | D+10 | 60 | Sunset tour with Kajan, Deck reception + Coffee on board | Weather hold | an organization-defined status with soft holds on the boat |

---

## After the capability rename (ADR 0059, #390)

The migration `rename_capabilities_bundle_customisations` renames `behaviours` to `capabilities`, `COMPOSABLE` to `BUNDLE`, `CHOICES` to `CUSTOMISATIONS`, `ItemComponent` to `ItemPart` and `ItemChoiceGroup` to `ItemCustomisationGroup` in place. Dev and worktree databases need `pnpm db:migrate` and then `seed:demo` again (it resets the demo organizations), so the type named "Package" becomes "Bundle" and stored JSON (audit rows, embeddings, conversations) of the demo data no longer shows the old names.

# Screenshot organizations: Locaura Inc and Locaura AB

Two fictional venues in the spirit of "Acme Inc", made for product screenshots: the start page and the docs show **Locaura Inc** (`locaura-inc-demo`, all data in English) and **Locaura AB** (`locaura-ab-demo`, all data in Swedish). They read as obviously made up and a little quirky (a Flipchart with pens that work, a Suspiciously good brownie, a View list with "The car park" / "Komposten"); no real venue, company or person. Seeded after Vingaleden, before Kvarnby, by the same seed functions as Lindholmen: only the data differs (`data/locaura-inc/`, `data/locaura-ab/`). The mega admin is admin of both and the dev user switcher lists them.

**Purpose:** every main page has realistic content in one language: the board, orders across every status, the calendar, customers, the catalogue with food and option groups, a drawn room and a restaurant with table booking, run sheets, tasks, the inbox and Financials. They are leaner than Lindholmen (no busy calendar, pools, staff profiles or scenario fixtures), so `seed:demo` stays fast.

## Members

| Locaura Inc | Locaura AB | Role |
|---|---|---|
| Alex Morgan (`alex.morgan@locaura-inc-demo.bibi.test`) | Astrid Lund (`astrid.lund@locaura-ab-demo.bibi.test`) | admin |
| Jordan Blake (sales) | Oskar Berg (Försäljning) | manager |
| Priya Shah (coordinator) | Maja Ek (Koordinator) | manager |
| Sam Okafor (head chef) | Nils Holm (Kökschef) | manager |
| Casey Lin | Elsa Dahl | member |

## Configuration and catalog

The same shape in both languages (Locaura Inc / Locaura AB):

- **Lists:** Allergens (Locaura Inc imports the EU 14 template; Locaura AB has its own "Allergener" with the 14 in Swedish, since the import templates are English), Diet / Kost, Severity / Allvarlighetsgrad, Accessibility / Tillgänglighet, View / Utsikt, Dress code / Klädkod. Allergens are one example of a list.
- **Item types** in the groups Spaces, Food & drink, Extras / Lokaler, Mat och dryck, Tillval (`typeGroups`, `group` on a type): Room / Lokal, Dish / Rätt, Drink / Dryck, Meal / Måltid, Equipment / Utrustning, Activity / Aktivitet, Package / Paket. Dishes carry only the allergens they contain (no diet tags), so a counted diet never blocks the kitchen order.
- **Item states:** Locaura Inc uses the state templates; Locaura AB gives each type its own Swedish states (`states` as a list: Preliminär, Bokad, Släppt; Uppskattad, Beställd, Låst, Släppt; Planerad, Bekräftad, Släppt; Paket: Aktiv), same colours, holds and flags.
- **Statuses:** the Conference estate statuses (Locaura AB: Ny, Visning, Offert skickad, Bekräftad, Slutantal låst, Genomförd, Förlorad, Avbokad), with the same gates and "only Completed or Cancelled after Final count locked". The grid prebooks rooms and plans activities before the deal, books rooms and equipment and orders food at Confirmed, and **locks Dish, Drink and Meal at Final count locked**, so the kitchen order gets food rows. Locaura AB's default view is renamed "Bokningsflöde" (`boardName`).
- **Responsibilities and run sheets:** Sales, Coordinator and Head chef / Försäljning, Koordinator, Kökschef; a Kitchen order / Köksorder (food, counting allergens and diets) and a Setup order / Uppställningsorder (rooms and equipment, counting accessibility).
- **Catalog:** five meeting rooms and a restaurant room (The Big Idea, Eureka, Think Tank, Brainstorm, Lightbulb, The Canteen / Ladan, Höskullen, Vedboden, Mjölkrummet, Hönshuset, Stallet), 15 dishes, 4 drinks, 4 meals with option groups (a split main course on the Working lunch / Arbetslunch and the Three-course dinner / Trerättersmiddag), 4 pieces of equipment, 2 activities and 2 packages with a room choice.
- **Floor plans and table booking:** Eureka / Höskullen drawn with a U-shape and a banquet; the restaurant drawn with ten tables, a Lunch copy, one combination, lunch and dinner sittings, a published booking page and a week of reservations with every outcome. Locaura AB renames the starter furniture library into Swedish after the import (`furnitureNames`: Runt bord Ø180, Dörr, Fönster, …).
- **Customers:** six fictional ones each, a company with a key-account price list, a public body that needs a buyer reference and a club (Wobbly Widgets Ltd, Quantum Teapot Labs, Department of Unusual Measures, … / Påhittat Bygg AB, Kaffekoppen Konsult AB, Exempelkommunen, …).
- **Money:** Fortnox for invoices and Stripe for cards (Locaura AB also Swish), memory fakes as for Lindholmen.

## Orders, tasks and the published run sheet

18 orders each (refs A… / F…, W…, X…): two Completed and invoiced (one paid, one overdue), three won and two lost or cancelled in the past months, and open ones across the pipeline: two leads with a soft-held room, one at the site visit, two quotes out, five Confirmed (two from the predefined orders Small meeting / Litet möte and Afternoon break / Eftermiddagsfika) with a deposit, a card or Swish payment and an equipment line.

**A13 / F13** (Wobbly Widgets workshop day / Påhittat Bygg workshopdag, D+7, 16 guests) is won and its final count is locked. Its kitchen order holds the morning and afternoon snacks and the split lunch (10 cod and 6 chickpea curry) and counts Vegetarian 4, Vegan 2 and Peanuts 1 (anaphylaxis), which no dish contains. The seed publishes it to the head chef (`publishedRunSheets`, `seed-published-run-sheets.ts`, `runSheet.publish`) and then raises Vegetarian to 5 (`requirement.update`), so the run sheet shows two versions and a ★ change.

Four tasks each: a site visit on the board, a done site visit linked to A3 / F3, a final headcount due for A13 / F13 and a to-do. The seeded comments and inbox mails are the organization's own (`texts`), in its language.

## Checks

Both have `checkScope: "showcase"`: instead of the scenario checks written for Lindholmen's names they run the member and role check, the row counts (`checkDemoConfig`, Allergens / Allergener 14), floor plans, table booking, time zones, brand, opening hours, the pipeline counts, orders per status, the board, invoices and revenue accounts, generated run sheets, **the published run sheet** (published unblocked with item rows and counts, then a newer current version measured against it with a change, `showcase-org-checks.ts`), every reconciliation, and check 7.

## Structure in the code

- `packages/core/src/seed/demo/data/` has one folder per organization (`lindholmen/`, `vingaleden/`, `locaura-inc/`, `locaura-ab/`, `kvarnby/`). The files are pure data, split so that no file goes over 150 lines, e.g. `lindholmen.ts` (roles and users), `config.ts`, `types.ts`, `rooms.ts`, `dishes.ts`, `drinks.ts`, `meals.ts`, `activities.ts` (guides, tours, equipment), `bundles.ts`, `customers.ts` and `orders.ts`; Vingaleden's skippers, trips and add-ons are in `tours.ts`. `pipeline.ts` holds the statuses and the status grid.
- `seed-demo.ts` runs the parts in order via `execute` with core operations: `seed-roles.ts`, `seed-config.ts`, `seed-responsibilities.ts`, `seed-items.ts`, `seed-customers.ts`, `seed-pipeline.ts` (statuses, then the grid in `seed-grid.ts`) and `seed-orders.ts` (lines and their overrides in `seed-lines.ts`). Items with `parts` or `customisations` come after the items they contain (`seed-item-input.ts` resolves them); a customisation group's options become parts too. Contact persons, the price list and customer-specific packages are created right after their customer.
  - The data refers to rows by name: vocabulary, layout, type, field and value, e.g. `View: "River"`. A `LINK` field names its target type (`linkType`) and its values name a record of that type (`Host: "Eva Sund"`, resolved by `resolveLinks` in `seed-fields.ts`).
  - The names are resolved to ids and field keys at run time (`demo-refs.ts`).
- `seed-templates.ts` creates the predefined orders from `data/<org>/templates.ts` through `orderTemplate.create` (items, layouts by name, order type and start status by name), after the pipeline and before the orders. An order with `template` in `orders.ts` is created through `order.createFromTemplate` (`seed-order-from-template.ts`) and is not moved afterwards.
- `reconcile.ts` (the harness) and `reconcile-checks.ts` (the registered projection checks, with `record-reconciliation.ts` and `history-reconcile.ts`) run from `checks.ts`.
- Every record is created through core operations, which write its `Record` row first (`createRecord`, ADR 0056); `reset.ts` deletes the status and line-state history (ADR 0054) before the lines and orders, and the `RecordLink` rows first and the `Record` rows after the eight tables that extend them (tasks go before the orders and items they point at).
- `checks.ts`, `template-checks.ts`, `config-checks.ts`, `order-checks.ts`, `assignment-checks.ts`, `hold-checks.ts`, `pipeline-checks.ts`, `board-checks.ts`, `fact-guard-checks.ts` and `grid-checks.ts` contain the checks above.
- The seed is extended at the same pace as the parts in ADR 0025. A part that lacks operations is skipped with a clear log, so the demo can always be run.
