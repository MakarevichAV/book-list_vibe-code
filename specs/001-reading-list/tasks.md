---

description: "Task list for Reading List Tracker implementation"
---

# Tasks: Reading List Tracker

**Input**: Design documents from `/specs/001-reading-list/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/books-api.yaml

**Tests**: Included. Constitution Principle II (Tested Business Logic — NON-NEGOTIABLE)
requires tests for domain rules, validation, Redux slices/selectors, and Express
route/service behavior, written test-first (must FAIL before implementation).

**Analysis follow-ups folded in** (from `/speckit-analyze`):
C1 → T046 asserts concurrent-edit last-write-wins; also noted in plan.md ·
C2 → T058 measures SC-001/002/003 · I1 → Notes + T035 label/slug boundary ·
I2 → Notes (server-side filter retained intentionally) · U1 → Notes (loading
indicator is intentional polish) · A1 → T040 pins exact empty-state copy ·
T1 → dedicated `bookService` unit tests T020 / T032 / T047 · M1 → T057 maps
accessibility to the design principle. D1 and M2 need no change.

**Organization**: Tasks are grouped by user story. US1 is the MVP.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 / US2 / US3 for story-phase tasks only

## Path Conventions

Web app layout (per plan.md): `shared/`, `backend/src/`, `backend/tests/`,
`frontend/src/`, `frontend/tests/` at repository root.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Repository scaffolding, toolchain, shared types.

- [X] T001 Create the directory tree at repo root: `shared/`, `backend/src/{models,services,routes,lib,middleware}`, `backend/tests/{unit,integration}`, `frontend/src/{routes,features/books,components,lib}`, `frontend/tests/` per plan.md Project Structure
- [X] T002 [P] Create `shared/types.ts` with `STATUS_VALUES`, `BookStatus`, `Book`, `CreateBookRequest`, `UpdateBookStatusRequest`, `ApiError` exactly as in `specs/001-reading-list/data-model.md`
- [X] T003 [P] Initialize `backend/package.json` + `backend/tsconfig.json` (`strict: true`, `"types": ["vitest/globals"]`) with dependencies: `express`, `mongoose`; devDependencies: `typescript`, `tsx`, `vitest`, `supertest`, `@types/express`, `@types/supertest`, `mongodb-memory-server`; scripts `dev` (tsx watch `src/server.ts`), `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `lint`
- [X] T004 [P] Scaffold `frontend/` as a Vite React-TS app (`frontend/package.json`, `frontend/tsconfig.json` strict, `frontend/index.html`, `frontend/src/index.css`) with dependencies: `react`, `react-dom`, `@reduxjs/toolkit`, `react-redux`, `react-router-dom`; devDependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`; scripts `dev`, `build`, `typecheck`, `test` (`vitest run`), `lint`
- [X] T005 [P] Configure Tailwind in `frontend/`: `frontend/tailwind.config.js` (content globs for `index.html` + `src/**/*.{ts,tsx}`), `frontend/postcss.config.js`, and `@tailwind base/components/utilities` directives in `frontend/src/index.css`
- [X] T006 [P] Configure `frontend/vite.config.ts`: `@vitejs/plugin-react`, `server.proxy` mapping `/api` → `http://localhost:3000`, and Vitest block (`environment: 'jsdom'`, `globals: true`, `setupFiles` for `@testing-library/jest-dom`)
- [X] T007 [P] Add ESLint + Prettier config shared by both packages (`.eslintrc.cjs` / `eslint.config.js` with TypeScript + React rules, `.prettierrc`), wiring the `lint` script in each `package.json`
- [X] T008 [P] Create root `README.md` documenting install and the two-terminal dev workflow (`MONGODB_URI` env var, ports 3000 / 5173), referencing `specs/001-reading-list/quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared model, app shell, error handling, store/router shell, and the
one piece of validation used by more than one story (`parseStatus`).

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T009 [P] Create `backend/src/models/book.ts`: Mongoose schema — `title`/`author` `String, required, trim, maxlength 300`; `status` `String, enum: STATUS_VALUES, default 'want_to_read'`; `timestamps: true`; `toJSON` transform renaming `_id`→`id` (string) and removing `__v`; export the `Book` model typed against `shared/types.ts`
- [X] T010 Create `backend/src/app.ts` (Express app factory: `express.json()`, mount `booksRouter` at `/api/books`, then the error handler LAST; export `createApp()` without `listen`) and `backend/src/server.ts` (`mongoose.connect(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/reading-list')` then `createApp().listen(3000)`)
- [X] T011 [P] Create `backend/src/middleware/errorHandler.ts`: maps a validation error (has `fields`) → `400 { error: { message, fields } }`, a not-found error → `404 { error: { message } }`, anything else → `500 { error: { message: 'Internal server error.' } }`; never emits a stack trace in the response (per Constitution Principle IV and `research.md` Decision 5)
- [X] T012 [P] Write FAILING test `backend/tests/unit/validation.test.ts` covering `parseStatus`: each of `want_to_read`/`reading`/`done` → same value; unknown string → `null`; `undefined` → `null`
- [X] T013 Create `backend/src/lib/validation.ts` and implement `parseStatus(raw: unknown): BookStatus | null` plus shared constants (`MAX_LEN = 300`, message strings) to make T012 pass
- [X] T014 [P] Create `frontend/src/lib/status.ts`: re-export `STATUS_VALUES` from `shared/types.ts`, `statusLabel(status): string` map (`want_to_read`→"want to read", `reading`→"reading", `done`→"done"), `isStatus(x): x is BookStatus` guard, and `FILTER_OPTIONS = ['all', ...STATUS_VALUES]`
- [X] T015 [P] Create `frontend/src/lib/api.ts`: `getBooks(status?)`, `createBook(body: CreateBookRequest)`, `updateBookStatus(id, status)` — all `fetch('/api/books...')`, JSON, and on `!res.ok` parse `ApiError` and throw an `Error` carrying `message` + optional `fields`
- [X] T016 [P] Create `frontend/src/store.ts` (`configureStore({ reducer: { books: booksReducer } })`, export `RootState`/`AppDispatch`) and `frontend/src/main.tsx` (`<Provider><BrowserRouter><App/></BrowserRouter></Provider>`, import `./index.css`)
- [X] T017 [P] Create `frontend/src/App.tsx` with React Router `<Routes>`: `"/"` → `ListPage`, `"/add"` → `AddBookPage` (import placeholder components that render a heading for now)
- [X] T018 Create `frontend/src/features/books/booksSlice.ts` skeleton: state `{ items: Book[]; filter: 'all' | BookStatus; requestState: 'idle' | 'loading' | 'error'; error?: string }`, initial state, `setFilter` reducer, no thunks yet; export reducer and actions

**Checkpoint**: Backend boots and connects to Mongo; frontend renders both empty routes; shared types compile on both sides.

---

## Phase 3: User Story 1 - Add a book to the reading list (Priority: P1) 🎯 MVP

**Goal**: A user enters title, author, and optional status, submits, and the book
is persisted and shown at the top of the list.

**Independent Test**: With an empty list, add a book (title + author, no status) →
it appears newest-first with status "want to read" and survives a reload; submitting
with an empty title is rejected with a field message and no book is created.

### Tests for User Story 1 (write first, must FAIL)

- [X] T019 [P] [US1] Add FAILING `parseCreateBook` cases to `backend/tests/unit/validation.test.ts`: valid input returns trimmed `{ title, author, status }` with `status` defaulting to `want_to_read`; missing/blank/whitespace-only title → `fields.title`; same for author; title/author > 300 chars → length message; invalid `status` → `fields.status`; duplicate title+author is NOT a validation error
- [X] T020 [P] [US1] Create FAILING `backend/tests/unit/bookService.test.ts` for `bookService.createBook` (uses `mongodb-memory-server`): valid input persists and returns a `Book` with an `id`, `createdAt`, and default `want_to_read` when status omitted; invalid input rejects with the validation-error shape and persists nothing (Constitution Principle II — service coverage, analysis finding T1)
- [X] T021 [P] [US1] Create FAILING `backend/tests/integration/books.api.test.ts` with `POST /api/books` cases (Supertest + `mongodb-memory-server`): 201 + body matches `Book` schema; omitted status → `want_to_read`; missing title → 400 `{ error: { fields: { title } } }`; author > 300 → 400; bad status → 400; posting the same title+author twice → two distinct `id`s
- [X] T022 [P] [US1] Create FAILING `frontend/tests/booksSlice.test.ts` covering the `addBook` thunk: fulfilled prepends the new book to `items`; rejected sets `requestState: 'error'` and `error`

### Implementation for User Story 1

- [X] T023 [US1] Implement `parseCreateBook(input: unknown)` in `backend/src/lib/validation.ts` (trim, required, max-length, status via `parseStatus` with default) to pass T019
- [X] T024 [US1] Create `backend/src/services/bookService.ts` with `createBook(input: CreateBookRequest): Promise<Book>` — validates via `parseCreateBook`, throws the validation-error shape on failure, otherwise `Book.create(...)` and returns the serialized doc; make T020 pass
- [X] T025 [US1] Create `backend/src/routes/books.ts` with an Express `Router`, add `POST /` — thin handler: call `bookService.createBook(req.body)`, `res.status(201).json(book)`, forward errors via `next(err)`; ensure the router is mounted in `backend/src/app.ts`
- [X] T026 [US1] Add the `addBook` async thunk (calls `api.createBook`) and its `extraReducers` (prepend on fulfilled — keeps newest-first per FR-012) to `frontend/src/features/books/booksSlice.ts` to pass T022
- [X] T027 [US1] Build `frontend/src/routes/AddBookPage.tsx`: controlled form (title, author, status `<select>` defaulting to "want to read"), client-side required/length checks mirroring `validation.ts` for immediate feedback, dispatch `addBook`, on success `navigate('/')`, on failure show field/message errors
- [X] T028 [US1] Replace the `AddBookPage` placeholder import in `frontend/src/App.tsx` with the real component and add a persistent "Add book" link from `ListPage` to `/add`
- [X] T029 [US1] Apply the `frontend-design` skill to `AddBookPage`: style the form with Tailwind utilities (layout, type scale, spacing, input/button states); capture the chosen scale + status-control treatment in `specs/001-reading-list/design-notes.md`
- [X] T030 [US1] Run `npm test` in `backend/` and `frontend/`; confirm T019–T022 now pass and the story's Independent Test passes manually

**Checkpoint**: User Story 1 is fully functional — books can be added and persist. MVP is shippable.

---

## Phase 4: User Story 2 - View the reading list filtered by status (Priority: P2)

**Goal**: The user sees all books newest-first, can narrow to a single status or
back to "all", and sees a purpose-specific empty state when nothing matches.

**Independent Test**: With books across all three statuses, each status filter
shows only its books, "all" shows every book newest-first, a status with no books
shows a status-specific empty state, and an empty system shows the first-run state.

### Tests for User Story 2 (write first, must FAIL)

- [X] T031 [P] [US2] Add FAILING `GET /api/books` cases to `backend/tests/integration/books.api.test.ts`: no query → all books, `createdAt` descending; `?status=reading` → only reading books; `?status=<bad>` → 400 `{ error: { fields: { status } } }`; no matches → `200 []` (server-side filter is retained by intent — see Notes, analysis finding I2)
- [X] T032 [P] [US2] Add FAILING `listBooks` cases to `backend/tests/unit/bookService.test.ts`: with mixed data, `listBooks()` returns all sorted by `createdAt` descending; `listBooks('reading')` returns only reading, still descending; empty collection → `[]` (analysis finding T1)
- [X] T033 [P] [US2] Create FAILING `frontend/tests/selectors.test.ts` for `selectVisibleBooks`: `filter: 'all'` → all items sorted by `createdAt` desc; `filter: 'reading'` → only reading, still desc; empty input → `[]`
- [X] T034 [P] [US2] Add FAILING `fetchBooks` + `setFilter` cases to `frontend/tests/booksSlice.test.ts`: `fetchBooks.fulfilled` replaces `items` and sets `requestState: 'idle'`; `fetchBooks.pending` sets `'loading'`; `setFilter` updates `filter`
- [X] T035 [P] [US2] Create FAILING `frontend/tests/ListPage.test.tsx` (RTL): renders a row per book; each row shows the human status label from `statusLabel()` (not the slug — analysis finding I1); clicking a status filter shows only matching rows; zero books → the exact first-run empty-state text from T040; filter with no matches → the exact filtered empty-state text from T040

### Implementation for User Story 2

- [X] T036 [P] [US2] Add `listBooks(status?: BookStatus): Promise<Book[]>` to `backend/src/services/bookService.ts` — `Book.find(status ? { status } : {}).sort({ createdAt: -1 })`, serialized; make T032 pass
- [X] T037 [US2] Add `GET /` to `backend/src/routes/books.ts`: parse `req.query.status` with `parseStatus` (present-but-invalid → 400 validation error; absent → no filter), delegate to `bookService.listBooks`, `res.json(books)`
- [X] T038 [P] [US2] Add the `fetchBooks` thunk (calls `api.getBooks()`, always fetches all; filtering is client-side per research.md Decision 3) and its `extraReducers` to `frontend/src/features/books/booksSlice.ts`
- [X] T039 [P] [US2] Create `frontend/src/features/books/selectors.ts` with `selectVisibleBooks(state)` — applies `state.books.filter` then sorts by `createdAt` desc — to pass T033
- [X] T040 [P] [US2] Create `frontend/src/components/EmptyState.tsx` exporting `variant: 'first-run' | 'filtered'` with fixed copy: first-run → `"Your reading list is empty — add your first book."`; filtered → `` `No books marked “${statusLabel(status)}” yet.` `` (resolves analysis finding A1; these exact strings are asserted by T035)
- [X] T041 [P] [US2] Create `frontend/src/components/BookRow.tsx` (title, author, `statusLabel(status)` badge — read-only for now) and `frontend/src/components/BookList.tsx` (maps rows; renders `EmptyState variant="filtered"` when empty and a filter is active)
- [X] T042 [P] [US2] Create `frontend/src/components/StatusFilter.tsx` — segmented control over `FILTER_OPTIONS` (`all`, "want to read", "reading", "done" via `statusLabel`), current value from `state.books.filter`, dispatches `setFilter`
- [X] T043 [US2] Build `frontend/src/routes/ListPage.tsx`: dispatch `fetchBooks` on mount, render `StatusFilter` + `BookList` (fed by `selectVisibleBooks`), show `EmptyState variant="first-run"` when there are zero books total, show a loading indicator while `requestState === 'loading'` (intentional polish; spec left loading states out of scope — see Notes, analysis finding U1), and the "Add book" link
- [X] T044 [US2] Replace the `ListPage` placeholder import in `frontend/src/App.tsx` with the real component
- [X] T045 [US2] Apply the `frontend-design` skill to `ListPage`: Tailwind styling for the list, row, status badges (distinct per status), filter control, loading indicator, and both empty states; update `specs/001-reading-list/design-notes.md` so tokens match `AddBookPage`

**Checkpoint**: User Stories 1 and 2 both work — add books and browse/filter them.

---

## Phase 5: User Story 3 - Update a book's status (Priority: P3)

**Goal**: The user changes any book's status to any of the three values from the
list; the change persists and is reflected immediately, including in the active filter.

**Independent Test**: Add a "want to read" book, change it to "reading" then "done"
then back to "want to read" (all allowed); setting the same status is a no-op with
no error; with the list filtered to "want to read", changing a visible book to
"reading" removes it from the view; changes survive a reload.

### Tests for User Story 3 (write first, must FAIL)

- [X] T046 [P] [US3] Add FAILING `PATCH /api/books/:id` cases to `backend/tests/integration/books.api.test.ts`: 200 + updated body for a valid change; `done` → `want_to_read` allowed; setting the current status returns 200 unchanged; missing `status` → 400; invalid `status` → 400; unknown `id` → `404 { error: { message } }`; malformed (non-ObjectId) `id` → `404`; **concurrent edits (spec Edge Case "concurrent edits", analysis finding C1)**: two sequential `PATCH`es on the same book with different statuses both return 200, and a subsequent `GET /api/books` shows the status from the later write — no error, no lost book
- [X] T047 [P] [US3] Add FAILING `updateBookStatus` cases to `backend/tests/unit/bookService.test.ts`: valid id + new status persists and returns the updated `Book` with a bumped `updatedAt`; every status→status pair is accepted including `done`→`want_to_read`; same-status set returns the book unchanged, no throw; unknown or malformed id → the not-found error shape (analysis finding T1)
- [X] T048 [P] [US3] Add FAILING `changeStatus` cases to `frontend/tests/booksSlice.test.ts`: fulfilled replaces the matching book in `items` with the server response; the book's new status is what a subsequent `selectVisibleBooks` filters on; rejected sets `error`

### Implementation for User Story 3

- [X] T049 [US3] Add `updateBookStatus(id: string, status: BookStatus): Promise<Book>` to `backend/src/services/bookService.ts` — `Book.findByIdAndUpdate(id, { status }, { new: true })`; catch a cast error and throw the not-found error shape when the id matches nothing or is malformed; make T047 pass
- [X] T050 [US3] Add `PATCH /:id` to `backend/src/routes/books.ts`: `parseStatus(req.body.status)` (null → 400 validation error, message "Status is required."), delegate to `bookService.updateBookStatus`, `res.json(book)`
- [X] T051 [P] [US3] Add the `changeStatus` thunk (calls `api.updateBookStatus`) and its `extraReducers` (replace the book in `items` by `id`) to `frontend/src/features/books/booksSlice.ts` to pass T048
- [X] T052 [P] [US3] Create `frontend/src/components/StatusSelect.tsx` — a `<select>` over the three statuses (labels via `statusLabel`) bound to one book; on change dispatches `changeStatus({ id, status })`; disabled while that book's update is in flight
- [X] T053 [US3] Wire `StatusSelect` into `frontend/src/components/BookRow.tsx` (replacing the read-only badge, or beside it) and style it with Tailwind consistent with `design-notes.md`
- [X] T054 [US3] Run `npm test` in both packages; confirm T046–T048 pass and the story's Independent Test passes manually (including the filter-removal behavior)

**Checkpoint**: All three user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end verification and consistency.

- [X] T055 [P] Add `frontend/tests/AddBookPage.test.tsx` (RTL): submitting empty title shows the required message and dispatches nothing; a valid submit dispatches `addBook` and navigates to `/`
- [X] T056 [P] Surface API/network failures as visible, non-blocking messages on both `ListPage` and `AddBookPage` (reads `state.books.error`); confirm no unhandled promise rejections in the console
- [X] T057 [P] Accessibility pass as part of Constitution Principle V (Deliberate Visual Design — analysis finding M1): form labels tied to inputs, filter control and `StatusSelect` keyboard-operable, status badges not color-only (include the text label), visible focus states; note outcomes in `specs/001-reading-list/design-notes.md`
- [X] T058 Verify the measurable outcomes from spec.md Success Criteria (analysis finding C2): SC-001 add-to-visible flow under 30 s of user time; SC-002 switching from "all" to a single status re-renders within 1 s with a seeded list of ~200 books; SC-003 a status change takes ≤ 2 actions (open `StatusSelect`, pick value); record pass/fail in `specs/001-reading-list/design-notes.md`
- [X] T059 Run the full gate for both packages: `npm run typecheck && npm run lint && npm test` in `backend/` and `frontend/` — all green (Constitution Development Workflow gate)
- [X] T060 Execute every scenario in `specs/001-reading-list/quickstart.md` against a running app (Mongo up, both dev servers) and confirm each matches the expected outcome

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — start immediately.
- **Foundational (Phase 2)**: depends on Setup — BLOCKS all user stories.
- **User Story 1 (Phase 3)**: depends on Foundational. This is the MVP.
- **User Story 2 (Phase 4)**: depends on Foundational. Independent of US1 at the
  behavior level, but shares `backend/src/routes/books.ts`,
  `backend/src/services/bookService.ts`, `backend/tests/unit/bookService.test.ts`,
  `backend/tests/integration/books.api.test.ts`, and `booksSlice.ts` with US1/US3 —
  do not run those file edits in parallel across stories.
- **User Story 3 (Phase 5)**: depends on Foundational. Shares the same files;
  benefits from US2's `BookRow`/`BookList` existing but does not require them.
- **Polish (Phase 6)**: depends on US1–US3 being complete.

### Within Each User Story

- Test tasks (marked "must FAIL") come before their implementation tasks.
- `validation.ts` / `bookService.ts` before `routes/books.ts`.
- `booksSlice.ts` thunks before the components that dispatch them.
- The `frontend-design` styling task comes last within the story.

### Parallel Opportunities

- Setup: T002–T008 are all `[P]`.
- Foundational: T009, T011, T012, T014, T015, T016, T017 are `[P]`; T010 waits on
  T009, T013 waits on T012, T018 is sequential (new file others import).
- US1 tests T019–T022 run together; US2 tests T031–T035 run together; US3 tests
  T046–T048 run together — with the caveat that T019/T020 and T031/T032 and
  T046/T047 append to the same two backend test files, so serialize the edits.
- US2 components T039–T042 are `[P]` (different files) once the slice thunks exist.
- Different developers can own US1 / US2 / US3 in parallel provided edits to the
  shared backend route/service/test files and `booksSlice.ts` are serialized
  (append-only per story).

---

## Parallel Example: User Story 2 tests

```bash
# After Foundational + US1, launch US2's failing tests (mind the shared files):
Task: "Add GET /api/books cases to backend/tests/integration/books.api.test.ts"
Task: "Add listBooks cases to backend/tests/unit/bookService.test.ts"
Task: "Create frontend/tests/selectors.test.ts for selectVisibleBooks"
Task: "Add fetchBooks + setFilter cases to frontend/tests/booksSlice.test.ts"
Task: "Create frontend/tests/ListPage.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1: Setup.
2. Phase 2: Foundational (blocks everything).
3. Phase 3: User Story 1.
4. **STOP and VALIDATE** — add a book, reload, see it persist; rejection path works.
5. Ship / demo.

### Incremental Delivery

- Setup + Foundational → foundation ready.
- + US1 → add books (MVP).
- + US2 → browse and filter the list.
- + US3 → keep statuses current.
- + Polish → full gate green, quickstart validated, measurable outcomes checked.

---

## Notes

- `[P]` = different files, no dependency on an incomplete task.
- Every business-logic test task must be observed FAILING before its implementation
  task is started (Constitution Principle II).
- Shared cross-story files — each story appends to them; avoid concurrent edits:
  `backend/src/routes/books.ts`, `backend/src/services/bookService.ts`,
  `backend/tests/unit/bookService.test.ts`,
  `backend/tests/integration/books.api.test.ts`,
  `frontend/src/features/books/booksSlice.ts`.
- **Label vs. slug boundary (analysis I1)**: wire and storage values are slugs
  (`want_to_read` etc.). Backend and contract tests assert slugs; frontend
  component tests (T035) assert the human labels produced by `statusLabel()`.
- **Server-side status filter (analysis I2)**: `GET /api/books?status=` is
  implemented (T036/T037) and tested (T031/T032) for contract completeness and
  future use. The current UI filters client-side (research.md Decision 3); this
  divergence is intentional, not a defect.
- **Loading indicator (analysis U1)**: the `ListPage` loading state (T043) is
  intentional polish. The spec left loading states "Outstanding (low impact)";
  there is no dedicated FR and none is required.
- Commit after each task or logical group; keep `typecheck`/`lint`/`test` green.

---

## Phase 7: Convergence

Appended by `/speckit-converge` — remaining gaps between the artifacts and the
current code. All LOW; the feature is otherwise complete and green.

- [X] T061 [US1] Surface backend field errors on the add-book form: when `addBook` rejects with an `ApiRequestError` carrying `fields`, map each entry onto the corresponding form field error (not just the top-level alert) so a rejected submit always names the offending field — per SC-006 (partial)
- [X] T062 Run the timed browser check from `quickstart.md` against a running app with a ~200-book seed and fill the SC-001 and SC-002 result cells in `specs/001-reading-list/design-notes.md` (T058 table) with actual pass/fail — per SC-001, SC-002 (partial)
- [X] T063 Reconcile the MongoDB configuration story: `backend/src/server.ts` now requires `MONGODB_URI` (loaded from `backend/.env` via `dotenv`) and no longer falls back to a localhost default. Record this decision in `plan.md` Technical Context and `research.md` Decision 7 so the artifacts match the code — per plan: research.md Decision 7 (contradicts)
- [X] T064 Add a traceability note for the dev-only MongoDB helper (`backend/scripts/dev-with-mongo.mjs`, the `dev:local` script, the `dotenv` dependency, `backend/.env.example`) to `plan.md` Technical Context / Project Structure, or confirm in writing that they stay as an untracked dev convenience — per plan (unrequested)
