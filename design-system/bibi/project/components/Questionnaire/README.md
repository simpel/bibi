A short set of questions with clickable answers, asked by the assistant when it needs a choice before it can propose a change.

## When to use
- The assistant needs one or more answers (pick one, pick several, or a short text) to continue.

## When not to use
- Real forms with many fields, validation and saving: use the form components.
- Confirming a change: use `Confirmation` (AI mutations always need human approval).

## Anatomy and props
- Wraps the shadcn `Questionnaire` primitive (`@shadcn/react`). Parts: `Questionnaire`, `QuestionnaireProgress`, `QuestionnaireItem`, `QuestionnaireTitle`, `QuestionnaireDescription`, `QuestionnaireError`, `QuestionnaireChoices`, `QuestionnaireChoice`, `QuestionnaireChoiceDescription`, `QuestionnaireInput`, and actions `QuestionnaireActions`, `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit`.
- All take the primitive's props plus `className`; the actions take button `size` and `variant`. A choice is a radio or checkbox by its group type and may carry a keyboard shortcut.

## Target design
- Choices: full-width rows, min height 44px, `--border-control` edge, `--radius-control`; hover `--bg-subtle`; checked `--accent-subtle` with an `--accent` edge and an `--accent` radio/checkbox mark (selected state). Invalid: `--danger-fg` edge and `.field-error` text. Focus 2px `--focus` outline.
- Progress in `.t-label`, tabular ("Question 2 of 3"). Title `.t-subheading`, description `.t-body-sm` muted.
- Actions: Previous and Skip secondary or ghost, one primary Next/Submit. On phones the primary is pinned at the bottom of the chat.
- 375px: single column, 44px choices, actions in one row, Previous icon-only if tight.

## Unification
- Keep (1 call site); choices share the shared `Radio` and `Checkbox` marks and `Input`. Button looks from the shared `Button`.

## Today in code
- `questionnaire-choices.tsx` (3 `dark:` variants), `ring-3` focus ring instead of the shared outline, `bg-primary` filled radio mark (acceptable: it is a selected control), `selection:bg-primary` on the input.
- `h-8 min-h-11 sm:min-h-0` input and `min-h-11 sm:min-h-0` actions: 44px only below `sm`.

Source: packages/ui/src/components/questionnaire/. Preview is a static rendition of the target design.
