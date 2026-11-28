# Quotes

Target behaviour of sending a quote and the customer's answer. Why: ADR 0022, 0116, 0124. Entities: `docs/domain-model.md` (Quotes).

## Words
- **Quote** (sv "Offert"): a versioned proposal on an order. Lines are frozen when it is sent.
- **Quote link** (sv "Offertlänk"): `/quote/<token>`, the customer's page for one sent version.
- **Validity** (sv "Giltighet"): `validUntil`, the last moment the quote can be answered.
- **Brand** (sv "Varumärke"): logo, cover, accent colour and public contact details, shared by every public page and customer email.

## Scenario
1. The admin sets quote validity to 10 days and uploads the logo and accent colour under Settings → Brand.
2. Sales builds an order for a 40-person conference and sends the quote on Monday 30 November. Validity is left empty, so it becomes 10 December, 23:59 in the organization's zone.
3. The contact gets an email with the venue's logo and a "View quote" button.
4. On 8 December the quote is still unanswered, and the contact gets a reminder.
5. The contact opens the link, picks "Lunch buffet" over "Plated lunch" in the lunch option group and asks to move the coffee break to 14:30.
6. The order's assignee is notified, sees the message on the order's quote, makes version 2 and sends it. The old link now says the quote is no longer open; version 2 has a link of its own.
7. The contact accepts version 2 by typing their name and ticking the terms. The order moves to the status its pipeline sets for `QUOTE_ACCEPTED`.

## Rules
### Sending
- `quote.send` checks what it checks today (priced lines, open order) plus validity: an empty `validUntil` becomes 23:59 on the day `quoteValidityDays` from today, in the organization's zone (`effectiveTimeZone`, an order-level time). A later date, or one already past, is refused (`VALIDATION`, path `validUntil`).
- Send emails the order's contact by default, after the commit. `notify: false` sends without email: staff copy the link from the quote (`quote.link`). An order whose contact has no email can still be sent; the send dialog says no email will go out. Quotes sent before this release got a link in the migration and count as reminded.
- The token is created at send and never appears in a DTO. Staff see the link as a copy action, not as a field.

### The quote page
- Shows: brand, organization name, quote number and version, the frozen lines grouped as on the order, totals excl. and incl. VAT, validity, terms and the buyer's reference.
- Option groups: the customer picks one option per group before accepting, and the totals update. Without a pick, the group shows its cheapest option, marked "Choose one".
- Answers, only while the version is `SENT` and before `validUntil`:
  - **Accept**: typed full name plus a checked terms box. Stores `acceptedByName`, `acceptedAt`, `acceptanceMethod = CUSTOMER_LINK` and the chosen options.
  - **Request changes**: a required message, up to 2 000 characters. The quote goes to `CHANGES_REQUESTED` (final for the version) with the message in `customerMessage`, and the order moves into the status with the `QUOTE_CHANGES_REQUESTED` event, if any.
  - **Decline**: an optional reason, stored in `customerMessage`.
- Accepting moves the order into its `QUOTE_ACCEPTED` status as staff acceptance does. A move the organization's rules block (a gate, a line collision) is skipped, never a refused answer.
- After an answer, or on a version that is no longer `SENT` or past its validity, the page shows the outcome. On a superseded version it says "A newer version was sent" and links to the newest sent version. Answering anything but the newest open version is `CONFLICT`; an unknown token is `NOT_FOUND`.
- The page is not indexed and sends no referrer, as on the payment page.

### Reminder and expiry
- Hourly job `quote.sendReminders`: mails the contact once per version when `validUntil − 2 days ≤ now`, the quote is `SENT` and `reminderSentAt` is empty. A quote sent with two days or less of validity gets no reminder.
- Hourly job `quote.expireOverdue`: `quote.expire` for each `SENT` or `SUPERSEDED` quote past `validUntil`.

### Notifications
- Each customer answer notifies everyone who answers for or follows the order (`QUOTE_ANSWERED`, with the start of the message), with a link to the order.

### Brand
- Settings → Brand (admin): logo, cover, accent colour (refused under 4.5:1 contrast on white) and the profile's public contact email and phone. Images are served at `/brand/<organizationId>/logo|cover`.
- Used by the booking page, quote page, payment page and customer emails (quote, reminder, reservation, payment).
- Settings → Table booking keeps slug, intro, policy, embed origins, published and guest lists.

## Operations
- Changed: `quote.send` (validity default and cap, `notify`), `quote.accept` (shares the flow with the customer's accept), `organizationProfile.get|update` (`quoteValidityDays`, `logoKey`, `coverKey`, `accentColor`), `bookingPage.get|update` (branding fields removed).
- New, staff: `quote.link` (returns the link, `quote:write`).
- New, public (quote page only, run through `runQuoteCustomer` as SYSTEM with the customer's permissions): `quote.publicView`, `quote.publicAccept`, `quote.publicRequestChanges`, `quote.publicDecline`, addressed by token.
- New, SYSTEM: `quote.sendReminders`, `quote.expireOverdue`.

## Not in this version
- Signing with BankID or e-signatures.
- Paying a deposit from the quote page right after acceptance.
- A PDF attachment on the email.
- Customer-chosen reminder timing, or more than one reminder.
