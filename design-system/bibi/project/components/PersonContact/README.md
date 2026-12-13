A person with the way to reach them: name, why them, phone and email, and a contact card on the name.

## When to use
- Assignees, followers and customer contacts, in cards, popovers and staff lists.
- `ContactName` for a bare name that opens the card.

## When not to use
- Full people pages or editable contact forms.

## Anatomy and props
- `PersonContact`: `name`, `description`, `phone`, `email`, `photoUrl`, `avatar` (off for customers' contacts, who have no profile), `opensCard`, `size` `default | compact | mini`.
- `ContactName`: `contact` (`NamedContact`), `href`; hover or tap opens the card.
- `ContactCard`, `CopyValueButton`, `ContactLabelsProvider` (translated labels).

## Target design
- Name 600, description `--fg-muted`; phone and email are `--accent-fg` links (`tel:` and `mailto:`). Avatar initials on `--bg-emphasis`.
- The card is a popover (only shadow): round 44px call and email buttons (`--bg-muted`), then a list with copy buttons. Focus 2px `--focus`.
- 375px: hover does not exist, so the name is a tap target that opens the card as a bottom sheet; phone and email rows are 48px.

## Unification
- Keep; the card joins the `PreviewCard` family with HoverCard (audit 2.6). Call sites: ContactName 6, others internal.

## Today in code
- contact-name.tsx:30 trigger underlines on hover only; contact-card.tsx:50 `bg-muted/60` list fill and `:38` `hover:bg-accent` (legacy grey accent).

Source: packages/ui/src/components/person-contact/. Preview is a static rendition of the target design.
