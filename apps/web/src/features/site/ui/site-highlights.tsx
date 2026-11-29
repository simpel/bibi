import { ChefHat, Route, Wallet } from "lucide-react";
import { getTranslations } from "next-intl/server";

const HIGHLIGHTS = [
  { key: "visit", Icon: Route },
  { key: "money", Icon: Wallet },
  { key: "kitchen", Icon: ChefHat },
] as const;

/** The hero's three main promises: the whole visit, the money, the kitchen. */
export async function SiteHighlights() {
  const t = await getTranslations("site.highlights");
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {HIGHLIGHTS.map(({ key, Icon }) => (
        <li key={key} className="grid content-start gap-3 rounded-2xl border bg-card p-6 shadow-sm">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Icon aria-hidden className="size-5" />
          </span>
          <h2 className="text-balance font-serif text-2xl">{t(`${key}.title`)}</h2>
          <p className="text-pretty text-muted-foreground">{t(`${key}.body`)}</p>
        </li>
      ))}
    </ul>
  );
}
