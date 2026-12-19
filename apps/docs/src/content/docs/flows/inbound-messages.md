---
title: Inbound messages
description: How a mail or API request arrives, is stored in the inbox, and turns into an order.
sidebar:
  order: 13
---

- Everything that comes in is one `InboundMessage`, append-only, with a channel, an endpoint, an optional order, and a provider id that makes redelivery idempotent.
- Built channels: `EMAIL` (Resend webhook) and `API` (`inboundMessage.submit`). `WEB_FORM` and `SMS` are in the schema enum but have no adapter.
- A message never creates an order by itself. Staff, or the assistant with approval, create the order from it.
- Mail to an order's own address is stored on that order. Mail to the organization's inbox address lands in the inbox with no order.

## Arrival

```mermaid
flowchart TD
    R["Resend email.received webhook"] --> W["POST /api/webhooks/resend"]
    W --> P["provider.parseInbound: verify signature"]
    P --> F["provider.fetchInbound: body"]
    F --> DEL["deliverInboundEmail()"]
    DEL --> RT{"resolveInboundRoute"}
    RT -- "order address" --> ORD["orderId set, no endpoint"]
    RT -- "inbox address" --> EP["endpointId set, no order"]
    RT -- "neither" --> DROP["log mail.unmatched, answer 200"]
    ORD --> RCV["execute inboundMessage.receive as SYSTEM"]
    EP --> RCV
    RCV --> DUP{"known channel + externalId?"}
    DUP -- "yes" --> SAME["return stored message"]
    DUP -- "no" --> INS["insertMessage + audit row"]

    API["Partner API key or OAuth client"] --> SUB["inboundMessage.submit (inbox:submit)"]
    SUB --> INS
```

1. `apps/web/src/app/api/webhooks/resend/route.ts` mounts `createInboundWebhookHandler` (`packages/mail/src/inbound/create-inbound-webhook-handler.ts`), wrapped in `withRequestLogging` with surface `webhook`. A bad signature gives 401, a provider outage 503, and an unknown address 200 so the provider stops retrying.
2. `deliverInboundEmail` (`packages/core/src/features/inbound-email/deliver-inbound-email.ts`) clamps the mail (`clamp-inbound-mail.ts`) and resolves the route over every recipient (to, cc, received-for).
3. `resolveInboundRoute` (`inbound-email/resolve-route.ts`): an order's own address wins (`resolve-order.ts`, active orders only), else an active EMAIL endpoint's `<local part>@MAIL_INBOUND_DOMAIN` (`resolve-endpoint.ts`). These are the only cross-organization lookups; they read just the id pair that pins the rest.
4. The message is stored through `inboundMessage.receive` (`packages/core/src/features/inbound-message/receive-operation.ts`) with a SYSTEM context for the resolved organization. The operation is `systemOnly`, `aiAllowed: false` and not in `createCoreOperations`, so no user, AI or API surface can fake a mail. It is idempotent per organization, channel and `externalId`.
5. `insertMessage` (`inbound-message/insert-message.ts`) writes the row and an audit image that names the message, never its content. `mail.received` is logged with the sender masked and no body.
6. The API channel: `inboundMessage.submit` (`inbound-message/write-operations.ts`) needs `inbox:submit`, is `aiAllowed: false`, stores an `API` message from the caller and creates no order.

## From message to order

```mermaid
sequenceDiagram
    autonumber
    participant S as Staff or assistant
    participant I as Inbox
    participant X as orderDraft.fromMessage
    participant O as order.create

    S->>I: inboundMessage.list and get (inbox:read)
    S->>X: inboundMessageId or pasted text
    X->>X: sender and form fields taken as given
    X->>X: model reads subject and text only
    X-->>S: draft with quotes and guessed flags
    S->>S: confirm or change guessed values
    S->>O: order.create with inboundMessageId
    O->>I: attachMessage sets orderId once
```

1. The inbox lists messages without an order. Operations: `inboundMessage.list`, `openCount`, `get`, `attachToOrder`, `markRead`, `markUnread` and `delete` (`inbound-message/operations.ts`, `write-operations.ts`). Read state is one shared flag per message. `delete` archives and is refused for a message with an order.
2. Message content is untrusted: those operations are flagged `untrustedOutput`, so tool output is marked untrusted for the assistant.
3. `orderDraft.fromMessage` (`packages/core/src/features/order-draft/operations.ts`) loads the source (`draft-source.ts`). Sender and mapped form fields are taken as given; only subject and free text go to an extractor injected by the app (`ExtractFn`, `@bibi/ai` `createExtract`) for the `order.intakeDraft` feature. No model chosen or a bad output returns `UNAVAILABLE`. Reads are logged as `orderDraft.read` with lengths only.
4. In the web app the draft prefills the order intake at `/new/order` (`?fromMessage=<id>`). Guessed values become open questions in review (`docs/specs/order-intake.md`).
5. The system skill `intake-from-message` (`packages/core/src/skills/system/intake-from-message.md`) guides the assistant: read the draft, ask one question per guessed value, then propose `order_create`, which needs approval.
6. `order.create` takes `inboundMessageId` and calls `attachMessage` (`inbound-message/attach-message.ts`) in the same operation. The update matches only a message without an order, so of two concurrent attaches one gets `CONFLICT`.
7. The `inboundEmail.list` operation is a deprecated alias of `inboundMessage.list` for EMAIL; mail on an order is also written to the legacy table (`write-legacy-email.ts`).

## Related

- ADR 0085 – Inbound messages from any channel
- ADR 0012 – Email provider
- ADR 0084 – An order draft read from a message
- ADR 0081 – Order intake: one page, packages or one-off, reviewed before Create
- ADR 0004 – Multi-tenancy with the Better Auth organization plugin
- `docs/specs/order-intake.md`
