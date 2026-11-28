import { afterEach, describe, expect, it } from "vitest";
import {
  createMemoryMailProvider,
  type QuoteMailInput,
  type QuoteMailKind,
  renderQuoteEmail,
  sendQuoteMail,
  setMailProvider,
} from "../src/index";

const KINDS: QuoteMailKind[] = ["sent", "reminder"];

const base: QuoteMailInput = {
  kind: "sent",
  locale: "en",
  to: "anna@example.com",
  brand: { name: "Kajen", phone: "031-123 45", email: "hello@kajen.test" },
  quote: {
    contactName: "Anna Lind",
    orderReference: 1042,
    orderTitle: "Board dinner",
    version: 2,
    validUntilLabel: "10 Dec 2026, 23:59",
    totalLabel: "12 500,00 kr",
  },
  quoteUrl: "https://bibi.test/quote/tok123",
};

describe("quote mail templates", () => {
  for (const locale of ["sv", "en"] as const) {
    for (const kind of KINDS) {
      it(`renders ${kind} in ${locale}`, () => {
        const { to: _to, ...input } = base;
        const mail = renderQuoteEmail({ ...input, kind, locale });
        expect(mail.subject).toContain("Kajen");
        for (const body of [mail.html, mail.text]) {
          expect(body).toContain(base.quoteUrl);
          expect(body).toContain("Anna Lind");
          expect(body).toContain("#1042");
          expect(body).toContain("Board dinner");
          expect(body).toContain("12 500,00 kr");
          expect(body).toContain("10 Dec 2026, 23:59");
          expect(body).toContain("hello@kajen.test");
        }
      });
    }
  }

  it("uses the requested subject and language", () => {
    const { to: _to, ...input } = base;
    expect(renderQuoteEmail({ ...input }).subject).toBe("Quote from Kajen");
    expect(renderQuoteEmail({ ...input, locale: "sv" }).subject).toBe("Offert från Kajen");
    expect(renderQuoteEmail({ ...input, kind: "reminder", locale: "sv" }).text).toContain(
      "giltig till 10 Dec 2026, 23:59",
    );
  });

  it("escapes HTML and applies the accent colour", () => {
    const { to: _to, ...input } = base;
    const mail = renderQuoteEmail({
      ...input,
      brand: { ...input.brand, name: "<b>K</b>", accentColor: "#8a1c3c" },
      quote: { ...input.quote, orderTitle: "<script>alert(1)</script>" },
    });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<b>K</b>");
    expect(mail.html).toContain("#8a1c3c");
  });

  describe("sendQuoteMail", () => {
    afterEach(() => setMailProvider({ provider: undefined }));

    it("sends the rendered mail with the organization as reply-to", async () => {
      const memory = createMemoryMailProvider();
      setMailProvider({ provider: memory.provider });
      const result = await sendQuoteMail(base);
      expect(result.ok).toBe(true);
      expect(memory.outbox[0]?.to).toBe("anna@example.com");
      expect(memory.outbox[0]?.subject).toBe("Quote from Kajen");
      expect(memory.outbox[0]?.replyTo).toBe("hello@kajen.test");
    });
  });
});
