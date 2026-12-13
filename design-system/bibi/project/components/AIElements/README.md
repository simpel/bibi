The assistant's chat building blocks: conversation, messages, suggestions, prompt input and the approval card for every proposed change.

## When to use
- The assistant chat (`/api/chat`) and any surface that hosts it. AI proposes, the user confirms: every mutation shows a `Confirmation`.

## When not to use
- Ordinary forms or notifications. Result cards (orders, reservations) are domain components rendered inside a message.

## Anatomy and props
- `Conversation` (stick-to-bottom scroll), `ConversationContent`, `ConversationEmptyState` (`title`, `description`, `icon`), `ConversationScrollButton`.
- `Message` (`from: user | assistant | system`), `MessageContent`, `MessageResponse` (streamed Markdown via Streamdown).
- `Suggestions` and `Suggestion` (`suggestion` text, `onClick(suggestion)`).
- `PromptInput` (`onSubmit({ text })`), `PromptInputBody`, `PromptInputTextarea`, `PromptInputFooter`, `PromptInputTools`, `PromptInputButton`, `PromptInputSubmit` (`status`, `onStop`).
- `Confirmation` (`state: requested | pending | accepted | rejected`), `ConfirmationTitle`, `ConfirmationRequest`, `ConfirmationAccepted`, `ConfirmationRejected`, `ConfirmationActions`, `ConfirmationAction`. Children render only in the matching state.
- `Shimmer` (`children: string`, `as`, `className`): the thinking text.

## Target design
- User message: right-aligned `--bg-muted` bubble; assistant: plain text on `--bg`, no avatar chrome. Empty state title in sans `.t-subheading` (the serif is for page titles only).
- Suggestions: pill chips, `--border-control` outline, 44px on touch; they send nothing by themselves except filling the prompt.
- Confirmation: flat card, `--border` edge while open with a primary "Approve" (the one primary) and a secondary "Reject"; once answered it collapses to a `--bg-subtle` summary with a success or neutral line. Never auto-approved; the audit log records `actor=ai` and the conversation id.
- Prompt input: `--border-control` edge, 2px `--focus` outline when focused, no shadow; send button `--accent` (the one primary action).
- "Thinking" is static muted text with a Spinner, no shimmer or pulse. Reduced motion respected.
- 375px: the prompt is pinned at the bottom above the safe area; messages use the full width; the Confirmation buttons stack full width at 44px.

## Unification
- Keep as the shadcn AI Elements wrappers (0 direct call sites; used by the chat). `Suggestion` uses the shared outline `Button`; `Confirmation` becomes the one approval pattern for all AI mutations.

## Today in code
- `shimmer.tsx:11` `animate-pulse` (to remove).
- `conversation.tsx:63,65` `text-primary` icon and `text-black dark:text-white` serif heading.
- `confirmation.tsx` `border-primary/40` open edge (blue on a non-action); `prompt-input.tsx` `shadow-xs`, `ring-2` focus.
- `message.tsx` user bubble `bg-secondary rounded-lg`.

Source: packages/ui/src/components/ai-elements/. Preview is a static rendition of the target design.
