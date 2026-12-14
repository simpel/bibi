import { getEnv } from "@bibi/config";
import type { Locale } from "@bibi/i18n";
import { getCatalog } from "@bibi/i18n";
import { MAIL_COLORS as C, MAIL_FONT_BODY, MAIL_FONT_HEADING } from "./tokens";

export function escapeHtml({ value }: { value: string }): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Optional white-label for guest-facing mail: the venue's logo and an already contrast-checked accent. */
export type EmailBranding = {
  name?: string;
  logoUrl?: string | null;
  accentColor?: string | null;
  poweredBy?: string;
};

const DEFAULT_ACCENT = C.primary;

/** Returns the accent when it is a plain `#rrggbb`, else the Bibi default (never injects CSS). */
export function resolveAccent({ accentColor }: { accentColor?: string | null }): string {
  return accentColor && /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : DEFAULT_ACCENT;
}

function resolveLogoUrl({ logoUrl }: { logoUrl?: string | null }): string | undefined {
  return logoUrl && /^https?:\/\//i.test(logoUrl) ? logoUrl : undefined;
}

export type EmailLayoutInput = {
  contentHtml: string;
  branding?: EmailBranding;
  locale?: Locale;
  preheader?: string;
};

/**
 * Common HTML email shell for all Bibi emails.
 *
 * Follows the Bibi design system: flat, generous spacing, Source Serif 4 for the title only,
 * Schibsted Grotesk for everything else, one primary button. Values come from `./tokens`.
 */
