import { PageContainer } from "@bibi/ui";
import { CalendarDays, Check, Handshake, Settings2, UtensilsCrossed, Wallet } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SiteSectionHeading } from "./site-section-heading";

/** Every other built feature, grouped. Keep in step with the support topics: only what is built. */
const GROUPS = [
  {
    key: "sales",
    Icon: Handshake,
    items: [
      "groups.sales.items.packages",
      "groups.sales.items.quotes",
      "groups.sales.items.holds",
      "groups.sales.items.boards",
      "groups.sales.items.tasks",
      "groups.sales.items.inbox",
      "groups.sales.items.versions",
    ],
  },
  {
    key: "money",
    Icon: Wallet,
    items: [
      "groups.money.items.accounting",
      "groups.money.items.swish",
      "groups.money.items.deposits",
      "groups.money.items.refunds",
      "groups.money.items.transfers",
      "groups.money.items.reference",
    ],
  },
  {
    key: "day",
    Icon: CalendarDays,
    items: [
      "groups.day.items.layouts",
      "groups.day.items.lists",
      "groups.day.items.runSheets",
      "groups.day.items.comments",
      "groups.day.items.follow",
      "groups.day.items.search",
    ],
  },
  {
    key: "restaurant",
    Icon: UtensilsCrossed,
    items: [
      "groups.restaurant.items.page",
      "groups.restaurant.items.manage",
      "groups.restaurant.items.phone",
      "groups.restaurant.items.walkIns",
      "groups.restaurant.items.noShows",
      "groups.restaurant.items.needs",
    ],
  },
  {
    key: "team",
    Icon: Settings2,
    items: [
      "groups.team.items.config",
      "groups.team.items.roles",
      "groups.team.items.hours",
      "groups.team.items.api",
      "groups.team.items.languages",
    ],
  },
] as const;

/** The closing feature list before the price: everything Bibi does beyond the four main sections. */
export async function SiteMore() {
  const t = await getTranslations("site.more");
  return (
    <section id="more" aria-labelledby="more-title" className="scroll-mt-24 border-t">
      <PageContainer className="grid gap-12 py-20 sm:py-28">
        <SiteSectionHeading
          id="more-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          lead={t("lead")}
        />
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {GROUPS.map(({ key, Icon, items }) => (
            <div key={key} className="grid content-start gap-4">
              <h3 className="flex items-center gap-3 font-serif text-xl">
                <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Icon aria-hidden className="size-4" />
                </span>
                {t(`groups.${key}.title`)}
              </h3>
              <ul className="grid gap-2.5 text-muted-foreground">
                {items.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                    <span className="text-pretty">{t(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
