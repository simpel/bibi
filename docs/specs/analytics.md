# Product analytics

Bibi measures how venues use it with a self-hosted Umami. Product events are sent **server-side** from the code that already sees every action. Page views are counted **in the browser**, on every page, only after the visitor says yes to a consent banner.

## How it works
- `execute` in core runs every operation on every surface (web, GraphQL, REST, MCP, assistant, worker, webhooks, guest pages). Right after it logs the operation, `emitOperationAnalytics` (`packages/core/src/analytics/`) looks the operation up in an allowlist and, for a successful one, sends its event. Operations that are not listed never emit; the CLI scripts (demo seed, cleanup) never emit.
- `trackEvent` called inside a command's transaction waits for the commit (`withCommitBoundAnalytics` in `runCommand`): a rolled-back write never emits.
- A few measurables are not operations (sign-up, organization created, member joined, subscription transitions, assistant proposals and rejections). They call `trackEvent` from core where they happen.
- `@bibi/analytics` is the port: `UMAMI_ORIGIN` and `UMAMI_WEBSITE_ID` select Umami, unset selects a no-op. Sending is fire-and-forget: 2 second timeout, no retry, no queue. A lost event is logged as `analytics.failed` with the event name; analytics never change an operation's result.
- Every event carries `orgId` (the organization), `surface` and `actor` (`user`, `ai`, `apiKey`, `system`) plus the event's own props. The distinct id is the user, else `org:<id>`.

