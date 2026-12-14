Bibi is a booking system for venues without a hotel system: staff create an order with its rooms, food and activities in one step, take payment by Swish, card or invoice, and send versioned run sheets to the kitchen. This design system covers the public site, the staff app and the public pages (payment, quote, restaurant booking and its manage link). Read the Principles section before designing anything; build only from the tokens and components here.

## Content fundamentals

- Write in plain, friendly Swedish and English; every UI string exists in both (`packages/i18n/messages/{sv,en}`).
- Use the action verbs: **Create** (never New or Make), **Add** (attach to a list), **Edit**, **Delete** (destroy), **Remove** (detach), **Save** (never Submit or Done). Buttons read `[Verb] [noun]`: "Create order", "Add line".
- Headlines say what the product does: "Book rooms, food and staff for a meeting in one order". No slogans, no filler verbs (empower, unlock, seamless), no emoji.
- Sentence case everywhere, except `label` text, which is uppercase by style.
- Numbers are exact and tabular: "14 guests", "08:30–16:00", "4 060 kr". Never round-number marketing stats.
- Status always has a word, never colour alone: "Soft hold · until 8 Jan", "Paid", "Overdue 12 days".
- Sample content uses neutral invented names (Ekeby Manor, Lindqvist & Co) and is marked as sample once.

## Colour

- Build from **roles**, never from scale steps: components read `bg`, `fg`, `border`, `accent` and the status roles. The five scales (`gray`, `blue`, `green`, `amber`, `red`, 12 steps each) exist so roles can point at them; steps do the same job in every hue: 1–2 backgrounds, 3–5 tinted fills, 6–8 borders, 9–10 solid fills, 11–12 text.
- Page and table background is `bg`. Never tint behind a table. `bg-subtle` is for the sidebar and a hovered row only.
- `accent` (blue) means "you can act": the one primary button per view, the focus ring (`focus`), the current-link underline, checked checkboxes and switches. Links are `accent-fg`. A selected row or menu item is `accent-subtle`. Nothing that is not an action is blue.
- Status is a pale pill: `success-subtle` + `success-fg` (paid, done), `attention-subtle` + `attention-fg` (soft hold, needs action; a soft hold also gets a dashed `attention-edge`), `danger-subtle` + `danger-fg` (overdue, failed, blocked), `bg-emphasis` + `fg` (hard hold, neutral). Solid `success`, `attention` and `danger` are rare; pair them with `on-success`, `on-attention`, `on-danger`. Never use `attention` as text: use `attention-fg`.
- The organization's own status and state colours are data, not tokens: show them as an 8px dot inside an outline badge (`border`), so any colour a venue picks stays readable and never looks like an action. Text on a fill of their colour uses `ink-on-light` or `ink-on-dark` by the fill's brightness.
- `chart-1` … `chart-5` are for categorical chart series only; never a status. Label every series in text.
- `brand-stripe` and `brand-fortnox` appear only on those providers' own marks and connect buttons.
- On the public booking page the venue's colour replaces `accent` for its primary button and selected slot; Bibi shows only "Bookings by Bibi" in the footer.
- Contrast holds in both themes: `fg` 14.8:1 (dark 16.7), `fg-muted` 7.1:1 (10.3), `accent-fg` 7.2:1 (10.3), every status `-fg` on its `-subtle` 6.2:1 or more, white on `accent` 5.4:1 (4.9), `focus` and `border-control` 3:1 or more. `fg-subtle` is below 4.5:1: placeholders and disabled text only.

## Themes

- Two equal themes, `light` (the default) and `dark` (chosen by the person, remembered per device). Both are designed, not inverted: every scale has its own twelve steps per theme, and every role is the same name in both.
- Build with roles only (`bg`, `fg`, `border-subtle`, `accent`, `danger-fg`…). A component that uses only roles is right in both themes with no theme code; a scale step or a raw value is not.
- What changes in dark, on purpose: surfaces step lighter as they rise (`bg` → `bg-subtle` → `bg-muted`) instead of casting shadows; `shadow-popover` is darker so floating layers still separate; the success solid is `green-9` with dark ink (`on-success`) because `green-11` is a text colour there; status `-subtle` fills are deep tints, their `-fg` text light.
- What does not change: the accent hue, the meaning of every colour, `on-accent` (white), `on-attention` (dark ink on amber), provider brand marks (Stripe white on dark, per its rules), and the organization's own status colours, which stay dots inside outline badges in both themes.
- Theme is set on the root: `data-theme="light|dark"` here, the `dark` class in the app (`packages/ui`). Every theme block re-declares the roles, so a nested element can carry the other theme (a dark sample inside a light page) and still resolve.
- Check both: text 4.5:1 and controls, focus and icons 3:1 hold in each theme (figures under Colour).

