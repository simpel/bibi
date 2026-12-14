One step of a single-page flow: open (takes input), done (one-line summary with Change) or locked (not reached yet).

## When to use
- Accordion flows on desktop such as order intake, where finished steps collapse to a summary.

## When not to use
- Short forms: use one page with sections.
- Phones and onboarding: use the paged presentation of the same Wizard (see Unification).

## Anatomy and props
- `StepSection`: `number`, `title`, `state` `open | done | locked`, `summary`, `changeLabel`, `onChangeStep`, `actions` (title row, open only), `footerStart`, `footerEnd`; children render only while open.
- `StepSectionFooter`: `start` (Back, left) and `end` (Next, right); renders nothing when both are empty.
- `aria-current="step"` marks the open step.

## Target design
- A flat `.card`. Open: `--accent` 1px border and number ring (blue marks the current step only). Done: number is a check in `--fg` on `--bg-emphasis`, not a green fill. Locked: dashed `--border-control`, `--fg-muted`.
- Title is a sans h2 (600). Next is the one `.btn-primary`; Back is ghost.
- 375px: not an accordion. One step per screen with "2 of 4" in the app bar and a pinned bottom bar (Back secondary, Next primary).

## Unification
- Becomes one `Wizard` with presentations `paged` (phone, onboarding) and `accordion` (desktop intake), sharing the step indicator and footer with web `wizard-progress.tsx` and `FormPageShell` (21) (audit 2.7, UX 6.2 D). Built on `Card` with `selected`.
- Call sites: StepSection 7, StepSectionFooter 3.

## Today in code
- step-section.tsx:13 `border-primary/40 shadow-xs` (shadow on a content card); `:27` filled `bg-primary` number on a non-action; `:28` `bg-success/15 text-success` done fill.
- Web wizard-progress.tsx:23 repeats the filled blue circle.

Source: packages/ui/src/components/step-section/. Preview is a static rendition of the target design.