## Page views and consent
- With `UMAMI_ORIGIN` and `UMAMI_WEBSITE_ID` set, the root layout renders `ConsentProvider` (`apps/web/src/features/consent/`). Unset: no banner, no script.
- Opt-in: nothing loads until the visitor clicks Allow. Allow and Decline weigh the same. The answer is the first-party cookie `bibi_consent` (`granted` or `denied`, twelve months); the server reads it so the banner does not flash. Cookie settings (site footer, the cookies section of `/legal`, the app's user menu) shows the banner again.
- Umami's tracker (`<UMAMI_ORIGIN>/script.js`) runs with `data-exclude-search`, `data-exclude-hash` and a before-send hook that re-reads the cookie on every send (a withdrawn answer stops a loaded tracker), masks secret path segments (`/pay`, `/quote`, `/book/manage`, `/accept-invitation`, `/welcome/join` → `[token]`), reduces another site's referrer to its origin and drops the title on every page but the public ones (front page, `/support`, `/developers`, `/legal`, `/accessibility`, sign-in, booking pages). Rules: `lib/tracked-page.ts`, tested.
- Guest pages are counted too, under the same consent; the booking page shows the banner inside an embed as well.
- Replays and heatmaps: after the same consent, Umami's recorder (`<UMAMI_ORIGIN>/recorder.js`) loads too; sample rate, mask level, max duration and block selector are set on the website in Umami. The recorder has no send hook, so it never loads on a page whose URL carries a secret (`hasSecret`), a client navigation onto one reloads the page without it, and Decline reloads the page to stop it. Keep the mask level at least `moderate` (form fields hidden); `strict` also hides text.

## Privacy rules
- Props are coarse primitives: a channel (`staff` or `guest`), a provider key, a party-size bucket, a status outcome. Never a name, email, phone number, free text or a whole object. Reservations and payments carry booker and payer data, so their rules read only specific fields.
- The test `packages/core/test/analytics.test.ts` feeds every rule hostile input and fails on any prop outside the allowed keys.
- Guest pages (`/pay`, `/quote`, `/book`) emit only a view event with the organization id.
- Umami runs on our own server (Hetzner, Coolify); data stays in the EU.

## Events
| Area | Event | Source |
| --- | --- | --- |
| Funnel | `signup.completed` | Better Auth `user.create.after` |
| | `org.created`, `trial.started` | `provisionOrganization` (the 14 day trial starts with the organization, ADR 0095) |
| | `setup.finished` (`outcome`: completed or skipped) | `organizationProfile.setSetupStatus` |
| | `member.invited`, `member.joined` | `member.invite`, Better Auth `afterAcceptInvitation` |
| | `billing.checkout.started`, `billing.portal.opened` | `billing.startCheckout`, `billing.openPortal` |
| | `subscription.started`, `.past_due`, `.cancelled`, `.changed` (`change`: interval, cancel_scheduled, cancel_undone) | transitions in `applySubscription` |
| | `seat.approved`, `seat.rejected` | `billing.approveSeat`, `billing.rejectSeat` |
| Usage | `order.created` (`source`: direct or template), `order.draft.created`, `line.added`, `order.status.changed` | `order.create`, `order.createFromTemplate`, `orderDraft.fromMessage`, `line.create`, `order.changeStatus`, `boardPhase.moveStatus` |
| | `quote.sent`, `quote.accepted`, `quote.declined` (`channel`) | `quote.*` and `quote.public*` |
| | `runsheet.generated`, `runsheet.sent`, `order.exported`, `runsheet.exported` (`kind`: json, csv or pdf) | `runSheet.generate`, `runSheet.publish`, `order.export`, `runSheet.export` |
| | `requirement.added`, `list.imported`, `apikey.created` | `requirement.create`, `vocabulary.importTemplate`, `apiKey.create` |
| | `quote.created`, `quote.revised`, `quote.changes.requested` (`channel`: guest) | `quote.create`, `quote.revise`, `quote.publicRequestChanges` |
| | `runsheet.fulfilled`, `task.created`, `comment.added` | `runSheet.fulfill`, `task.create`, `comment.create` |
| | `inbox.connected`, `inbox.message.received`, `inbox.message.attached` | `inboundEndpoint.provision`, `inboundMessage.receive`, `inboundMessage.attachToOrder` |
| Activation | `setup.step.marked` (`step`, `outcome`: done or skipped) | `setupChecklist.markStep` |
| | `venue.created`, `item.created`, `customer.created`, `template.created`, `board.created` | `venue.create`, `item.create`, `customer.create`, `orderTemplate.create`, `board.create` |
| | `config.imported` (`kind`: configuration, statuses, grid or floor; `template`) | `configuration.importTemplate`, `orderStatus.importTemplate`, `statusGrid.importTemplate`, `floorElementKind.importTemplate` |
| | `pipeline.activated`, `skill.created`, `skill.published` | `pipelineSetup.activate`, `skill.create`, `skill.publish` |
| | `member.removed` | `member.remove` |
| Assistant | `assistant.chat.started` | `conversation.create` |
| | `assistant.mutation.proposed`, `.approved`, `.rejected` (`operation`) | MCP `proposeApproval`, any command run with `actor.approvedBy`, `rejectApproval` |
| Money | `payment.link.sent`, `payment.started`, `payment.completed`, `payment.refunded` | `deposit.request`, `payment.create`, `payment.startAttempt`, `payment.applySignal` (a new success only), `payment.refund` |
| | `invoice.sent`, `invoice.paid` | `invoice.send`, `invoice.applySignal` (a new success only) |
| | `payment.manual.recorded` | `payment.recordManual` |
| | `invoice.created`, `invoice.credited`, `invoice.voided` | `invoice.create`, `invoice.credit`, `invoice.void` |
| | `provider.connected`, `provider.disconnected` (`provider`) | `integration.completeConnect`, `integration.connect` (credential providers), `integration.disconnect` |
| | `payout.onboarding.started` | `paymentAccount.startOnboarding` |
| Reservations | `reservation.booked` (`channel`, `partySize` bucket), `.changed`, `.cancelled`, `.seated`, `.noshow`, `.completed` | `reservation.*` and `reservation.public*` |
| | `sitting.created` | `diningService.create` |
| Guest pages | `guest.pay.viewed`, `guest.quote.viewed`, `guest.booking.viewed` | `payment.getPublic`, `quote.publicView`, `bookingPage.publicGet` |

Not measured yet: trial expired (derived from time, no event; needs a worker job and a stored marker so it fires once), the amount of a payment (not in the signal's result), payout onboarding finished (Stripe reports it only through `paymentAccount.sync`, which does not say what changed).

## Adding an event
Add the operation to one of `rules-product.ts`, `rules-setup.ts`, `rules-money.ts` or `rules-reservation.ts` (`operation name → { event, when?, props? }`) and to the table above. The tests check that the operation exists and that props stay coarse. Never add noisy operations (reorders, visibility toggles).

## Funnels to build in Umami (Reports > Funnels)
1. `signup.completed` → `org.created` → `setup.finished` → `subscription.started`
2. `order.created` → `line.added` → `quote.sent` → `quote.accepted`
3. `payment.link.sent` → `payment.started` → `payment.completed`
4. `guest.booking.viewed` → `reservation.booked`
5. `org.created` → `venue.created` → `item.created` → `order.created` (activation)
6. `inbox.message.received` → `inbox.message.attached` → `order.created`

Filter any report by the `orgId` property to see one venue.

## Running it
Local: `docker compose --profile analytics up -d` (Umami on http://localhost:3334, `admin` / `umami`), create a website, then set `UMAMI_ORIGIN` and `UMAMI_WEBSITE_ID` in `.env`. Production: Umami is shared by every app on the server and set up in `simpel/infra` (`umami/`); `docs/runbooks/deploy.md`, "Analytics (Umami)", covers Bibi's side.

Umami drops events whose User-Agent its bot check flags (and still answers 200 `{"beep":"boop"}`); the adapter sends a browser string and logs `analytics.failed` if it is dropped.
