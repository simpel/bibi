A sharp, scannable QR code drawn as one SVG path from a matrix of modules.

## When to use
- Show a payment or booking link to scan from a screen (Swish payment, the restaurant booking page).

## When not to use
- As the only way to get a link: always show the link and a copy button beside it.

## Anatomy and props
- `QrCode` props: `modules` (`readonly (readonly boolean[])[]`, the matrix, required), `label` (accessible name, required), svg props, `className` (default `size-48`).
- Built from the matrix by `lib/qr/qr-matrix.ts`; a 4-module quiet zone is added.
- Consumer provides the matrix (encoded link) and a localized label.

## Target design
- Always black modules on a white tile with `--radius-control`, even in dark mode, so it scans; 192px by default, at least 160px on phones.
- A 1px `--border` around the tile on a white page; caption in `--fg-muted` under it ("Scan with your phone").
- Never recolour modules or add a logo.
- 375px: centred, 192px, with the link and a 44px Copy button underneath.

## Unification
- Keep as is, 1 call site.

## Today in code
- `qr-code.tsx`: `bg-white text-black rounded-md` on purpose (scannable in dark mode); `qr-matrix.ts` contains `dark:` strings that are not UI (false positive in the audit).

Source: packages/ui/src/components/qr-code/. Preview is a static rendition of the target design.
