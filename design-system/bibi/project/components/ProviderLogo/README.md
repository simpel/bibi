The marks of the payment and accounting providers a venue connects (Stripe, Fortnox, Swish, Visma), picked by key.

## When to use
- Next to a provider's name on connection cards, payment method pickers and settings, where providers are rendered from data.

## When not to use
- As decoration, or recoloured: Stripe allows only blurple, slate or white; Fortnox keeps its arcs.

## Anatomy and props
- `ProviderLogo` props: `provider` (key such as `STRIPE`, `FORTNOX`, `SWISH`, `VISMA`, case-insensitive; an unknown key renders nothing), svg props.
- `StripeLogo` (wordmark, `h-5`), `FortnoxLogo` (symbol, `size-5`, F in `currentColor`), `SwishLogo` and `VismaLogo` (simple marks in `currentColor`, accessible name "Swish" / "Spiris"). `ProviderLogoProps`.
- Official SVGs: `packages/ui/src/assets/brands/`.

## Target design
- Logos are brand assets, not themed: Stripe in blurple on light and white on dark (`--brand-stripe-mark`), Fortnox F green on light, white on dark; Swish and Visma follow `--fg`.
- Shown at 20px height beside a 14px provider name; clear space of one logo height; never on a coloured fill other than the provider's own button.
- 375px: same size; the connection row is 64px tall.

## Unification
- Keep. 2 call sites. Note: Swish and Visma are simple placeholders, not the official logos (ADR 0100); swap them when official assets are licensed.

## Today in code
- `provider-logo.tsx`: brand colours via `--brand-*` tokens (fine, provider assets, audit 3.1); `text-brand-stripe-mark`, `text-brand-fortnox-mark` classes depend on tokens that the new token file must keep.

Source: packages/ui/src/components/provider-logo/. Preview is a static rendition of the target design.
