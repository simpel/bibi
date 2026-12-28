import { getEnv } from "@bibi/config";
import { type SendMailInput, sendMail } from "@bibi/mail";

/**
 * Sends an auth mail through `@bibi/mail`. Better Auth callbacks and after-commit hooks report
 * failure by throwing, so a failed send rethrows the typed `AppError` (already logged as
 * `mail.failed`). These mails come from Bibi itself, so replies go to `SUPPORT_EMAIL` when it is set.
 */
export async function sendAuthMail({
  kind,
  to,
  subject,
  text,
  html,
  replyTo,
  attachments,
}: SendMailInput): Promise<void> {
  const result = await sendMail({
    kind,
    to,
    subject,
    text,
    html,
    replyTo: replyTo ?? getEnv().SUPPORT_EMAIL,
    attachments,
  });
  if (!result.ok) throw result.error;
}
