---
title: Mail and files
description: Outbound and inbound email through MailProvider, and file upload and download through StorageProvider.
sidebar:
  order: 42
---

- `@bibi/mail` is the only package that talks to nodemailer or Resend. Callers use `sendMail`, which validates, sends through `getMailProvider()` and logs `mail.sent` or `mail.failed` (never the body).
- Adapters: `smtp` (default, Mailpit locally, no inbound) and `resend`, chosen by `MAIL_PROVIDER`. Inbound mail exists only on Resend, through a Svix-signed `email.received` webhook.
- `@bibi/storage` is the only package that talks to S3 or the disk store. Adapters: `disk` (default) and `s3`, chosen by `STORAGE_DRIVER`.
- Core cannot depend on either package. Apps inject them as ports at startup (`setReservationMailer`, `setQuoteMailer`, `setFileStore`).

## Outbound mail

```mermaid
sequenceDiagram
  participant Op as "Core operation"
  participant Port as "Mailer port (injected)"
  participant Tpl as "@bibi/mail send*Mail"
  participant SM as "sendMail"
  participant P as "MailProvider (smtp or resend)"
  Op->>Op: commit the change
  Op->>Port: mailer({ kind, to, ... }) after commit
  Port->>Tpl: sendReservationMail or sendQuoteMail
  Tpl->>Tpl: render subject, html, text
  Tpl->>SM: sendMail({ kind, to, subject, text, html })
  SM->>SM: validate with MailMessageSchema
  SM->>P: provider.send({ message })
  P-->>SM: Result of SentMail
  SM->>SM: log mail.sent or mail.failed (masked recipient)
  SM-->>Op: Result (a failed send never fails the booking)
```

1. Reservation and quote mails are sent from core after the commit through ports (`packages/core/src/features/reservation/mail-port.ts`, `.../quote/mail-port.ts`). `mailGuest` in `packages/core/src/features/reservation/mail-message.ts` sends nothing when there is no mailer, no email or the booker was erased, and logs a failed send instead of failing the booking.
2. The ports are set to `sendReservationMail` and `sendQuoteMail` in `apps/web/src/server/operations.ts` (`ensureOperations`) and in `apps/worker/src/main.ts`, so web and worker mail the same way.
3. `packages/mail/src/send-reservation-mail.ts` renders the template and calls `sendMail` with `kind: "reservation.<kind>"` and the restaurant's email as `replyTo`.
4. `packages/mail/src/send-mail.ts` validates with `MailMessageSchema`, resolves the adapter through `get-mail-provider.ts` and returns a `Result`.
5. Auth mails (Better Auth callbacks) go through `sendAuthMail` in `packages/auth/src/mail.ts`, which calls `sendMail` and rethrows a failed `AppError`.

## Inbound mail (Resend)

```mermaid
sequenceDiagram
  participant R as "Resend"
  participant W as "POST /api/webhooks/resend"
  participant H as "createInboundWebhookHandler"
  participant MP as "MailProvider (resend)"
  participant C as "core deliverInboundEmail"
  R->>W: email.received (Svix-signed, metadata only)
  W->>H: handler(request) in withRequestLogging surface=webhook
  H->>MP: parseInbound({ headers, body })
  MP-->>H: 401 on bad signature, null if not received mail
  H->>MP: fetchInbound({ providerEmailId })
  MP->>R: GET /emails/receiving/id
  R-->>MP: body, recipients, attachment metadata
  MP-->>H: content (503 on provider trouble so Resend retries)
  H->>C: deliverInboundEmail({ mail, domain })
  C->>C: resolve order-ID@domain to the order, else slug@domain to the organization inbox
  C->>C: store EMAIL InboundMessage as SYSTEM (inboundMessage.receive)
  C-->>H: status
  H-->>R: 200 (unknown address answers 200, redelivery stored once)
```

1. `apps/web/src/app/api/webhooks/resend/route.ts` exports `POST` from `createInboundWebhookHandler()`; no session.
2. `packages/mail/src/inbound/create-inbound-webhook-handler.ts` answers 503 when `MAIL_INBOUND_DOMAIN` is unset, then runs parse, fetch, deliver. A non-received-mail event answers `200 ignored`.
3. The Resend adapter (`packages/mail/src/resend/`) verifies the Svix signature with `RESEND_WEBHOOK_SECRET` (5 minute tolerance) and fetches the content by `providerEmailId`. The SMTP adapter has no inbound (`UNAVAILABLE`).
4. Core (`@bibi/core/inbound-mail`) resolves the recipient address and stores the mail as an `InboundMessage` (ADR 0085).

## Files: upload and download

```mermaid
sequenceDiagram
  participant B as "Browser"
  participant A as "uploadFileAction (server action)"
  participant Op as "core file.upload"
  participant S as "StorageProvider (disk or s3)"
  participant G as "GET /api/files/key"
  B->>B: pick file, check type and size, read as base64
  B->>A: uploadFileAction({ contentType, base64 })
  A->>Op: runOperation(uploadFile)
  Op->>Op: decode image, key = userId/cuid
  Op->>S: put({ key, body, contentType }) after commit
  S-->>Op: ok
  Op-->>B: { key }
  B->>G: GET /api/files/key (session cookie)
  G->>Op: runOperation(getFile)
  Op->>Op: key owned by caller, or member photo, or visible record image
  Op->>S: get({ key })
  S-->>G: body, contentType
  G-->>B: bytes (private cache, nosniff)
```

1. `apps/web/src/features/file/use-file-upload.ts` checks type and size on the client (`FILE_CONTENT_TYPES`, `MAX_FILE_BYTES`) and calls `uploadFileAction` in `apps/web/src/features/file/actions.ts`.
2. `file.upload` (`packages/core/src/features/file/operations.ts`, permission `self:write`) accepts png, jpeg or webp up to 2 MB as base64, returns a key `<userId>/<cuid>` and writes to the store in the `external` step, after the commit. The audit row holds key, type and size, never bytes.
3. The store is the `FileStore` port (`packages/core/src/features/file/file-store.ts`), set in `ensureOperations` with `setFileStore({ store: getStorage() })`.
4. `apps/web/src/app/api/files/[...key]/route.ts` delegates to `apps/web/src/server/file-response.ts`, which runs `file.get`. Access is by key ownership (own prefix, a colleague's member photo, or an item or order-template image the caller may view), never by URL. Missing or foreign keys are 404, no session is 401.
5. Adapters: `disk` writes under `STORAGE_DISK_DIR` with a `<key>.meta.json` sidecar for the content type. `s3` is S3-compatible and path-style (`packages/storage/src/s3/`). Failures return `UNAVAILABLE` and log `storage.failed`.

## Related

- ADR 0012 – Email provider
- ADR 0063 – File storage
- ADR 0085 – Inbound messages from any channel
- ADR 0058 – External effects run after the commit
- `packages/mail/CLAUDE.md`, `packages/storage/CLAUDE.md`
