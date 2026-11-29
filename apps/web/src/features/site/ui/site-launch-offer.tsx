import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getSitePlanText } from "./site-plan-text";

/** The launch offer as a pill above the hero: the first thing a visitor reads, linking to the price. */
export async function SiteLaunchOfferPill() {
  const [t, plan] = await Promise.all([getTranslations("site.hero"), getSitePlanText()]);
  return (
    <a
      href="#price"
      className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
    >
      <Sparkles aria-hidden className="size-4" />
      {t("offer", { firstYear: plan.firstYear })}
    </a>
  );
}

/** The launch offer at the top of the price card: the big number and what it is off. */
export async function SiteLaunchOfferCard() {
  const [t, plan] = await Promise.all([getTranslations("site.price.offer"), getSitePlanText()]);
  return (
    <div className="grid gap-1 rounded-xl bg-primary p-5 text-primary-foreground shadow-md">
      <span className="flex items-center gap-2 text-sm font-medium">
        <Sparkles aria-hidden className="size-4" />
        {t("label")}
      </span>
      <span className="font-serif text-4xl tabular-nums">
        {t("amount", { firstYear: plan.firstYear })}
      </span>
      <span className="text-pretty">{t("text")}</span>
    </div>
  );
}
