import { cn } from "../../lib/cn";

/** The floating panel of a dropdown or context menu. */
export const MENU_CONTENT_CLASS =
  "z-50 min-w-32 overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-popover data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/** One item of a dropdown or context menu; a destructive one is red. */
export const menuItemClass = ({ destructive }: { destructive?: boolean }) =>
  cn(
    "relative flex cursor-default select-none items-center gap-2 min-h-touch rounded-md px-2 py-1.5 text-body-sm outline-none transition-colors focus:bg-muted focus:text-fg md:min-h-9 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted",
    destructive &&
      "text-danger-fg focus:bg-danger-subtle focus:text-danger-fg [&_svg]:text-danger-fg",
  );

/** The rule between groups of items. */
export const MENU_SEPARATOR_CLASS = "-mx-1 my-1 h-px bg-border-subtle";

/** Shared by sub-menu panels in dropdown and context menus. */
export const MENU_SUB_CONTENT_CLASS =
  "z-50 min-w-32 overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-popover data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0";

/** A sub-menu trigger row; highlighted while its panel is open. */
export const MENU_SUB_TRIGGER_CLASS = cn(
  menuItemClass({}),
  "data-[state=open]:bg-muted data-[state=open]:text-fg",
);

/** A checkbox or radio item: the check sits in the left gutter. */
export const MENU_CHECK_ITEM_CLASS = cn(menuItemClass({}), "gap-0 py-1.5 pr-2 pl-8");

/** A group label inside a menu. */
export const MENU_LABEL_CLASS = "px-2 py-1.5 text-label font-wide uppercase text-fg-muted";

/** Below 768px a dropdown menu is a bottom sheet (base.css): it slides up instead of zooming. */
export const MENU_SHEET_MOTION_CLASS =
  "max-md:data-[state=open]:slide-in-from-bottom max-md:data-[state=open]:zoom-in-100 max-md:data-[state=closed]:slide-out-to-bottom max-md:data-[state=closed]:zoom-out-100";
