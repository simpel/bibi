A panel that slides in over the page for a create or edit task; full-screen on phones.

## When to use
- Create or edit a small record without leaving the page (create reservation, edit a sitting, notifications, log detail).

## When not to use
- For confirmations (Dialog), a large multi-step form (a page or Wizard), or a menu (DropdownMenu).

## Anatomy and props
- `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent`, `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription`; `sheetVariants`, `SheetContentProps`.
- `SheetContent` `side` right (default) | left | top | bottom; adds a close X (`UiLabel name="close"`).
- Consumer provides the form, and the Save button in `SheetFooter`.

## Target design
- `--bg` panel, 1px `--border` on the inner edge, `--shadow-popover`, scrim 40%. Right sheet 448px wide.
- Header: title (Schibsted 600, 20px) and a 44px close; body scrolls; footer is pinned with one primary Save and a Cancel.
- Phones (375px): full-screen, back arrow at the left of the header instead of X, primary action pinned at the bottom (`.bottom-bar`).
- Edge border: a plain 1px hairline, never a thick coloured edge.

## Unification
- Keep, and make it the home of create/edit forms that leave Dialog (audit 6). 8 call sites. `notification-sheet.tsx:46` loses its `border-l-4 border-l-primary`.

## Today in code
- `sheet.tsx:66` `font-serif text-xl ... text-black dark:text-white`; `border-l`/`border-r` edges with `w-3/4` (not full-screen on phones); `shadow-lg`.
- `notification-sheet.tsx:46` `border-l-4 border-l-primary` (banned left stripe).

Source: packages/ui/src/components/sheet/. Preview is a static rendition of the target design.
