# @bibi/i18n – localization and copy standards

Localized string catalogues for Swedish (`sv`) and English (`en`) powered by `next-intl`.

## Structure
- `messages/sv/*.json` – source of truth for message keys.
- `messages/en/*.json` – English translations matching every key in `sv`.
- `src/catalog.ts` – bundles catalogue registration.
- `src/check-messages.ts` and `src/check-messages.test.ts` – key parity test between `sv` and `en`.

## Controlled Vocabulary & Action Verb Taxonomy
All user-facing copy adheres to a strict controlled vocabulary and an **Action-First Pattern** (`[Action Verb] + [Noun]`):

1. **"Create" over "New" (Strict):**
   - For anything that creates an entity, record, or resource, always use the active imperative verb **Create** (Swedish: *Skapa*), never *New* (Swedish: *Ny*).
   - Applies to buttons, tooltips, action menus, modals, empty states, and breadcrumbs.
   - Examples:
     - `Create order` / `Skapa bokning` (not *New order* / *Ny bokning*)
     - `Create customer` / `Skapa kund` (not *New customer* / *Ny kund*)
     - `Create package` / `Skapa mall` (not *New package* / *Ny mall*)
     - `Create board` / `Skapa tavla` (not *New board* / *Ny tavla*)
     - `Create chat` / `Skapa chatt` (not *New chat* / *Ny chatt*)
     - `Create conversation` / `Skapa konversation` (not *New conversation* / *Ny konversation*)

2. **Standard CRUD Verbs:**
   | Action | English | Swedish | Usage | Avoid |
   | :--- | :--- | :--- | :--- | :--- |
   | **Creation** | **Create** | **Skapa** | Creating a new entity from scratch | New, Add, Make, Generate |
   | **Association** | **Add** | **Lägg till** | Attaching existing entity or sub-item to a container | Create, Link, Attach |
   | **Modification** | **Edit** | **Redigera** / **Ändra** | Modifying details of an existing entity | Change, Modify, Update |
   | **Destruction** | **Delete** | **Ta bort** / **Radera** | Permanently destroying a record | Remove, Trash, Kill |
   | **Disassociation** | **Remove** | **Ta bort** / **Koppla bort** | Detaching without deleting the record | Delete, Detach |
   | **Confirmation** | **Save** | **Spara** | Persisting form input | Submit, Done, Apply |

3. **Key Parity:**
   - Every key in `messages/sv/<bundle>.json` must exist in `messages/en/<bundle>.json` with identical interpolation tokens (`{name}`, `{count, plural, ...}`).

## Sentence structure (banned patterns)
Copy states one concrete thing the reader gets. It does not answer a worry or cover every option. Two patterns are banned, in sv and en, on the public site and in the app:

1. **Reassurance by negation:** a promise of absence ("No sales call, no demo", "Nothing changes until you approve"). Say what the user does instead ("You approve every change").
2. **Enumeration plus consequence clause:** a list of every option followed by "and then" ("Swish, card or invoice, and the money goes to your Fortnox or Visma"). Name the one thing the reader gets ("The customer pays through a link").

One claim per sentence, stated positively. A list is allowed only where the reader picks from it (a price table, an integrations list).

## Benefit before procedure
Copy that sells or introduces says what the reader gets, not the steps the product takes. Lead with the outcome in one short sentence, then at most one sentence of how, in the reader's words.

- Not "Guests book on your own page and land on the floor plan next to the day's visits, and they change or cancel from the link in their email."
- But "It all runs by itself. Guests book on your page, land straight in tonight's overview and handle their own changes."

Where the steps are the content (support guides, tooltips, form help), describe them. This rule is for the public site, highlights, empty states and onboarding.

## Commands
- `pnpm --filter @bibi/i18n test` – runs message key parity tests.
