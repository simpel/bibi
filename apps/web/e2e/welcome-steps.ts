import { expect, type Page } from "@playwright/test";

export type WelcomePageInput = { page: Page };

/**
 * `/welcome/new` (ADR 0062): names the organization and waits for a free address, taking the
 * suggestion when the name's slug is taken (several specs reuse names). Returns the slug.
 */
export async function nameOrganization({ page, name }: WelcomePageInput & { name: string }) {
  await page.getByRole("link", { name: "Skapa organisation" }).click();
  await expect(page).toHaveURL(/\/sv\/welcome\/new$/);
  await page.getByLabel("Namn").fill(name);
  const free = page.getByText(/är din$/);
  const suggestion = page.getByRole("button", { name: /^Använd \// });
  await expect(free.or(suggestion)).toBeVisible();
  if (await suggestion.isVisible()) await suggestion.click();
  await expect(free).toBeVisible();
  const slug = await page.getByLabel("Adress").inputValue();
  await page.getByRole("button", { name: "Skapa", exact: true }).click();
  return slug;
}

/** Profile, prefilled from the sign-up name (ADR 0061); working hours wait for the profile page. */
export async function completeProfile({ page, slug }: WelcomePageInput & { slug: string }) {
  await expect(page).toHaveURL(new RegExp(`/sv/${slug}/welcome/profile$`), { timeout: 15_000 });
  await page.getByLabel("Telefon").fill("+46 70 123 45 67");
  await page.getByRole("button", { name: "Fortsätt" }).click();
}

/** A 1x1 PNG, the smallest file the logo upload accepts. */
const LOGO_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * The About step requires every field and the logo. Fills them with test values; the phone and
 * the sign-up email may already be prefilled, so only empty inputs are written.
 */
export async function fillAboutStep({ page }: WelcomePageInput) {
  const fields = [
    ["Juridiskt namn", "E2E AB"],
    ["Organisationsnummer", "556000-0000"],
    ["Gatuadress", "Storgatan 1"],
    ["Postnummer", "411 01"],
    ["Ort", "Göteborg"],
    ["Webbplats", "https://example.test"],
    ["E-post", "info@example.test"],
    ["Telefon", "+46 70 123 45 67"],
  ] as const;
  for (const [label, value] of fields) {
    const input = page.getByLabel(label, { exact: true });
    if ((await input.inputValue()) === "" || label === "Telefon") await input.fill(value);
  }
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: LOGO_PNG,
  });
  await expect(page.getByRole("button", { name: "Byt bild" })).toBeVisible({ timeout: 15_000 });
}
