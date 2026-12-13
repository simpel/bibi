# Principles and patterns — Bibi

The rules Bibi is designed by. Written from the design handoff and the decisions made on 2026-12-13. Page templates and flow rules follow below; each template names what it is built with and whether the code matches today.

## Principles

### 1. Made for this product, not for any product
- Headlines say what the product does, concretely. No "X. Y." slogans, no filler verbs (empower, unlock, seamless).
- Real assets only: actual product screenshots, real photos with permission, or an intentional placeholder. No fake brand names, no round-number stats.
- Litmus tests: could the first viewport belong to another company? Is it still plausible with a boutique hotel's logo? Does cutting 30 % of the copy improve it? Does it hold up next to real competitors (Lega, Caspeco, Bokamera)?

### 2. No default AI look
- No cream + serif + earth tones by default; no indigo or violet; no gradients; no emoji icons; no decorative left stripes.
- No three equal cards; cards only for real groupings or interaction. Vary section rhythm, padding and alignment; left-align body text.
- One primary button style; one badge per page at most on marketing pages; don't repeat an offer.

### 3. One job per screen, designed on a phone first
- Every page states its one job in its title. Anything that serves another job moves to a detail view, the ⋯ menu or a secondary page.
- Design at 375px first, then expand to tablet (768px) and desktop (1024px). A phone screen holds: app bar, title, the one list or form, and one primary action pinned to the bottom.
- At most 5 tabs anywhere. Tap targets are 44px on touch.
- Fewer features per page: cut, move or disclose progressively before adding.

### 4. Colour has one meaning each
- Mostly neutral: ink on white, cool tinted greys, no tint behind tables.
- Blue (`accent`) means "you can act": the one primary button per view, links, focus, the selected item. Nothing else is blue.
- Green, amber and red keep their meaning everywhere (success, attention, danger) and are shown as pale pills with dark text, never as decoration.
- The organization's own status colours appear only as a dot beside the status name, so they never look like an action or a meaning colour.
- The public booking page is lightly white-labelled: the venue's colour takes the accent's place and Bibi steps back to one footer line.

### 5. Type has fixed roles
- Source Serif 4 Regular only for the page title and marketing display. Schibsted Grotesk for everything read or clicked, section headings included. Archivo Expanded only for wayfinding: small uppercase labels, key figures, run sheet headers; never sentences.
- Tabular figures wherever numbers line up.

### 6. Light and airy, calm on dense screens
- Generous spacing between sections; hairline borders instead of shadows; content cards are flat. Only popovers, menus, dialogs and sheets float.
- Staff use the app all day: high contrast, light mode by default, dark mode available.

### 7. One status per record
- A record shows one status (a dot and its name, not a badge) and at most one attention badge. No dashed borders, rings, pulses or legends to decode.

### 8. Honest and accessible
- WCAG 2.2 AA: text 4.5:1, controls, focus and icons 3:1, in light and dark. Information is never carried by colour alone: every status has a word.
- Confirm anything destructive, anything that moves money and anything that notifies people outside the app.

## Page templates

Each template is specified at phone width first, then how it expands. "Code today" says how far the product matches.

| Template | Phone (375px) | Tablet / desktop | Built with | Code today |
|---|---|---|---|---|
| **App frame** (staff) | Sticky top app bar (title, search). Bottom tab bar: My work, Calendar, Orders, Assistant, More. Checklist, legend and tours hidden. | Icon sidebar from 768px; full sidebar (3 groups, ≤7 visible) from 1024px; ⌘K centred. | Sidebar, new BottomNav, top bar | No: sidebar only collapses; top bar not sticky; nested `<main>`. |
| **List** | Title + count, search with chips, list rows (title, one meta line, status as dot and name), Create pinned at the bottom. | 2–3 extra columns at 768px; DataTable from 1024px with Create in the header. | DataTable with phone rows, PageHeader, EmptyState | No: tables only scroll sideways; Create placement varies. |
| **Record** | Serif title + reference, status (dot and name), 2×2 key facts, one attention line, ≤5 tabs (segmented or scrollable), sections with sans h2, actions in ⋯, one next-step button pinned at the bottom. Edit opens a full-screen sheet. | Line tabs; facts 4 across; optional right rail for people and facts at 1024px. | RecordTabs, KeyFacts, Badge, Sheet | Partly: order page has 10 tabs, item 8; 9 separate `/update` pages. |
| **Form / wizard** | Full-screen page, one column, sticky bottom bar (Cancel + Create X). Multi-step: one step per screen, "2 of 4". | Centred column (max 672px); accordion summary for long flows on desktop. | Wizard (one, replacing three), Form | No: three wizard systems. |
| **Settings** | Index list of sections (title + current value) → section screen. | Today's admin section bands. | AdminSection | Partly. |
| **Workspace** (calendar, pipeline, day, floor) | Agenda or list view by default, segmented control to switch; one toolbar row; Create pinned at the bottom. | Visual surface (kanban, floor plan) from 768px. | WorkspaceToolbar, AvailabilityCalendar, Kanban, FloorDrawing | No: canvases only. |
| **Home** (My work) | "Today": Needs you (≤5 rows + All), today's timeline, This week collapsed. No legend, no saved views. | Needs you in a side panel at 1024px. | TaskRow, OrderDayCard | Partly. |
| **Dashboard** | Stat cards 2-up, charts stacked full width, range in a bottom sheet. | Grid. | StatCard, charts | Partly. |
| **Public single task** (pay, quote, book, manage) | Venue brand row, serif title, the task, one full-width primary pinned at the bottom, contact and "Bookings by Bibi" last. No card around it. | Same column, centred (max 512px). | One PublicShell | Mostly: two near-identical shells. |
| **Outside-app frame** (sign-in, welcome, billing) | White, small wordmark top left, content max 448px, primary pinned at the bottom. | Centred. | One FocusShell | No: two different shells. |
| **Marketing page** | Menu button at every width below 1024px. Plain factual H1, one line, one primary, a real product screenshot. 2–3 feature sections with varied layout, one price table, offer stated once. | Wider screenshots, two-column sections. | Site sections | No: slogan hero, pill badge, three equal cards, code-drawn mockups, invented data, offer twice, no mobile nav. |
| **Help and status** | Help shell as today; status page in the FocusShell with a plain title. | — | HelpPanel | Partly. |

## Flow rules

1. **Where forms go.** Create → a page (full screen with a sticky bar on phones). Edit one fact → popover on desktop, bottom sheet on phones. Edit a section → inline on desktop, full-screen sheet on phones. Dialogs only for confirmations and actions of two fields or fewer.
2. **Confirm** destructive actions, money, and anything that notifies people outside the app (send quote, request payment, publish run sheet). Everything else saves with a pending → outcome toast.
3. **Feedback.** Toasts for outcomes; inline for field errors and blocking conflicts. On phones toasts sit above the bottom bar.
4. **One next step.** Records with a lifecycle (order, quote, run sheet, reservation) show one primary next action derived from their state; the rest go in ⋯ or the relevant tab.
5. **Create.** Each list owns its Create; plus ⌘K. One hub, not two menus.
6. **Predefined orders first.** Create order opens on Who → When → Package → Create; a custom order is the alternative branch.
7. **Run sheet export** (PDF, CSV, JSON) sits in the run sheet's ⋯ menu.
