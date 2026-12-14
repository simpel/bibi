Maps the organization's purposes (revenue, deposits, VAT...) to accounts in the connected accounting system, with a line per mapping.

## When to use
- Admin setup of accounting: which account each purpose books to, in Fortnox or Visma.

## When not to use
- Any other mapping or many-to-many linking; this is one purpose to one account.
- Choosing a single value: use a select.

## Anatomy and props
- `MappingCanvas`: `purposes: MappingPurpose[]`, `accounts: MappingAccount[]` (can be 1000+), `onConnect({ purposeId, accountId })`, `onDisconnect({ purposeId })`, `labels: MappingCanvasLabels`, `disabled`, `className`. Controlled: lines come from `purposes[].accountId`.
- `MappingPurpose`: `id`, `label`, `hint`, `required`, `accountId | null`, `state: ok | attention | unmapped`, `stateText`. `MappingAccount`: `id`, `label`, `detail`, `inactive`.
- Parts: `PurposeNodeView`, `AccountNodeView`, `MappingEdgeView` (React Flow nodes and edge with a remove button), a combobox to pin accounts, and a per-purpose select as the keyboard route.

## Target design
- Nodes are flat cards (`--border-subtle`, no shadow). A mapped purpose is neutral: "ok" is the normal state and is not green. Attention shows an amber icon with `--attention-fg` text under the label; unmapped required shows "Required" in `--fg-muted`; inactive accounts `--bg-muted` with the word "Inactive".
- Lines are 1.5px `--border-control`; the selected line and handle `--accent`. Remove-line button 28px with a pointer, 44px on touch. Focus 2px `--focus`.
- 375px: no canvas. A list of purposes, each a `list-row` with a select (account search) and its state; the canvas is desktop only.

## Unification
- Keep, with `Badge` for state and the shared `Combobox`. 1 call site. Mark the canvas as the pointer view of the same list the phone shows.

## Today in code
- `purpose-node.tsx:32` and `account-node.tsx:20` `border-success` on every mapped node (green decoration on a normal state).
- `purpose-node.tsx:46` `text-warning` icon (about 2:1, below the 3:1 needed).
- `shadow-xs` on nodes and on the edge button (`mapping-edge.tsx:32`); handles use `bg-muted-foreground!`.

Source: packages/ui/src/components/mapping-canvas/. Preview is a static rendition of the target design.
