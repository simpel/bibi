import { expect, test } from "@playwright/test";
import { gotoApp } from "./goto-app";
import { createItemType, signUpWithOrganization } from "./steps";

const SETTINGS = "/admin/pipeline";
const ITEM_STATES = /\/sv\/[^/]+\/admin\/pipeline(#item-states)?$/;

async function createStatus({
  page,
  name,
  flag,
}: {
  page: import("@playwright/test").Page;
  name: string;
  flag?: string;
}) {
  await gotoApp({ page, path: SETTINGS });
  await page.getByRole("link", { name: "Skapa bokningsstatus" }).first().click();
  await expect(page).toHaveURL(/\/sv\/[^/]+\/new\/order-status$/);
  // A new status is a name and a colour; its flags are set on its update page.
  await page.getByLabel("Namn").fill(name);
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline$/, { timeout: 15_000 });
  await expect(page.getByRole("cell", { name }).first()).toBeVisible();
  if (!flag) return;
  await editStatus({ page, row: name });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline\/[^/]+\/update$/);
  await page.getByRole("checkbox", { name: flag }).click();
  await saveStatusForm({ page });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline$/, { timeout: 15_000 });
}

/** The status form's own Save; the gate sections below it each have one too. */
async function saveStatusForm({ page }: { page: import("@playwright/test").Page }) {
  await page.getByRole("button", { name: "Spara", exact: true }).first().click();
}

async function rowAction({
  page,
  row,
  item,
}: {
  page: import("@playwright/test").Page;
  row: string;
  item: string;
}) {
  await page
    .getByRole("row", { name: new RegExp(`^${row}`) })
    .getByRole("button", { name: "Åtgärder" })
    .click();
  await page.getByRole("menuitem", { name: item }).click();
}

/** Edit is the status row's own icon button, beside its menu. */
async function editStatus({ page, row }: { page: import("@playwright/test").Page; row: string }) {
  await page
    .getByRole("row", { name: new RegExp(`^${row}`) })
    .getByRole("button", { name: "Redigera bokningsstatus" })
    .click();
}

test("an admin edits statuses and the grid on step pages", async ({ page }) => {
  await signUpWithOrganization({ page, name: "Pipeline AB" });
  await createItemType({ page, name: "Conference room", numberField: "Max guests" });

  // A new organization already has the default statuses (Lead, Confirmed, Completed, Lost).
  await createStatus({ page, name: "Cancelled", flag: "Avslutar bokningen" });
  await createStatus({ page, name: "Booked" });
  await createStatus({ page, name: "Spare" });

  await editStatus({ page, row: "Booked" });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline\/[^/]+\/update$/);
  await page.getByLabel("Namn").fill("Reserved");
  await saveStatusForm({ page });
  await expect(page.getByRole("cell", { name: "Reserved" }).first()).toBeVisible();

  await rowAction({ page, row: "Spare", item: "Flytta vänster" });
  await expect(page.getByText("Ordningen har sparats.")).toBeVisible();

  await expect(page.getByRole("heading", { name: "Statusrutnät" })).toBeVisible();
  await expect(page.getByText("Släpper alla rader").first()).toBeVisible();
  // The grid re-renders after the reorder (router.refresh). Wait for the new order to show, so no
  // later refresh can close the select mid-click, then reopen it until its options show.
  await expect
    .poll(async () =>
      (await page.getByRole("combobox").evaluateAll((els) => els.map((el) => el.ariaLabel ?? "")))
        .filter((label) => /^(Spare|Reserved): /.test(label))
        .map((label) => label.split(":")[0]),
    )
    .toEqual(["Spare", "Reserved"]);
  await page.waitForLoadState("networkidle");
  const cell = page.getByRole("combobox", { name: "Reserved: Conference room" });
  const active = page.getByRole("option", { name: "Active" });
  // Open and pick inside one retried block: a late re-render can close the select between the
  // visibility check and the click.
  await expect(async () => {
    if (!(await active.isVisible())) await cell.click({ timeout: 2_000 });
    await active.click({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  await expect(
    page.getByText(
      "När en bokning går in i Reserved flyttas rader av Conference room till Active.",
    ),
  ).toBeVisible();

  // A status is archived only in the danger area at the bottom of its own page.
  await editStatus({ page, row: "Spare" });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline\/[^/]+\/update$/);
  await page.getByRole("button", { name: "Arkivera bokningsstatus" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Arkivera bokningsstatus" }).click();
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/pipeline$/);
  await expect(page.getByRole("cell", { name: "Spare" })).toHaveCount(0);
});

test("an admin edits item states on step pages", async ({ page }) => {
  await signUpWithOrganization({ page, name: "States AB" });
  await createItemType({ page, name: "Conference room", numberField: "Max guests" });

  // Item states are a section of the pipeline page; the old address opens it there.
  await gotoApp({ page, path: "/admin/item-states" });
  await expect(page).toHaveURL(ITEM_STATES);
  await expect(page.getByRole("heading", { name: "Artikelstatusar", level: 2 })).toBeVisible();
  // A fresh load: the client router keeps the redirect's anchored URL and would add the anchor
  // again on the next push to the section (production builds only).
  await gotoApp({ page, path: SETTINGS });
  await expect(page.getByRole("cell", { name: "Active" }).first()).toBeVisible();

  await page.getByRole("button", { name: "Skapa status", exact: true }).click();
  await page.getByRole("menuitem", { name: "Conference room" }).click();
  await expect(page).toHaveURL(/\/sv\/[^/]+\/new\/item-state\?type=/);
  await page.getByLabel("Namn").fill("Prebooked");
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page).toHaveURL(ITEM_STATES);
  await expect(page.getByRole("cell", { name: "Prebooked" }).first()).toBeVisible();

  await rowAction({ page, row: "Prebooked", item: "Redigera status" });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/item-states\/[^/]+\/update$/);
  await page.getByLabel("Namn").fill("Tentative");
  await page.getByRole("button", { name: "Spara" }).click();
  await expect(page.getByRole("cell", { name: "Tentative" }).first()).toBeVisible();

  await rowAction({ page, row: "Tentative", item: "Redigera övergångar" });
  // The transitions save on each change (one save convention); the dialog only closes.
  await page.getByRole("dialog").getByRole("checkbox", { name: "Active" }).click();
  await expect(page.getByText("Övergångarna har sparats")).toBeVisible();
  // The footer's Stäng; the corner X carries the same name.
  await page.getByRole("dialog").getByRole("button", { name: "Stäng" }).first().click();
  await expect(page.getByRole("row", { name: /^Tentative/ })).toContainText("Active");

  // A state is archived only in the danger area at the bottom of its own page.
  await rowAction({ page, row: "Tentative", item: "Redigera status" });
  await expect(page).toHaveURL(/\/sv\/[^/]+\/admin\/item-states\/[^/]+\/update$/);
  await page.getByRole("button", { name: "Arkivera status" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Arkivera status" }).click();
  await expect(page).toHaveURL(ITEM_STATES);
  await expect(page.getByRole("cell", { name: "Tentative" })).toHaveCount(0);
});
