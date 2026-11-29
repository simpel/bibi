import { LayoutDashboard, ListChecks, MessagesSquare } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

/** Photos in `public/site/`, 1200 × 896. Decorative: the card's title says what they show. */
const HIGHLIGHTS = [
  { key: "overview", Icon: LayoutDashboard, photo: "/site/experience.webp" },
  { key: "lists", Icon: ListChecks, photo: "/site/kitchen.webp" },
  { key: "assistant", Icon: MessagesSquare, photo: "/site/money.webp" },
] as const;

/** The hero's three main promises: the overview, your own lists, the assistant. */
export async function SiteHighlights() {
  const t = await getTranslations("site.highlights");
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {HIGHLIGHTS.map(({ key, Icon, photo }, index) => (
        <li
          key={key}
          className="grid content-start overflow-hidden rounded-2xl border bg-card shadow-sm"
        >
          <Image
            src={photo}
            alt=""
            width={1200}
            height={896}
            sizes="(min-width: 768px) 33vw, 100vw"
            priority={index === 0}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="relative grid content-start gap-3 p-6 pt-9">
            <span className="absolute -top-6 left-6 grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md ring-4 ring-card">
              <Icon aria-hidden className="size-5" />
            </span>
            <h2 className="text-balance font-serif text-2xl">{t(`${key}.title`)}</h2>
            <p className="text-pretty text-muted-foreground">{t(`${key}.body`)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
