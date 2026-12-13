Page width tiers, gutters and stacked bands: the frame every contained staff page sits in.

## When to use
- Every list, record, form and settings page that is not a full-bleed canvas (calendar, pipeline, assistant home).
- Several stacked sections of one page (settings, record details) as bands.

## When not to use
- Canvases and boards: they live in the full-width canvas route group.
- Public pay/book pages: they use their own narrow shell.

## Anatomy and props
- `PageContainer`: `width` `narrow | default | wide`, `gutter` boolean; centres content.
- `PageSection`: `tone` `default | card | muted`, `divided` boolean; an edge-to-edge band.
- `PageBands` wraps `PageSection`s; `PageBand` = a section plus a padded container grid (`containerClassName`).
- `SimplePage`: one section with one container, takes `PageContainerProps` and `tone`.
- Consumer provides the page content as children.

## Target design
- Widths: narrow 672, default 1024, wide up to `--content-max` (1240). Gutter `--space-4` on phones, `--space-6` from `--bp-tablet`.
- Bands: `--bg` and `--bg-subtle` alternate, `--border-subtle` rule between; no shadows.
- At 375px everything is one column; the page's primary action is pinned in a `.bottom-bar`, not in the header.

## Unification
- Collapse `SimplePage` + `PageContainer` into one `Page` with `width` and `band` (audit 2.7); keep `PageBands`. `PageSection` tone `card` becomes the default `--bg`, `muted` becomes `--bg-subtle`.
- Move web `PageHeader` (39 uses) into the same package beside it. Call sites: SimplePage 51, PageContainer 13, PageBand 5, PageBands 8, PageSection 4.

## Today in code
- page-layout.tsx:46-47: `bg-card`/`bg-muted` section tones; `:81` `bg-muted/50` alternate band (opacity mix, not a token).
- 16 raw `<h1>` outside the layout use five different sizes (audit 2.7).

Source: packages/ui/src/components/page-layout/. Preview is a static rendition of the target design.
