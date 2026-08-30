# Quickstart & Validation: Reading List Tracker

A run guide to prove the feature works end to end. Implementation details live in
`tasks.md`, `data-model.md`, and `contracts/books-api.yaml`.

## Prerequisites

- Node.js 20 LTS and npm
- MongoDB reachable at `mongodb://127.0.0.1:27017` (local install or
  `docker run -p 27017:27017 mongo:7`). Tests do **not** need this — they use
  `mongodb-memory-server`.

## Install

```bash
npm install --prefix backend
npm install --prefix frontend
```

## Run the app

```bash
# terminal 1 — API on :3000
MONGODB_URI="mongodb://127.0.0.1:27017/reading-list" npm run dev --prefix backend

# terminal 2 — SPA on :5173, proxies /api -> :3000
npm run dev --prefix frontend
```

Open <http://localhost:5173>.

## Run the checks (must be green before merge — Constitution Workflow gate)

```bash
npm run typecheck --prefix backend && npm run lint --prefix backend && npm test --prefix backend
npm run typecheck --prefix frontend && npm run lint --prefix frontend && npm test --prefix frontend
```

## Contract reference

- Endpoints, request/response shapes, status codes: `contracts/books-api.yaml`
- Entity fields, validation rules, state model: `data-model.md`
- Shared TypeScript types: `shared/types.ts`

## Manual validation scenarios

Each maps to a user story / acceptance scenario in `spec.md`.

### US1 — Add a book (P1)

1. From the list page, click **Add book**; the add-book route opens.
2. Enter title `Dune`, author `Frank Herbert`, leave status unset, submit.
   → Redirects to the list; `Dune` appears **at the top** with status **want to
   read** (FR-004, FR-012).
3. Reload the page → `Dune` is still there (FR-005).
4. Submit the form with an empty title → stays on the form, message names the
   title field; no book added (FR-002, SC-006).
5. Repeat step 2 with the same title/author → a second `Dune` entry appears; both
   remain (FR-011).

### US2 — Filter the list by status (P2)

Seed one book in each status (add three books, then use US3 to move two of them).

1. Filter = **reading** → only reading books shown (US2-1).
2. Filter = **want to read** → only those shown (US2-2).
3. Filter = **done** → only those shown (US2-3).
4. Filter = **all** → every book shown, newest first (US2-4, FR-012).
5. Delete-free check: pick a status no book has → status-specific empty state
   shown, not an error (US2-5, FR-008).
6. With zero books in the system, the list shows the first-run empty state
   (FR-008).

### US3 — Change a book's status (P3)

1. On a `want to read` book, use its status control → set **reading**. Row now
   shows **reading** (US3-1).
2. Set the same book to **done** (US3-2), then back to **want to read** — allowed,
   no error (FR-009, free-form transitions).
3. Set a book's status to its current value → no change, no error (US3-4).
4. Filter = **want to read**, then change a visible book to **reading** → it
   disappears from the filtered view immediately (US3-3, FR-010).
5. Reload → every status change persisted (FR-010, SC-005).

## Automated coverage expectations (Constitution Principle II)

Business-logic tests are written before their implementation:

| Logic under test | Test file |
|------------------|-----------|
| `parseCreateBook`, `parseStatus` (required, trim, length, enum, default) | `backend/tests/unit/validation.test.ts` |
| `GET/POST/PATCH /api/books` behavior, ordering, 400/404 shapes | `backend/tests/integration/books.api.test.ts` |
| `booksSlice` reducers + thunks (add optimistic, status change, filter state) | `frontend/tests/booksSlice.test.ts` |
| `selectVisibleBooks` (filter + newest-first) | `frontend/tests/selectors.test.ts` |
| `ListPage` render: list, filter switch, both empty states | `frontend/tests/ListPage.test.tsx` |

## Visual design (Constitution Principle V)

Before the list page and add-book page are considered done, consult the
`frontend-design` skill for layout, type scale, and component styling. Record the
chosen Tailwind scale (spacing, type, color roles) and the status-badge treatment
in a short design note so later screens stay consistent. UI must not ship looking
like unstyled defaults.
