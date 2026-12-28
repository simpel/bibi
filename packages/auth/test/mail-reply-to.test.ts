import { afterAll, describe, expect, it, vi } from "vitest";

// `getEnv` caches on first read, so the address is set before any import runs.
vi.hoisted(() => {
  process.env.SUPPORT_EMAIL = "support@bibi.test";
});

import { sendAuthMail } from "../src/mail";
import { installFakeMail, uninstallFakeMail } from "./fake-mail";

const outbox = installFakeMail();
afterAll(() => uninstallFakeMail());

const mail = { to: "user@example.test", subject: "Hello", text: "Hello" };

describe("reply-to of Bibi's own mails", () => {
  it("is SUPPORT_EMAIL by default", async () => {
    await sendAuthMail(mail);
    expect(outbox.at(-1)?.replyTo).toBe("support@bibi.test");
  });

  it("keeps an explicit reply-to", async () => {
    await sendAuthMail({ ...mail, replyTo: "other@example.test" });
    expect(outbox.at(-1)?.replyTo).toBe("other@example.test");
  });
});
