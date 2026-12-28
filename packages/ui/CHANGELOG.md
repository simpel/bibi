# Changelog

## [4.0.3](https://github.com/simpel/bibi/compare/@bibi/ui-v4.0.2...@bibi/ui-v4.0.3) (2026-12-28)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.6.1

## [4.0.2](https://github.com/simpel/bibi/compare/@bibi/ui-v4.0.1...@bibi/ui-v4.0.2) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.6.0

## [4.0.1](https://github.com/simpel/bibi/compare/@bibi/ui-v4.0.0...@bibi/ui-v4.0.1) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.5.0

## [4.0.0](https://github.com/simpel/bibi/compare/@bibi/ui-v3.3.2...@bibi/ui-v4.0.0) (2026-12-20)


### ⚠ BREAKING CHANGES

* InboundChannel no longer has WEB_FORM or SMS, and ReservationState no longer has PENDING_PAYMENT (GraphQL, REST, MCP enums).

### Features

* architecture docs, run-sheet export, ledger-only money, shared approval tokens ([#552](https://github.com/simpel/bibi/issues/552)) ([e137747](https://github.com/simpel/bibi/commit/e137747349d3f8ea0c8370ccaaab90dd5592b2a2))

## [3.3.2](https://github.com/simpel/bibi/compare/@bibi/ui-v3.3.1...@bibi/ui-v3.3.2) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.4.0

## [3.3.1](https://github.com/simpel/bibi/compare/@bibi/ui-v3.3.0...@bibi/ui-v3.3.1) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.3.0

## [3.3.0](https://github.com/simpel/bibi/compare/@bibi/ui-v3.2.0...@bibi/ui-v3.3.0) (2026-11-30)


### Features

* footer settings and legal pages, filler and wording pass on all copy, Spiris naming, skip link and localized close label ([4856dc2](https://github.com/simpel/bibi/commit/4856dc2246566b3c629dadc97572c6f64db0c456))

## [3.2.0](https://github.com/simpel/bibi/compare/@bibi/ui-v3.1.1...@bibi/ui-v3.2.0) (2026-11-29)


### Features

* a setup checklist behind a progress ring in the top bar ([8cd4a97](https://github.com/simpel/bibi/commit/8cd4a971db6742745bd8e6b2982cfa5211bc4681))
* the brand's accent colour is a real colour picker, and its contact phone and email use the onboarding fields ([a9731f0](https://github.com/simpel/bibi/commit/a9731f0817cbd79ff281fa4805a77375252ad9c0))
* the setup checklist is a card at the bottom right showing the next step, expanding to all ([e1c24c3](https://github.com/simpel/bibi/commit/e1c24c3e6ccd88bc7e17df3f144988a76a2bcce4))
* the Stripe page is finance only, with paid subscriptions, extra seats and a monthly chart ([1214660](https://github.com/simpel/bibi/commit/12146605647d367858e0cb38e8e72b0d02e7e7f2))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.2.0

## [3.1.1](https://github.com/simpel/bibi/compare/@bibi/ui-v3.1.0...@bibi/ui-v3.1.1) (2026-11-29)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.1.2

## [3.1.0](https://github.com/simpel/bibi/compare/@bibi/ui-v3.0.0...@bibi/ui-v3.1.0) (2026-11-28)


### Features

* tasks sit on the pipeline board and move between statuses ([061014d](https://github.com/simpel/bibi/commit/061014dffb0a3393fd3c313b1e6e4eed6ff5d803))
* texts, docs and exports for tasks on the pipeline and table booking ([361382c](https://github.com/simpel/bibi/commit/361382cfb2f7b18138e856f8b14ecf7c36b39d78))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.1.1

## [3.0.0](https://github.com/simpel/bibi/compare/@bibi/ui-v2.1.1...@bibi/ui-v3.0.0) (2026-11-27)


### ⚠ BREAKING CHANGES

* an order's customer is fixed at creation, and the order page is regrouped

### Features

* a choice field from a list offers Create value, which adds it to the list and selects it ([0792faa](https://github.com/simpel/bibi/commit/0792faad0244e2d51bb5461985b6a8a13b77c3d5))
* a danger area at the bottom of the task page is the only place to archive it, and the note leads the page ([48ce7da](https://github.com/simpel/bibi/commit/48ce7da15d97939685904edda9fc1a0b79f96883))
* a line's missing time and open choice show in amber stripes and are filled in Edit line ([3b3b94c](https://github.com/simpel/bibi/commit/3b3b94c10efb00ec647b43020fd37215d1a59f59))
* a mapping canvas draws a line from each purpose to an account ([88295e7](https://github.com/simpel/bibi/commit/88295e7c39dc181bf376f42d33d49c94e89b5858))
* a pending button shows a spinner in place of its icon ([3029fbe](https://github.com/simpel/bibi/commit/3029fbe70648f8a0d1948cb1f6e51993d3a6b148))
* a task needs only its type, has one due time and can prebook or book rooms ([c2e99cf](https://github.com/simpel/bibi/commit/c2e99cf8e49b8e56d093a0d3ddc36be10e69dc22))
* an order's customer is fixed at creation, and the order page is regrouped ([ccb1583](https://github.com/simpel/bibi/commit/ccb1583991892dc81cec61139a5a494ff81d60b8))
* board cues, hours check, help hints and follow controls ([dec5f73](https://github.com/simpel/bibi/commit/dec5f733332cdff5918d02193312a3dd20440065))
* calendar cards turn red when a hard hold blocks them, and hover cards fit the screen ([8b54d09](https://github.com/simpel/bibi/commit/8b54d0989475c2136cbe057f39e6a37ce2d2325e))
* card issues are error and warning badges in words, state is the first stat ([1540c50](https://github.com/simpel/bibi/commit/1540c50bfae425bd022d7feff4eabce2ad7ea45f))
* cards show issues as an error icon or a warning triangle, not a striped outline ([3ec59a9](https://github.com/simpel/bibi/commit/3ec59a980801c0b7df237ba40ec39b87254b5650))
* cards wash their header in the status colour, show the order number as a stat and stripe the outline when there is an issue ([9bb8080](https://github.com/simpel/bibi/commit/9bb80808915a990944c3f13d0b01612badb20d57))
* comment icons, unread dots, replies and mentions ([816137d](https://github.com/simpel/bibi/commit/816137db95fd648425dad04e46d5b466a745f89f))
* every icon button has a tooltip saying what a click does ([7852d2b](https://github.com/simpel/bibi/commit/7852d2bd787292240183201526b9a51ccf59aea5))
* items get a Lucide icon or an image, and the package step compares each package with the request ([9b86f64](https://github.com/simpel/bibi/commit/9b86f643a9485528f910815951b2f30fcc215c4c))
* My work has a search box, and card headers edge in their status colour ([0019ce4](https://github.com/simpel/bibi/commit/0019ce41c39d2face9332f44a15cbc5f359080d3))
* My work in Today, This week, Next week and Later, reading on as you scroll ([25c8641](https://github.com/simpel/bibi/commit/25c86415a0eb1fe6dedf127ebb8930619dc200e4))
* My work is a timeline of order cards with a shared card tone ([d21c3e6](https://github.com/simpel/bibi/commit/d21c3e646d27b1c5b01f25088b2b46b6d304a7c0))
* My work is a timeline of order cards with a shared card tone ([1a8dcaa](https://github.com/simpel/bibi/commit/1a8dcaa62758b0fb411a8a6eb87b5d1872b50d5d))
* My work, pinned and hover cards are one card with a tinted header, pin and expand ([9032c08](https://github.com/simpel/bibi/commit/9032c08af6b6056f069f9229379a20823ae6a328))
* notifications open in a panel on the right, with Needs you on top and dismissable ([597ea74](https://github.com/simpel/bibi/commit/597ea740e59b98200ff8e7471c164a9ed08a2236))
* restaurants take table reservations from staff, the assistant and guests, and the start page tells that story ([4314d17](https://github.com/simpel/bibi/commit/4314d175751b1fd30d2492ca73c609aaeeda9a84))
* tasks around a customer, before or beside an order (ADR 0117) ([0ebbfdc](https://github.com/simpel/bibi/commit/0ebbfdc0ab36b63d5817e0de780bf50f7d45dda3))
* the item page leads with editable stat cards and Create order, and edits one setting at a time ([87e220a](https://github.com/simpel/bibi/commit/87e220a5f32147d83fda525c9e82ecd45375f3db))
* the sidebar collapses to icons with tooltips and a red dot on Inbox ([4df3a79](https://github.com/simpel/bibi/commit/4df3a7911287f1d0148706f67ec6a9ac53d03580))


### Bug Fixes

* a narrow header folds its actions into the menu first, so the title keeps its row ([045567e](https://github.com/simpel/bibi/commit/045567e387a2bb54d38f43ee8bc5dcd4aa770196))
* card headers are a solid wash, so no edge shows through around them ([8d863ef](https://github.com/simpel/bibi/commit/8d863ef8c5945fd55db234aa122db51b3ce5af27))
* card headers end at the card's edge in their own wash, with no stronger edge ([33a1f4e](https://github.com/simpel/bibi/commit/33a1f4e82c6fbc37e8b5f148ff9e176ec8822903))
* on a narrow page or card the actions sit on their own row above the title, everywhere ([36d826f](https://github.com/simpel/bibi/commit/36d826fb98baa878c6b85c1be8e28c03eddeece3))
* search inputs' clear button is a muted cross from the theme, not Chrome's blue ([eb7c45b](https://github.com/simpel/bibi/commit/eb7c45bdee7a2ac9af0ef51fc8d440404d8d0bc4))
* sort the @bibi/ui exports ([2defbf8](https://github.com/simpel/bibi/commit/2defbf8fe6a8b47c6057fb0a6b744cb46a133365))
* the order header's comment button is an icon button with a red dot ([34a5782](https://github.com/simpel/bibi/commit/34a5782bd4acada677063e9a92dfa63c3db22441))
* the select matches shadcn's, so icons in its items and trigger are sized and muted ([0da7c10](https://github.com/simpel/bibi/commit/0da7c102b23077d4abc9c5b8c581a0e38d1abe83))
* the task done toggle is a check button, like the Needs you checkmark ([49c75c7](https://github.com/simpel/bibi/commit/49c75c7ab2192f9261adfec7d66d3ab5d4977c50))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.1.0

## [2.1.1](https://github.com/simpel/bibi/compare/@bibi/ui-v2.1.0...@bibi/ui-v2.1.1) (2026-11-15)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 1.0.0

## [2.1.0](https://github.com/simpel/bibi/compare/@bibi/ui-v2.0.0...@bibi/ui-v2.1.0) (2026-11-12)


### Features

* customers list shows each customer's billed value ([4668f16](https://github.com/simpel/bibi/commit/4668f1690ca79fb9460d8402b28edc633387b073))
* venue items summary with per-type subpages and plural type names ([a1384fc](https://github.com/simpel/bibi/commit/a1384fc1ef3f7056ce8907e0768114faa3ce0fe5))

## [2.0.0](https://github.com/simpel/bibi/compare/@bibi/ui-v1.2.0...@bibi/ui-v2.0.0) (2026-11-11)


### ⚠ BREAKING CHANGES

* setup.* and setupLayout.* are replaced by layout.* on GraphQL, REST and MCP; lines, previews and templates take layoutId instead of setupId; items take maxPeople instead of setups.

### Features

* rooms have layouts instead of shared setups, with a people limit and emergency exits ([cb33bdf](https://github.com/simpel/bibi/commit/cb33bdf6dbad9ecd6c602781e7dc5b5bde4232b2))
* several layouts per setup, doors and windows on walls, floor plan split from layouts ([1712a9d](https://github.com/simpel/bibi/commit/1712a9d04b2bd12d51b198af3d503007705104db))
* several layouts per setup, doors and windows on walls, floor plan split from layouts ([1273331](https://github.com/simpel/bibi/commit/127333165e43e9e9fb0ef1fbe8722a3255bf0ab7))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 0.4.0

## [1.2.0](https://github.com/simpel/bibi/compare/@bibi/ui-v1.1.0...@bibi/ui-v1.2.0) (2026-11-09)


### Features

* draw floor plans and setup layouts with table sizes and chairs per side ([#509](https://github.com/simpel/bibi/issues/509)) ([51ddd0c](https://github.com/simpel/bibi/commit/51ddd0c1d772701ff06b4d66e2aecdcbd1bc18fa))

## [1.1.0](https://github.com/simpel/bibi/compare/@bibi/ui-v1.0.1...@bibi/ui-v1.1.0) (2026-11-06)


### Features

* create an order from the pipeline board's entry column ([b2bb99d](https://github.com/simpel/bibi/commit/b2bb99d524887bddd2db053e59d5e734cebc09ce))

## [1.0.1](https://github.com/simpel/bibi/compare/@bibi/ui-v1.0.0...@bibi/ui-v1.0.1) (2026-11-06)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 0.3.0

## [1.0.0](https://github.com/simpel/bibi/compare/@bibi/ui-v0.1.0...@bibi/ui-v1.0.0) (2026-11-05)


### ⚠ BREAKING CHANGES

* DataTableRowActions is the only row actions component
* customisationGroups no longer carry allowExtras on GraphQL, REST and MCP.
* One-page ticket intake with review, line dialog and Create
* dashboard.summary takes { from, to } again, its comingUp is now scheduled and status tiles carry a trend; finance.overview gains trends.
* ticketStatus.create no longer accepts flags or an event, and board phases have no color in input or output.
* ticketStatus.create without phaseId leaves the status on no board.
* Add boards with phases and a customize mode on the pipeline

### Features

* A customisation group never takes more picks than its max ([7abd9bf](https://github.com/simpel/bibi/commit/7abd9bff5b3374ab401ba5795e7ea0135ae75f65))
* Add boards with phases and a customize mode on the pipeline ([4730341](https://github.com/simpel/bibi/commit/47303414497cf9c377dd34ae5b820ec873890e36)), closes [#446](https://github.com/simpel/bibi/issues/446)
* Assignee column on tickets, search on a picked filter value, joined search field ([8b0115c](https://github.com/simpel/bibi/commit/8b0115c22a7a42c6a24a0282e7dee881d484d5ba))
* Availability calendar page on real data, with calendar.range as a view read model ([e57b967](https://github.com/simpel/bibi/commit/e57b967d3af299dff939fc8a80c45a04611b08df)), closes [#484](https://github.com/simpel/bibi/issues/484)
* Availability calendar with day, week, month and custom ranges on an endless timeline ([856d337](https://github.com/simpel/bibi/commit/856d337419d82269c06228c36a09d7db75b9988a)), closes [#483](https://github.com/simpel/bibi/issues/483)
* Backspace removes a whole highlighted filter value in the tickets search ([0a03eeb](https://github.com/simpel/bibi/commit/0a03eebc8ab7715ac3f356c3332184753975d8e4))
* Calendar asset names link to their page, through an app link that @bibi/ui components can use ([3edf45c](https://github.com/simpel/bibi/commit/3edf45cbc5a5b3349bffaa6da7968020349c7d30))
* Calendar day values: booked, prebooked and still open per day ([a0886d8](https://github.com/simpel/bibi/commit/a0886d83f72668169bbf9efea6b7cdc0b0f11648)), closes [#485](https://github.com/simpel/bibi/issues/485)
* Calendar range picker for the dashboard and Financials period ([f46e3f6](https://github.com/simpel/bibi/commit/f46e3f6dafa975af4373505160c4bfd9defc1f7f))
* Calendar times in the user's clock format ([7635c08](https://github.com/simpel/bibi/commit/7635c083cce9c37a1f4d082082e38d8c689f2fb2)), closes [#487](https://github.com/simpel/bibi/issues/487)
* Calendar toolbar with date and asset blocks, multiselect groups and compact layouts ([4990e16](https://github.com/simpel/bibi/commit/4990e16f8da243c91f9aed13eed6adffc116a96d))
* Click to book in the calendar's week view ([6779793](https://github.com/simpel/bibi/commit/677979314a5338f2cc3b89c75477665121f12d49))
* Color-coded type badges in the line dialog's item search ([eb118f5](https://github.com/simpel/bibi/commit/eb118f5b203bc31da25c7c7d6b9f7c9d9e9f8fb1))
* Colour-coded money totals, labelled estimates instead of ≈ ([0b7433e](https://github.com/simpel/bibi/commit/0b7433e71dd3bcda293f22a84852f3fac6cc5db1))
* Contact per organization, opening hours and a booking sheet on the calendar ([5d7a7a6](https://github.com/simpel/bibi/commit/5d7a7a60e9b1c69fc2018abb3830e42c5e9abed9)), closes [#486](https://github.com/simpel/bibi/issues/486)
* Create a status with a name and colour only, and drop the column colour ([a2f7360](https://github.com/simpel/bibi/commit/a2f73605d43602b9bd10507fd12232a40bca0b9c)), closes [#492](https://github.com/simpel/bibi/issues/492)
* Dashboard with pipeline value, won/lost history, money and utilisation ([3af6b9b](https://github.com/simpel/bibi/commit/3af6b9b7449620574d6221e17dd9b9f64e8ebb97))
* Data dashboards with a kept header, a view switcher and pending states ([b42ac55](https://github.com/simpel/bibi/commit/b42ac551a2e3ac02cad0d5310ae7ba8a9a90ae87))
* DataTableRowActions is the only row actions component ([e3ac6e1](https://github.com/simpel/bibi/commit/e3ac6e1000d19f8c820f30a93d7913fb8a70a4b7))
* Day snapshot sits on a white card wherever it is shown ([8fd5f36](https://github.com/simpel/bibi/commit/8fd5f3696a4196d7bdbf2c639da2b4857974bb50))
* Day value as a bar under the date in every calendar zoom ([86b64f2](https://github.com/simpel/bibi/commit/86b64f2113d190ff1181584faacd59722a62c1cd))
* Exact pipeline totals in a shared MoneyTotals component ([2449a5f](https://github.com/simpel/bibi/commit/2449a5ff9f19032035c19d1a5d40c63cc1b8cc07))
* Financials accounts table and page layout ([ebe18a6](https://github.com/simpel/bibi/commit/ebe18a64cf0db8e5e1ee2fbbcc7ffdd30c2bf6c3))
* Financials KPIs on MoneyTotals, replacing StatTile ([d576902](https://github.com/simpel/bibi/commit/d5769026e134b76a475662e030250af049ab7b4b))
* Financials page, accounting settings and incremental SIE 4I export ([a373297](https://github.com/simpel/bibi/commit/a373297a245e5448a57943e8ac20b1f49eda32be))
* Fold calendar asset groups open and closed ([0bd8c1f](https://github.com/simpel/bibi/commit/0bd8c1f162e0267c76557f9a657a04e1623b318c))
* Gray day bookings per item, unit price and Remove in the intake review ([c3e4a4b](https://github.com/simpel/bibi/commit/c3e4a4bbb8493639a22f4beab162942fdac592fa))
* Intake step actions, a paste dialog, Back and Next, and a calendar dialog ([1207247](https://github.com/simpel/bibi/commit/12072475281ff6ab38c3a306f6b1cb8f63cb7975))
* KeyFacts labels sit under the values and the pinned card's values open the order ([56039f5](https://github.com/simpel/bibi/commit/56039f57a75d344f05411c07c7b98a0ddc0fd9cc))
* large KeyFacts keeps its light value and a clearer preheader ([53aea1a](https://github.com/simpel/bibi/commit/53aea1a783f5f197a992701b70792eae2a532195))
* large KeyFacts values use a regular weight ([334d831](https://github.com/simpel/bibi/commit/334d8313e4208a5e7d0beed8c667370336432df1))
* Leave a new status off the board until staff drag it onto a column ([871a2ea](https://github.com/simpel/bibi/commit/871a2ea8e6bcee30928cb7d186f03121fc3be127)), closes [#446](https://github.com/simpel/bibi/issues/446)
* Line costs and a total in the intake review ([2d622f2](https://github.com/simpel/bibi/commit/2d622f20022171084e1e7bff573cac78793a9a9e))
* missing-time stripes use the warning color ([366dfa3](https://github.com/simpel/bibi/commit/366dfa3f78a7180863a00068ffeba2a3aa696160))
* move platform admin to /mothership and add an /admin hub ([ad27763](https://github.com/simpel/bibi/commit/ad27763d939fefd9400f763776a12feddefb734b))
* Never bold headings and enlarge the H1 ([86f5670](https://github.com/simpel/bibi/commit/86f5670e983144ecda4327535e7ef37418aa4103))
* New ticket intake page with who, when and package steps ([130a1ac](https://github.com/simpel/bibi/commit/130a1acbcae80af8748cb97ba53d71393153dcac))
* Nordic Manor design tokens and a rename-app codemod ([#415](https://github.com/simpel/bibi/issues/415)) ([eed4708](https://github.com/simpel/bibi/commit/eed47083e9355714c7ef4d605a27eb7c35eb7e51))
* Notifications and the inbox are one inbox-style table, and opening a row shimmers while it is marked read ([ef83b41](https://github.com/simpel/bibi/commit/ef83b419ff894038f78d96390a3595ef8f0ec5ad))
* One dashboard with Financials and Workload tabs and trend stat cards ([7a47acb](https://github.com/simpel/bibi/commit/7a47acb477a5c5c498df1e0bf79313b44b09d41a))
* One date and date-range picker across the app ([25ad284](https://github.com/simpel/bibi/commit/25ad284ec009803a478ba50694a4ee6aeb8e5d8c))
* One-page ticket intake with review, line dialog and Create ([eaeca9a](https://github.com/simpel/bibi/commit/eaeca9a381261dec8bcfff493f2bb209af638e52))
* order calendar joins the program table and stripes lines missing a time ([3c182bd](https://github.com/simpel/bibi/commit/3c182bdbd23a08b865e404d5165e03c1e2f8a438))
* People's names open their contact card everywhere, and the customer links to its page ([b9741be](https://github.com/simpel/bibi/commit/b9741bee2e0d8d361118fe5c31a1925497a83e35))
* pinned booking cards show booking and order details with a clearer value ([ad69587](https://github.com/simpel/bibi/commit/ad69587d481fae0c75cf5a47728955c80089eb96))
* pinned card shows guests once and the day above the time ([c682cb8](https://github.com/simpel/bibi/commit/c682cb8a19937a1b92fcc5cc2e225ca3b1c91c8b))
* pinned cards use mini stats and linked names ([2792804](https://github.com/simpel/bibi/commit/2792804c0abb10f493e4619f599dab7422178b89))
* Put statuses without a column in a far-left column and turn the columns with GSAP ([2974a37](https://github.com/simpel/bibi/commit/2974a376d8da3bbe8606e5377f8a6ce010b096de)), closes [#446](https://github.com/simpel/bibi/issues/446)
* RelativeTime component with an exact-time tooltip ([#471](https://github.com/simpel/bibi/issues/471)) ([6b4bed6](https://github.com/simpel/bibi/commit/6b4bed6e8ec1a6f94e71acc8aa5239a0bd4b694c)), closes [#426](https://github.com/simpel/bibi/issues/426)
* Right-click menus on notification and inbox rows ([11bdd81](https://github.com/simpel/bibi/commit/11bdd815bd94dbc5bfd974ee0f9ff1efada8b531))
* Row action menus are dots only and primary actions are buttons beside them ([f54c9be](https://github.com/simpel/bibi/commit/f54c9be1fffce4cd2f354f75dcb3b691d071e7b4))
* Row actions stick to the table's right edge and show icons only on narrow tables ([3fe3603](https://github.com/simpel/bibi/commit/3fe36033662a8182c8a436fba62be30aaa268506))
* Search button shows a spinner and is disabled while a search runs ([89ae0ef](https://github.com/simpel/bibi/commit/89ae0efbe63b1ba319099897a9660123d64e91c2))
* show wordmark on auth pages and dev switcher on empty database ([#421](https://github.com/simpel/bibi/issues/421)) ([93a29ca](https://github.com/simpel/bibi/commit/93a29ca51e5798b6ae7cb9e088382153c4db7c83))
* small KeyFacts puts labels under the values ([aeabd14](https://github.com/simpel/bibi/commit/aeabd14aa8cdf55a30f777256767cbd0ba8bcb8e))
* Stripe connects on Settings → Integrations, with Stripe and Fortnox branding ([506f4f4](https://github.com/simpel/bibi/commit/506f4f4511ce86685278033834055d6a11a318a1))
* Table row actions are a labelled button, bare dots only on the board ([c7639e9](https://github.com/simpel/bibi/commit/c7639e99dc36848dcfb2c27b914fa1426e9f09c8))
* The bell wiggles when a new notification comes in ([03f4a30](https://github.com/simpel/bibi/commit/03f4a308d300d0ff0c9c10a1ca13edd90cbe5b76))
* The line dialog searches bookable items full width, and both item pickers show the list price ([2815f9d](https://github.com/simpel/bibi/commit/2815f9db6020bb012470a6a5ddd964be5ee3e103))
* Ticket page with issue alerts, line amounts and the day in the calendar ([a67d28a](https://github.com/simpel/bibi/commit/a67d28a90b2e0cc7ae769dc87d2c65661c577882))
* Ticket value estimates, money display format and profile and consent rework ([1dc0b7b](https://github.com/simpel/bibi/commit/1dc0b7bf41203a24c33d286a6c61f5f4b7666c2f))
* Working hours per organization, people as calendar rows and the whole ticket in the booking sheet ([14e89a8](https://github.com/simpel/bibi/commit/14e89a8ca201df4316987f118adb5cac9fce8115)), closes [#449](https://github.com/simpel/bibi/issues/449)


### Bug Fixes

* Badge follows shadcn's base, so icons are small ([ab3f9e5](https://github.com/simpel/bibi/commit/ab3f9e5806401d54705c786a0dc752e7c5f10f9d))
* Green CI: no barrel re-exports, fixtures keep their references ([c27c0bf](https://github.com/simpel/bibi/commit/c27c0bf93040f152c4838b0f1809af5a679b1358))
* lint and structure checks pass after the rename ([9c0c465](https://github.com/simpel/bibi/commit/9c0c46566b7e37c8db49c7df08e478e87dc7bdb3))
* Mark the Calendar as a client component ([227a371](https://github.com/simpel/bibi/commit/227a3716957e2844d5354b91c04b5e833b40ce90))
* missing-time label centered on a solid chip ([f43b9a1](https://github.com/simpel/bibi/commit/f43b9a139c676d117cbd4c68119b9907b5defb69))
* Stat card tooltip above the card's text ([362d46b](https://github.com/simpel/bibi/commit/362d46bc2168f8d67f8a3ff9fc494371fb391a99))


### Performance Improvements

* fast page loads (ADR 0097) ([291d945](https://github.com/simpel/bibi/commit/291d9459c9fb798e2eea115802c6b86f125020a8))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @bibi/config bumped to 0.2.0

## Changelog

Generated by release-please from Conventional Commits (ADR 0060). Do not edit by hand.
