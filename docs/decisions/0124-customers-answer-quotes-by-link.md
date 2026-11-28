# 0124 – Customers answer quotes by link

- **Date:** 2026-11-28
- **Status:** Accepted (the user, 2026-11-28)
- **Related:** 0022, 0028, 0043, 0051, 0056, 0064, 0116, 0119
- **Amends:** 0022 (who accepts, a new state), 0119 (branding leaves the booking page)

## Context
- Staff send a quote today, but `quote.send` only changes its state. The quote reaches the customer outside Bibi, and staff record the answer by hand (`AcceptanceMethod.MANUAL`).
- Venues want to email the quote and let the customer accept, ask for changes or decline on a page, with a reminder before it runs out.
- ADR 0022 says a job expires sent quotes, but no job runs `quote.expire`.
- The look of public pages (logo, cover, accent colour) lives on `BookingPage`, so only table booking can use it. The booking page also copies the contact phone and email that `OrganizationProfile` already holds.

## Decision
1. **A quote link.** A sent quote has an unguessable token for `/quote/<token>`, like the payment page (ADR 0028): no sign-in, not indexed, never in a DTO. `quote.send` emails the link to the order's contact unless staff opt out.
2. **Three answers.** On the page the customer accepts, requests changes or declines.
   - **Accept** records the typed name, the time and `AcceptanceMethod.CUSTOMER_LINK`, with no staff user. When the quote has alternative groups, the customer picks one option per group first.
   - **Request changes** needs a message and moves the quote to a new state, `CHANGES_REQUESTED`, which is final for that version. Staff answer with a new version.
   - **Decline** takes an optional reason.
   The customer's message is stored on the quote (`customerMessage`). Accepting fires `QUOTE_ACCEPTED` and asking for changes fires the new `QUOTE_CHANGES_REQUESTED` (ADR 0043); a move the organization's rules block is skipped, never a failed answer.
3. **Latest version only.** Only the newest sent version accepts answers on its link. An older link shows that a newer version exists and links to it. Staff can still accept a superseded quote (ADR 0116).
4. **Validity per organization.** `OrganizationProfile.quoteValidityDays` (1–90, default 7) is both the default and the cap. At send, an empty `validUntil` becomes the end of day N in the organization's zone (an order-level time, ADR 0064). A later date is refused.
5. **Jobs.** Every hour, as SYSTEM:
   - Remind the contact once, two days before `validUntil`, while the quote is still `SENT`. No reminder when the validity is two days or less.
   - Expire `SENT` and `SUPERSEDED` quotes past `validUntil`.
6. **Branding on the organization.** Logo, cover and accent colour move to `OrganizationProfile`. Public contact details are the profile's existing `contactEmail` and `contactPhone`. The booking page, quote page, payment page and customer emails all read them. `BookingPage` keeps only slug, intro, policy, embed origins, published and guest lists.
7. **Parity.** The customer's answers are public operations that only the quote page calls, like the payment page. Staff operations (send with email, the validity setting, branding) are on every surface (ADR 0003).

## Rejected
- **Changes requested as a comment, quote still `SENT`:** the customer could still accept the version they asked to change, and the reminder would still go out.
- **Any sent version answerable from its link:** two open links for one order let the customer accept a version staff have replaced.
- **Branding per feature:** the same logo would be stored twice and drift apart (ADR 0051).
- **A separate `OrganizationBrand` row:** a second one-to-one row beside the profile, with nothing of its own.
- **Signing with BankID or e-signatures:** still deferred (ADR 0022, 0029).

## Consequences
- The state machine table in core gains `SENT → CHANGES_REQUESTED`, and the tests cover it.
- The migration copies logo, cover and accent colour from `BookingPage` to the profile. It fills empty profile contact fields from the booking page, keeps the profile's values where both are set. With no customers yet, a second migration in the same release drops the booking page's columns instead of a later contract step (ADR 0013).
- The reminder needs `Quote.reminderSentAt` so it goes out only once.
- Everyone who answers for or follows the order is notified of every customer answer (`QUOTE_ANSWERED`), and the order's quote shows the message.