export function renderEmailLayout({
  contentHtml,
  branding,
  locale = "sv",
  preheader,
}: EmailLayoutInput): string {
  const env = getEnv();
  const webUrl = env.WEB_ORIGIN.replace(/\/+$/, "");
  const brandLogo = resolveLogoUrl({ logoUrl: branding?.logoUrl });
  const logoUrl = brandLogo ?? `${webUrl}/wordmark.png`;
  const logoAlt = brandLogo ? (branding?.name ?? "") : "Bibi";
  const homeUrl = `${webUrl}/${locale}`;
  const accent = resolveAccent({ accentColor: branding?.accentColor });
  const catalog = getCatalog({ locale }) as unknown as {
    email?: { common?: Record<string, string> };
  };
  const common = catalog.email?.common ?? {};
  const automatedNotice =
    common.automatedNotice ??
    (locale === "en"
      ? "This is an automated message from Bibi."
      : "Detta är ett automatiskt meddelande från Bibi.");

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bibi</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td, p, a, span { font-family: 'Segoe UI', Helvetica, Arial, sans-serif !important; }
    h1, h2, h3 { font-family: Georgia, 'Times New Roman', serif !important; font-weight: normal !important; }
  </style>
  <![endif]-->
  <!--[if !mso]><!-->
  <style type="text/css">
    @import url("https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400&family=Schibsted+Grotesk:wght@400;500;600&display=swap");
  </style>
  <!--<![endif]-->
  <style type="text/css">
    body {
      margin: 0;
      padding: 0;
      background-color: ${C.bg};
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    td {
      padding: 0;
    }
    img {
      border: 0;
      height: auto;
      line-height: 100%;
      text-decoration: none;
      display: block;
    }
    a {
      color: ${accent};
      text-decoration: underline;
    }
  </style>
</head>
<body bgcolor="${C.bg}" style="margin: 0; padding: 0; background-color: ${C.bg}; font-family: ${MAIL_FONT_BODY}; color: ${C.fg};">
  ${
    preheader
      ? `<div style="display: none; max-height: 0px; overflow: hidden; mso-hide: all;">${escapeHtml({ value: preheader })}</div>`
      : ""
  }
  <table role="presentation" width="100%" bgcolor="${C.bg}" border="0" cellspacing="0" cellpadding="0" style="background-color: ${C.bg};${branding ? ` border-top: 4px solid ${accent};` : ""}">
    <tr>
      <td align="center" style="padding: 48px 20px 56px 20px;">
        <!--[if (gte mso 9)|(IE)]>
        <table width="560" align="center" border="0" cellspacing="0" cellpadding="0">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; text-align: left;">
          <!-- Header with Logo up to the left (rendered once per email) -->
          <tr>
            <td align="left" style="padding-bottom: 40px;">
              <a href="${homeUrl}" target="_blank" style="display: inline-block; text-decoration: none;">
                <img src="${escapeHtml({ value: logoUrl })}" alt="${escapeHtml({ value: logoAlt })}" ${brandLogo ? 'height="48"' : 'width="72" height="48"'} border="0" style="${brandLogo ? "max-width: 200px; max-height: 48px; width: auto;" : "width: 72px; max-width: 72px;"} height: 48px; display: block; border: 0;" />
              </a>
            </td>
          </tr>
          <!-- Main Content Area (Option A: Full Bleed seamless canvas) -->
          <tr>
            <td align="left" style="padding-bottom: 40px;">
              ${contentHtml}
            </td>
          </tr>
          <!-- Footer (clean automated notice, no duplicate logo) -->
          <tr>
            <td align="left" style="border-top: 1px solid ${C.borderSubtle}; padding-top: 24px; color: ${C.fgMuted}; font-size: 13px; line-height: 20px;">
              <p style="margin: 0; color: ${C.fgMuted}; font-size: 12px; line-height: 18px;">
                ${escapeHtml({ value: automatedNotice })}${branding?.poweredBy ? ` ${escapeHtml({ value: branding.poweredBy })}` : ""}
              </p>
            </td>
          </tr>
        </table>
        <!--[if (gte mso 9)|(IE)]>
        </td>
        </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export type RenderButtonInput = {
  href: string;
  label: string;
  accentColor?: string | null;
};

/** Primary action button matching Bibi design tokens (Nordic Spruce ${C.primary}, linen ivory text). */
export function renderButton({ href, label, accentColor }: RenderButtonInput): string {
  const accent = resolveAccent({ accentColor });
  const textColor = C.primaryForeground;
  return `
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 32px 0 28px 0;">
  <tr>
    <td align="center" bgcolor="${accent}" style="border-radius: 6px; background-color: ${accent}; padding: 14px 28px;">
      <a href="${escapeHtml({ value: href })}" target="_blank" style="display: inline-block; font-family: ${MAIL_FONT_BODY}; font-size: 15px; font-weight: 500; color: ${textColor}; text-decoration: none; border-radius: 6px; letter-spacing: 0.01em;">
        ${escapeHtml({ value: label })}
      </a>
    </td>
  </tr>
</table>`;
}

export type RenderCodeBlockInput = {
  code: string;
  label?: string;
  caption?: string;
};

/** Clear design language for invite codes (tracked numerals in clean container). */
export function renderCodeBlock({ code, label, caption }: RenderCodeBlockInput): string {
  return `
<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" bgcolor="${C.bgSubtle}" style="margin: 28px 0; background-color: ${C.bgSubtle}; border: 1px solid ${C.borderSubtle}; border-radius: 8px;">
  <tr>
    <td align="center" bgcolor="${C.bgSubtle}" style="padding: 20px 24px;">
      ${
        label
          ? `<div style="font-family: ${MAIL_FONT_BODY}; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: ${C.fgMuted}; margin-bottom: 8px;">${escapeHtml({ value: label })}</div>`
          : ""
      }
      <div style="font-family: ${MAIL_FONT_BODY}; font-size: 28px; font-weight: 600; letter-spacing: 0.22em; color: ${C.fg}; text-indent: 0.22em; line-height: 1.2;">
        ${escapeHtml({ value: code })}
      </div>
      ${
        caption
          ? `<div style="font-family: ${MAIL_FONT_BODY}; font-size: 13px; color: ${C.fgMuted}; margin-top: 10px; line-height: 18px;">${escapeHtml({ value: caption })}</div>`
          : ""
      }
    </td>
  </tr>
</table>`;
}

export type RenderFallbackLinkInput = {
  url: string;
  label: string;
};

/** Muted fallback URL link when email client buttons cannot be clicked. */
export function renderFallbackLink({ url, label }: RenderFallbackLinkInput): string {
  return `
<div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid ${C.borderSubtle};">
  <p style="font-family: ${MAIL_FONT_BODY}; font-size: 12px; line-height: 18px; color: ${C.fgMuted}; margin: 0 0 6px 0;">
    ${escapeHtml({ value: label })}
  </p>
  <p style="margin: 0; word-break: break-all; line-height: 18px;">
    <a href="${escapeHtml({ value: url })}" style="font-family: ${MAIL_FONT_BODY}; font-size: 12px; color: ${C.primary}; text-decoration: underline;">
      ${escapeHtml({ value: url })}
    </a>
  </p>
</div>`;
}

export function renderHeading({ text }: { text: string }): string {
  return `<h1 style="font-family: ${MAIL_FONT_HEADING}; font-size: 26px; font-weight: 400; line-height: 1.25; color: ${C.fg}; letter-spacing: -0.01em; margin: 0 0 20px 0;">${escapeHtml({ value: text })}</h1>`;
}

export type RenderParagraphInput = { text: string; muted?: boolean };

export function renderParagraph({ text, muted = false }: RenderParagraphInput): string {
  return `<p style="font-family: ${MAIL_FONT_BODY}; font-size: 15px; line-height: 24px; color: ${muted ? C.fgMuted : C.fg}; margin: 0 0 16px 0;">${escapeHtml({ value: text })}</p>`;
}
