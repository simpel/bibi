import { expect, type Page } from "@playwright/test";
import { TOURS } from "../src/components/tour/tour-defs";
import { gotoApp } from "./goto-app";
import { openMagicLink } from "./mailbox";
import { completeProfile, fillAboutStep, nameOrganization } from "./welcome-steps";

export type Credentials = { name: string; email: string };

export function uniqueCredentials(): Credentials {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return { name: "E2E Tester", email: `e2e-${stamp}@example.com` };
}

export type PageInput = { page: Page };

/** Sign up with name and email, then open the mailed link; a new user has no organization yet. */
export async function signUp({ page, credentials }: PageInput & { credentials: Credentials }) {
  await page.goto("/");
  await page.getByRole("link", { name: "Testa gratis" }).first().click();
  await expect(page).toHaveURL(/\/sv\/sign-up/);
  await page.getByLabel("Namn").fill(credentials.name);
  await page.getByLabel("E-post").fill(credentials.email);
  const sentAfter = new Date(Date.now() - 1000);
  await page.getByRole("button", { name: "Skapa konto" }).click();
  await expect(
    page.getByText(`Vi har skickat en inloggningslänk till ${credentials.email}.`),
  ).toBeVisible();
  await openMagicLink({ page, email: credentials.email, sentAfter });
  // The link creates the account and session before redirecting; slow under load.
  await expect(page).toHaveURL(/\/sv\/welcome$/, { timeout: 15_000 });
}

/** Signs in from the login page with a mailed link. */
export async function signIn({ page, email }: PageInput & { email: string }) {
  await page.getByLabel("E-post").fill(email);
  const sentAfter = new Date(Date.now() - 1000);
  await page.getByRole("button", { name: "Skicka inloggningslänk" }).click();
  await expect(page.getByText(`Vi har skickat en inloggningslänk till ${email}.`)).toBeVisible();
  await openMagicLink({ page, email, sentAfter });
}

/**
 * Creates an organization through the welcome flow (ADR 0061): name, profile, the organization
 * step without a first venue, then "Skip for now" on the kind step, so the steps that follow
 * start from the empty venue list.
 */
export async function createOrganization({ page, name }: PageInput & { name: string }) {
  const slug = await nameOrganization({ page, name });
  await completeProfile({ page, slug });
  await expect(page).toHaveURL(new RegExp(`/sv/${slug}/welcome/setup/organization$`));
  await fillAboutStep({ page });
  await page.getByLabel("Den här adressen är också vår första anläggning").uncheck();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await expect(page).toHaveURL(new RegExp(`/sv/${slug}/welcome/setup/kind$`));
  await page.getByRole("button", { name: "Hoppa över just nu" }).click();
  await expect(page).toHaveURL(new RegExp(`/sv/${slug}/pipeline$`));
  await hideSetupChecklist({ page });
  await gotoApp({ page, path: "/venues" });
  await expect(page.getByText("Inga anläggningar ännu.")).toBeVisible();
}

export async function createVenue({
  page,
  name,
  city,
}: PageInput & { name: string; city: string }) {
  // Create is a step page (/new/venue): name, address, then contact details.
  await page.getByRole("link", { name: "Skapa anläggning" }).first().click();
  await page.getByLabel("Namn").fill(name);
  await page.getByRole("button", { name: "Nästa" }).click();
  await page.getByLabel("Ort").fill(city);
  await page.getByRole("button", { name: "Nästa" }).click();
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  await gotoApp({ page, path: "/venues" });
  await expect(page.getByRole("link", { name })).toBeVisible();
}

/** Creates an item type with the "Tillgänglighet" section and one number field on its page. */
export async function createItemType({
  page,
  name,
  numberField,
}: PageInput & { name: string; numberField: string }) {
  await gotoApp({ page, path: "/admin/types" });
  // Create is a step page (/new/type): base and name, then capabilities; it opens the new type.
  await page.getByRole("link", { name: "Skapa typ" }).first().click();
  await page.getByLabel("Namn").fill(name);
  await page.getByRole("button", { name: "Nästa" }).click();
  await page.getByRole("switch", { name: "Tillgänglighet" }).click();
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Lägg till fält" }).click();
  await page.getByRole("dialog").getByLabel("Namn").fill(numberField);
  await page.getByRole("dialog").getByLabel("Värdetyp").click();
  await page.getByRole("option", { name: "Tal" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Spara" }).click();
  await expect(page.getByRole("cell", { name: numberField })).toBeVisible();
}

/**
 * Creates an item of the organization's only item type (with its number field) at a venue, from
 * the catalog. With one type the wizard leaves out the type select and takes that type.
 */
export async function addItem({
  page,
  name,
  numberField,
  value,
  venue,
}: PageInput & { name: string; numberField: string; value: string; venue: string }) {
  await gotoApp({ page, path: "/items" });
  await page.getByRole("link", { name: "Skapa artikel" }).first().click();
  await page.getByRole("button", { name: "Nästa" }).click();
  await page.getByLabel("Namn").fill(name);
  await page.getByLabel(numberField).fill(value);
  await page.getByLabel("Anläggning").click();
  await page.getByRole("option", { name: venue }).click();
  // A click while the select is still closing lands on its overlay instead of the button.
  await expect(page.getByRole("listbox")).toBeHidden();
  const next = page.getByRole("button", { name: "Nästa" });
  if (await next.isVisible()) await next.click();
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page.getByRole("link", { name })).toBeVisible();
}

export const PANEL = '[data-slot="assistant-home"]';

/** Sign up + organization in one go; the user ends on the (empty) venue list. */
export async function signUpWithOrganization({ page, name }: PageInput & { name: string }) {
  await signUp({ page, credentials: uniqueCredentials() });
  await createOrganization({ page, name });
  await dismissTours({ page });
}

/**
 * Page tours start by themselves the first time a user opens a page and dim it, which blocks
 * clicks; closing one stores `help.dismissed.<hint>`, so the tests store all of them up front.
 */
export async function dismissTours({ page }: PageInput) {
  for (const { hint } of Object.values(TOURS)) {
    const response = await page.request.put(`/api/v1/user-preferences/help.dismissed.${hint}`, {
      data: { value: true },
    });
    expect(response.ok(), `dismiss ${hint}: ${response.status()}`).toBe(true);
  }
}

/**
 * The setup checklist floats over the bottom right of every app page and covers the buttons
 * there (wizard footers, approval cards); hiding it is per member, so the tests hide it up front.
 */
export async function hideSetupChecklist({ page }: PageInput) {
  const response = await page.request.post("/api/v1/setup-checklist/hidden", {
    data: { hidden: true },
  });
  expect(response.ok(), `hide setup checklist: ${response.status()}`).toBe(true);
}

/** Opens the assistant on `/assistant` (ADR 0110). */
export async function openAssistant({ page }: PageInput) {
  await gotoApp({ page, path: "/assistant" });
  await expect(page.locator(PANEL)).toBeVisible();
}

/** Types into the assistant's message box and sends with Enter. */
export async function sendChat({ page, text }: PageInput & { text: string }) {
  const box = page
    .locator(PANEL)
    .getByRole("textbox", { name: "Fråga något eller be om hjälp..." });
  await box.fill(text);
  await box.press("Enter");
}

/** Venues of the signed-in user's organization, read through the REST API (session cookie). */
export async function listVenueNames({ page }: PageInput): Promise<string[]> {
  const response = await page.request.get("/api/v1/venues");
  expect(response.ok()).toBe(true);
  const body = (await response.json()) as { items: { name: string }[] };
  return body.items.map((venue) => venue.name);
}