## Type

- **Source Serif 4**, Regular 400 with optical sizes, only for `title` (the page's one h1: 32px, 28px on phones) and `display` (marketing hero: 52px, 36px on phones). Never for section headings, buttons or tables.
- **Schibsted Grotesk** for everything read or clicked: `heading` (h2, 20/28 semibold), `subheading` (h3, 16/24 semibold), `body-lg` (marketing and public intros), `body` (16/24, also every input, so iOS does not zoom), `body-sm` (dense tables, buttons on desktop), `caption` (help text; smallest running text).
- **Archivo Expanded** (`font-stretch: 125%`, 600) only for wayfinding: `label` (11px uppercase, tracking 0.08em: fact labels, table headers, run sheet headers, public-page eyebrows), `figure` (28px key figures: guests, times, totals), `figure-lg` (one hero figure per view). Never sentences.
- Tabular figures (`font-variant-numeric: tabular-nums`) wherever numbers line up: tables, times, totals.
- All three are free (OFL) Google Fonts, self-hosted in the app through `next/font`; previews link Google Fonts.

## Space, shape and depth

- Spacing steps are `space-1` (4px) to `space-24` (96px). Page gutter `space-4` on phones; `space-8` between sections on phones, `space-12` on desktop; marketing sections `space-16` → `space-24`. Prefer more space between groups over borders.
- `radius-control` (8px) for buttons, inputs, menu items and segmented controls; `radius-surface` (12px) for cards, sheets, popovers and screenshots; `radius-pill` only for badges and counts; `radius-xs` for checkboxes.
- Content is flat: cards and sections are set apart by `border-subtle` hairlines, never by shadow. Only popovers, menus, dialogs and sheets float, with `shadow-popover`.
- No gradients, no decorative left stripes or accent bars, no animated borders, no wiggling or pulsing. Motion is limited to short opacity and position transitions (150–200ms) and is off under `prefers-reduced-motion`.

## States

- Focus: a 2px solid `focus` outline with a 2px offset on every focusable element. One style everywhere.
- Hover: secondary buttons and rows go to `bg-subtle`; primary to `accent-hover`; borders to `gray-8`.
- Disabled: 45 % opacity and `not-allowed`; never the only explanation.
- Error: `danger-fg` text under the field, the field edge in `danger-fg`, and the message says what to do.
- Empty: a short sentence and the Create action, centred, no illustration.
- Loading: skeletons in `bg-muted` shaped like the content; spinners only inside buttons.

## Responsive behaviour

- Design at `bp-phone` (375px) first, then `bp-tablet` (768px) and `bp-desktop` (1024px); content stops at `content-max` (1240px); running text at `measure` (68ch).
- Phones: one column; sticky top app bar (`appbar-height`); bottom tab bar with four destinations and More; the screen's one primary action pinned to the bottom; tables become list rows (title, one meta line, status badge); sheets open full screen; dialogs only for confirmations.
- Touch targets are `target-touch` (44px) under `pointer: coarse`; `control-height` (36px) with a fine pointer.
- At most 5 tabs on any screen; everything else goes into the ⋯ menu.

## Iconography

- Lucide (`lucide-react`), 16px in controls and 20px in the tab bar, 1.5px stroke, `currentColor`. Icons sit beside a word; an icon alone needs an `aria-label` and a tooltip.
- No emoji and no text glyphs (★, ✓) as icons; use the Lucide equivalent.
- Logos: the Bibi wordmark is an SVG in `packages/ui/src/components/wordmark`; provider marks (Stripe, Fortnox) are copied verbatim in `packages/ui/src/assets/brands` and never redrawn or recoloured beyond what their brand rules allow.

## Imagery

- Real product screenshots (phone crop on phones, desktop crop on wide screens) and real photos with permission. No code-drawn mockups, no stock illustration. An intentional, labelled placeholder is fine until the real asset exists.

## Not synced

- Font files are not copied: all three faces are Google Fonts loaded by URL here and through `next/font` in the app.
- Previews are static renditions of the target design, hand-written from each component's source; the product's code was not run. The code is restyled to match in the implementation step.
- `packages/ui/src/styles/tokens.css` now holds these values (shadcn names mapped onto the roles; the design system's `accent` is `primary` there). The components and pages still move to the roles and the merged components.
