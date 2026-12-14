"use client";

import { Button, Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@bibi/ui";
import { MenuIcon } from "lucide-react";
import type { ReactNode } from "react";

export type SiteMenuProps = {
  /** Texts prepared on the server: the client provider of this page carries no `site` messages. */
  labels: { menu: string; sections: string };
  links: { href: string; label: string }[];
  /** The session-aware buttons, rendered on the server. */
  actions: ReactNode;
};

/** The front page's navigation below `lg`: a menu button that opens the section links and the buttons in a sheet. */
export function SiteMenu({ labels, links, actions }: SiteMenuProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label={labels.menu}>
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="gap-6">
        <SheetTitle>{labels.menu}</SheetTitle>
        <nav aria-label={labels.sections}>
          <ul className="grid divide-y border-y">
            {links.map(({ href, label }) => (
              <li key={href}>
                <SheetClose asChild>
                  <a
                    href={href}
                    className="flex min-h-touch items-center py-3 text-body-lg text-fg hover:text-primary"
                  >
                    {label}
                  </a>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        {actions}
      </SheetContent>
    </Sheet>
  );
}
