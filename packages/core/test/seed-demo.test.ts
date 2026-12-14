import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { describe, expect, it } from "vitest";
import { lindholmen } from "../src/seed/demo/data/lindholmen/lindholmen";
import { locauraAb } from "../src/seed/demo/data/locaura-ab/locaura-ab";
import { locauraInc } from "../src/seed/demo/data/locaura-inc/locaura-inc";
import { vingaleden } from "../src/seed/demo/data/vingaleden/vingaleden";
import { seedDemo } from "../src/seed/demo/seed-demo";
import { LINDHOLMEN_LINE_STATES } from "./seed-demo-lines";

/** Lindholmen's hand-written orders; the generated ones come after them (#488). */
const FIXTURES = 18;

/** Same data as the real demo, under unique slugs so parallel runs and dev data never clash. */
const testOrgs = ({ orgs = [lindholmen, vingaleden] } = {}) => {
  const suffix = createId().slice(0, 8);
  return orgs.map((org) => ({ ...org, slug: `${org.slug}-${suffix}` }));
};

// Each test seeds the full demo twice. One seed takes about 40 s alone and well over 90 s on CI,
// where all packages run in parallel, so the limit leaves a wide margin. A test that times out
// keeps seeding in the background and breaks the next one (its cleanup clears the throwaway
// integration key the next seed relies on), so a timeout here always shows up as two failures.
describe("seed:demo slices 1–5 (ADR 0025)", { timeout: 420_000 }, () => {
  it("creates both orgs with fixed-role members, passes its checks and is idempotent", async () => {
    const orgs = testOrgs();
    const first = await seedDemo({ orgs });
    if (!first.ok) throw first.error;
    const second = await seedDemo({ orgs });
    if (!second.ok) throw second.error;
    const db = getDb();
    for (const org of orgs) {
      expect(await db.organization.count({ where: { slug: org.slug } })).toBe(1);
    }
    const [lind, vinga] = second.value.organizations;
    expect(await db.member.count({ where: { organizationId: lind?.organizationId } })).toBe(8);
    const roles = await db.member.findMany({
      where: { organizationId: vinga?.organizationId },
      select: { role: true },
    });
    expect(roles.map((member) => member.role).sort()).toEqual([
      "admin",
      "manager",
      "member",
      "member",
    ]);
    const items = ({ organizationId }: { organizationId?: string }) =>
      db.item.count({ where: { organizationId, status: "ACTIVE" } });
    expect(await items({ organizationId: lind?.organizationId })).toBe(79);
    expect(await items({ organizationId: vinga?.organizationId })).toBe(9);
    const dinner = await db.item.findFirst({
      where: { organizationId: lind?.organizationId, name: "Three-course dinner" },
      include: {
        customisationGroups: { orderBy: { position: "asc" }, include: { options: true } },
      },
    });
    expect(dinner?.customisationGroups.map((group) => group.name)).toEqual([
      "Starter",
      "Main course",
      "Dessert",
    ]);
    expect(dinner?.customisationGroups.flatMap((group) => group.options)).toHaveLength(8);
    const ownBundle = await db.item.findFirst({
      where: { organizationId: lind?.organizationId, name: "Nordkust management team" },
      include: { customer: true },
    });
    expect(ownBundle?.customer?.name).toBe("Nordkust Logistik AB");
    const tour = await db.item.findFirst({
      where: { organizationId: vinga?.organizationId, name: "Lighthouse tour to Vinga" },
      include: { parts: { include: { part: true }, orderBy: { createdAt: "asc" } } },
    });
    expect(tour?.parts.map((part) => part.part.name).sort()).toEqual(["Jonna Sand", "RIB Snabben"]);
    const vinga220 = await db.setupLayout.findFirst({
      where: { organizationId: lind?.organizationId, capacity: 220, name: "Theatre" },
      include: { item: true },
    });
    expect(vinga220?.item).toMatchObject({ name: "Vinga (auditorium)", priceMinor: 450_000 });
    const allergens = await db.vocabulary.count({
      where: { organizationId: vinga?.organizationId, name: "Allergens" },
    });
    expect(allergens).toBe(0);
    const customers = ({ organizationId }: { organizationId?: string }) =>
      db.customer.count({ where: { organizationId } });
    expect(await customers({ organizationId: lind?.organizationId })).toBe(8);
    expect(await customers({ organizationId: vinga?.organizationId })).toBe(3);
    const nordkust = await db.customer.findFirst({
      where: { organizationId: lind?.organizationId, name: "Nordkust Logistik AB" },
      include: { contacts: { orderBy: { name: "asc" } }, priceLists: true },
    });
    expect(nordkust?.contacts.map((contact) => contact.name)).toEqual([
      "Fakturor Nordkust",
      "Karin Wallin",
    ]);
    expect(nordkust?.priceLists.map((list) => Number(list.discountPercent))).toEqual([15]);
    expect(await db.orderStatus.count({ where: { organizationId: lind?.organizationId } })).toBe(8);
    const orders = await db.order.findMany({
      where: { organizationId: lind?.organizationId },
      orderBy: { reference: "asc" },
    });
    // L1–L15 and the leads F2, F3 and F6 with their room lines (ADR 0044, 0052, 0059), then the
    // generated orders that fill the calendar (#488), seeded last.
    expect(orders).toHaveLength(lindholmen.orders.length);
    expect(orders.filter((order) => order.reference > FIXTURES).length).toBeGreaterThan(20);
    const johan = await db.member.findFirst({
      where: { organizationId: lind?.organizationId, user: { name: "Johan Ek" } },
    });
    expect(orders[0]).toMatchObject({ reference: 1, estimatedHeadcount: 40 });
    const main = await db.assignment.findFirst({
      where: { recordId: orders[0]?.id, responsibilityId: null },
      include: { followers: true },
    });
    expect(main?.assigneeId).toBe(johan?.userId);
    expect(main?.followers).toHaveLength(1);
    const lines = await db.line.findMany({
      where: { organizationId: lind?.organizationId, order: { reference: { lte: FIXTURES } } },
      include: { state: true },
      orderBy: [{ name: "asc" }, { state: { name: "asc" } }],
    });
    expect(lines.map((line) => [line.name, line.state?.name, line.stateOverridden])).toEqual(
      LINDHOLMEN_LINE_STATES,
    );
  });
  it("seeds the screenshot organizations with a published kitchen order, twice", async () => {
    const orgs = testOrgs({ orgs: [locauraInc, locauraAb] });
    const first = await seedDemo({ orgs });
    if (!first.ok) throw first.error;
    const second = await seedDemo({ orgs });
    if (!second.ok) throw second.error;
    const db = getDb();
    for (const [index, name] of ["Kitchen order", "Köksorder"].entries()) {
      const organizationId = second.value.organizations[index]?.organizationId;
      const versions = await db.runSheet.findMany({
        where: { organizationId, runSheetDefinition: { name } },
        select: { version: true, publishedAt: true, current: true, baseVersion: true },
        orderBy: { version: "asc" },
      });
      expect(versions.filter((row) => row.publishedAt)).toHaveLength(1);
      expect(versions.find((row) => row.current)?.baseVersion).toBe(1);
    }
  });
  it("re-seeds an organization that has occupancy rows", async () => {
    const orgs = testOrgs();
    const first = await seedDemo({ orgs });
    if (!first.ok) throw first.error;
    const db = getDb();
    const organizationId = first.value.organizations[0]?.organizationId;
    const item = await db.item.findFirst({ where: { organizationId } });
    if (!organizationId || !item) throw new Error("Seeded organization has no item");
    await db.occupancy.create({
      data: {
        organizationId,
        itemId: item.id,
        type: "MAINTENANCE",
        startsAt: new Date("2030-01-01T08:00:00Z"),
        endsAt: new Date("2030-01-01T10:00:00Z"),
      },
    });
    const second = await seedDemo({ orgs });
    if (!second.ok) throw second.error;
    expect(await db.occupancy.count({ where: { organizationId } })).toBe(0);
  });
});
