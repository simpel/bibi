# Setup checklist

Current behaviour. Comes after the welcome flow (`welcome.md`, ADR 0061), which stays the only gate before the app. The checklist never blocks anyone. Operations: `setupChecklist.get` (`self:read`, a view read model, ADR 0071), `setupChecklist.markStep` and `setupChecklist.setHidden` (`self:write`).

## Where it shows
- **Top bar:** a progress ring left of the bell, with "done/total" inside (e.g. `5/11`). It opens the checklist in a popover anchored under it. Bottom right is the calendar's pinned tray, and a floating box there would cover tap targets on the restaurant touchscreens, so the checklist has no box of its own.
- The ring is gone once every step is done, or once the member hides it. While hidden and unfinished, the account menu has **Show setup checklist**.
- The assistant reads the same checklist (`setupChecklist_get`) and can mark steps, with approval.

## Popover
- Header: a larger ring, "Get started" and one line on what the list is for.
- Steps in their groups (below). A group with no step for the caller is left out.
- Each row: its state (open circle, a check when done, a slashed circle when skipped), title, one line on why, then "About n min", "Done" or "Skipped". The row links to the page that does the step and closes the popover.
- A step its data does not show as done has a ⋯ menu: **Mark as done** and **Skip**, or **Undo** once marked. A step its data shows as done has no menu.
- Footer: "n of m done" and **Hide checklist**.

## Steps
A step is **done** when its data shows it (derived on read, nothing stored) or someone marked it DONE or SKIPPED. A step shows only to callers with its feature's `write`; the personal steps show to every signed-in member.

| Group | Step | Done when | Feature | Min | Links to |
|---|---|---|---|---|---|
| Your venue | `brand` | the profile has a logo and a legal name | configuration | 3 | `/admin/brand` |
| | `rooms` | an active bookable item has an active layout | item | 10 | `/items` |
| | `prices` | 3 items have a price | item | 10 | `/items` |
| | `statuses` | marked only | pipeline | 5 | `/admin/pipeline` |
| Table booking (only with a dining room) | `sittings` | a sitting exists | diningSetup | 10 | `/admin/table-booking` |
| | `bookingPage` | the booking page is published | diningSetup | 5 | `/admin/table-booking` |
| Team | `invite` | a second member, or a pending invitation | member | 2 | `/admin/members` |
| Payments and invoicing | `accounting` | a ledger provider (Fortnox, Visma) is connected | integration | 5 | `/admin/integrations` |
| | `payments` | a provider that collects (card, Swish) is connected | integration | 10 | `/admin/integrations` |
| | `plan` (only when Bibi's billing is set up) | exempt, or the subscription is active, trialing or past due | billing | 3 | `/admin/billing` |
| First real use | `lists` | one of the organization's own lists exists | configuration | 5 | `/admin/lists` |
| | `firstOrder` | an order whose customer is not the example customer | order | 3 | `/new/order` |
| | `runSheet` | a run sheet is published | runSheet | 2 | `/run-sheets` |
| | `examples` (only while the example customer exists) | the example customer is archived | customer | 1 | the customer's page |
| Just for you | `workingHours` | the caller's member profile has working hours | – | 2 | `/profile` |
| | `assistant` | the caller has a chat | – | 2 | `/assistant` |

- The example customer is `OrganizationProfile.exampleCustomerId`, set by `pipelineSetup.createExamples` and cleared when the customer is deleted. Archiving the customer archives its orders, which ticks `examples`.
- `completed` counts done steps, `complete` is true when all are done.

## Marks
- `SetupChecklistMark`: one row per organization step (`userId` null, shared by everyone) or per member and personal step. Undo deletes the row.
- `setupChecklist.markStep({ step, mark })`: `mark` is `DONE`, `SKIPPED` or null to undo. An organization step needs its feature's `write` (`FORBIDDEN` otherwise); a personal step needs a signed-in user.
- `setupChecklist.setHidden({ hidden })`: the caller's own `HIDDEN` row (step `checklist`). Colleagues still see the checklist.
- A mark on a step its data shows as done changes nothing visible; the step stays done when the data stops showing it only if it is marked.

## Not built
- The popover does not open by itself after the welcome flow.
- No celebration when the last step is done: the ring just goes.
