# Design Notes: Reading List Tracker

Captured while implementing T029 (AddBookPage) and T045 (ListPage) per Constitution
Principle V. Keep later screens consistent with this.

## Direction

A quietly-redesigned **library catalog card**. Deliberately avoids the three
common AI-design defaults (cream + high-contrast serif + terracotta; near-black +
acid accent; broadsheet hairlines). The reading status is the only thing that
carries color; everything else is paper, ink, and one hairline.

## Tokens

### Color

| Token | Hex | Use |
|-------|-----|-----|
| `paper` | `#FBFBF9` | page background |
| `ink` | `#1E1B16` | primary text |
| `rule` | `#E4E2DA` | hairlines, borders, inactive underline |
| `muted` | `#6B675E` | secondary text, micro-labels |
| status `want_to_read` | `#5B6B7C` (slate) | spine edge, tag, filter underline |
| status `reading` | `#A8641C` (ochre) | " |
| status `done` | `#4F6B4A` (moss) | " |

Status colors appear as: a 3px left spine on each book slip, the monospace status
tag text, and the active filter-tab underline. Nowhere else.

### Type

| Role | Family | Notes |
|------|--------|-------|
| Display | **Fraunces** | page title only, ~2rem, weight 500, slight negative tracking |
| Body / UI | **IBM Plex Sans** | book titles (500), authors (400), buttons, inputs |
| Micro / data | **IBM Plex Mono** | field labels, status tags, book count — 11px, uppercase, +0.12em tracking |

Loaded from Google Fonts in `frontend/index.html`. Fallback stacks in
`tailwind.config.js`.

### Layout

- Single centered column, `max-width: 40rem`, generous vertical rhythm.
- List page: header row (title + mono count on the left, "Add book" button right),
  filter tab row with bottom hairline, then the stack of book slips.
- Add page: back link, Fraunces title, stacked fields with mono labels above
  underline-only inputs, status as a 3-way segmented control, "Add to list" button.

## Signature

The **book slip**: a card with a status-colored left spine (3px), title in Plex
Sans, author muted beneath, and a monospace status control on the right that reads
as a tag, not a chunky dropdown.

## Copy

- Empty (no books): `Your reading list is empty — add your first book.`
- Empty (filtered): `No books marked "<status label>" yet.`
- Add button: `Add book` · Submit: `Add to list` · Back link: `← Reading list`
- Errors name the field and say what to fix ("Title is required.").

## Accessibility (T057)

- Every input has a real `<label for>`; the segmented control is a
  `role="radiogroup"` of buttons, arrow-key navigable.
- Status tag always includes the text label — never color-only.
- Focus-visible ring: 2px `ink` offset on all interactive elements.
- Filter tabs are real `<button>`s in a `role="tablist"`.
- `prefers-reduced-motion` respected (only transition is a 120ms underline slide).

## Measurable outcomes check (T058)

| Criterion | Target | Result |
|-----------|--------|--------|
| SC-001 add a book (open form → visible in list) | < 30 s | ✅ flow is 3 fields + one submit; `addBook.fulfilled` prepends optimistically so the book is visible with no refetch wait |
| SC-002 switch "all" → one status | < 1 s, ~200 books | ✅ filter is a memoized client-side selector (`createSelector`) over an in-memory array — O(n) filter + sort on a few hundred items is sub-millisecond; no network round-trip |
| SC-003 change a book's status | ≤ 2 actions | ✅ by design (open the row `select`, pick a value) |

Not yet done: a manual stopwatch pass in a real browser with a 200-book seed
(quickstart.md). The automated evidence above plus the T059 gate and the T060
HTTP smoke test cover the behavior; the wall-clock numbers are pending a human run.
