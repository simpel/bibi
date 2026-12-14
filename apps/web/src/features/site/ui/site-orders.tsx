import { PageContainer } from "@bibi/ui";
import { type LucideIcon, ReceiptTextIcon, Undo2Icon, WalletIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SiteScreenshot } from "./site-screenshot";
import { SiteSectionHeading } from "./site-section-heading";

const POINTS: { id: "accounting" | "accounts" | "refunds"; icon: LucideIcon }[] = [
  { id: "accounting", icon: ReceiptTextIcon },
  { id: "accounts", icon: WalletIcon },
  { id: "refunds", icon: Undo2Icon },
];

export type SiteOrdersProps = { locale: string };

/** Orders and payment: text with three facts, each with its icon, on the left; the order page wide on the right. */
export async function SiteOrders({ locale }: SiteOrdersProps) {
  const t = await getTranslations("site.orders");
  return (
    <section id="orders" aria-labelledby="orders-title" className="scroll-mt-6 border-t">
      <PageContainer className="grid items-start gap-10 py-16 md:py-24 lg:grid-cols-5 lg:gap-12">
        <div className="grid gap-6 lg:col-span-2">
          <SiteSectionHeading id="orders-title" label={t("label")} title={t("title")} />
          <p className="text-pretty text-body-lg text-fg-muted">{t("body")}</p>
          <ul className="grid gap-5">
            {POINTS.map(({ id, icon: Icon }) => (
              <li key={id} className="grid grid-cols-[auto_1fr] items-start gap-4">
                <span className="grid size-10 place-items-center rounded-md bg-subtle text-fg">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="grid gap-0.5">
                  <span className="text-subheading">{t(`points.${id}.term`)}</span>
                  <span className="text-pretty text-fg-muted">{t(`points.${id}.text`)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <SiteScreenshot
          shot="order"
          locale={locale}
          alt={t("alt")}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="aspect-square object-cover object-left-top md:aspect-auto lg:col-span-3"
        />
      </PageContainer>
    </section>
  );
}
