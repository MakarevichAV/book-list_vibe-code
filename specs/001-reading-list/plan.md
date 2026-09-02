# Implementation Plan: Reading List Tracker

**Branch**: `001-reading-list` | **Date**: 2026-08-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-reading-list/spec.md`

## Summary

Deliver a single-user web app to capture books (title, author, status), view the
list filtered by status with newest-first ordering, and change a book's status
freely between "want to read", "reading", and "done". The frontend is a React +
Redux Toolkit + React Router single-page app (two routes: list page and add-book
page) styled with Tailwind. The backend is an Express REST API persisting a single
`Book` Mongoose model to MongoDB. All code is TypeScript (strict); business logic
(the books slice, input validation, and route/service behavior) is covered by
Vitest tests written test-first.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS

**Primary Dependencies**:
- Frontend: React 18, Redux Toolkit + React-Redux, React Router 6, Tailwind CSS 3, Vite 5
- Backend: Express 4, Mongoose 8, `dotenv` (config loading only — see Config below)

**Storage**: MongoDB (single `books` collection via one Mongoose model)

**Config** *(added T063/T064)*: The backend loads `backend/.env` via `dotenv`.
`MONGODB_URI` is **required** — `server.ts` exits with a hint if it is unset (no
hardcoded localhost fallback). `PORT` is optional (default 3000). `backend/.env`
is gitignored; `backend/.env.example` is the committed template. `npm run dev:local`
(script `backend/scripts/dev-with-mongo.mjs`) starts a bundled on-disk
`mongodb-memory-server` and sets `MONGODB_URI` itself, for running without any
MongoDB install; `dotenv` does not override an already-set var so the two paths
coexist. See research.md Decisions 7 and 8.

**Testing**: Vitest (single runner, both packages); React Testing Library for
components; Supertest for Express integration tests; `mongodb-memory-server` for
backend tests that touch the model

**Target Platform**: Modern evergreen browsers (frontend); Node.js 20 server (backend)

**Project Type**: Web application (`frontend/` + `backend/` + shared types)

**Performance Goals**: Filtered view renders within 1 s of the filter action
(SC-002); add-to-visible flow completes in under 30 s of user time (SC-001).
Data scale is trivial (hundreds of books).

**Constraints**: English-only UI, no localization mechanism; no authentication or
multi-user support; no pagination; status transitions unrestricted (any → any);
list always ordered by creation time descending.

**Concurrency**: Concurrent status edits to the same book resolve last-write-wins.
`bookService.updateBookStatus` uses `Book.findByIdAndUpdate(id, { status }, { new: true })`,
so the later write overwrites `status` and returns the current document; no
optimistic-locking version check, no merge, and no book is lost (spec Edge Case
"concurrent edits"). Covered by an integration test in tasks.md T046.

**Scale/Scope**: 1 user, ~hundreds of books, 2 frontend routes, 1 Redux slice,
1 Mongoose model, 3 REST endpoints.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Assessment | Status |
|-----------|------------|--------|
| I. TypeScript Everywhere | Both packages are TypeScript with `strict: true`; shared DTO/types module (`shared/types.ts`) used by frontend and backend; no `.js` source. | PASS |
| II. Tested Business Logic (NON-NEGOTIABLE) | Business logic = `booksSlice` (reducers/selectors), shared input validation, Express route handlers + `bookService`. Vitest tests authored before implementation; `tasks.md` will order test tasks ahead of implementation tasks. Presentational-only components exempt but key ones still get RTL tests. | PASS |
| III. Frontend Architecture Standards | React function components + hooks only; one slice via `createSlice` with RTK async thunks for API calls; React Router for the two routes; Tailwind utility classes for all styling. | PASS |
| IV. Backend Architecture Standards | Thin Express route handlers delegate to `bookService`; single Mongoose schema with `required`, `trim`, `maxlength`, and `enum` validation; centralized error-handling middleware maps errors to JSON + status codes, no stack traces leaked; every endpoint validates input. | PASS |
| V. Deliberate Visual Design | The `frontend-design` skill is consulted for the list page and the add-book page before UI is considered done; chosen type scale, spacing, and component styles recorded in `quickstart.md` notes / a design note so later screens stay consistent. A dedicated task enforces this. | PASS |
| Technology Stack & Tooling | Vite is the build system/dev server; Vitest is the single repo test runner; no dependency overlaps a stack choice (one state lib, one router, one HTTP framework, one ODM). | PASS |
| Development Workflow & Quality Gates | This plan carries the Constitution Check; tasks will schedule business-logic tests first; type-check + lint + full test suite required green before merge. | PASS |

**Result**: All gates pass. No entries in Complexity Tracking.

Post-Phase 1 re-check: design artifacts (data-model.md, contracts/books-api.yaml,
quickstart.md) introduce no new dependencies or patterns beyond those above.
Constitution Check still **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/001-reading-list/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── books-api.yaml
├── checklists/
│   └── requirements.md  # Spec quality checklist (already present)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created here)
```

### Source Code (repository root)

```text
shared/
└── types.ts                     # BookStatus, Book DTO, CreateBookRequest, UpdateBookStatusRequest, ApiError

backend/
├── src/
│   ├── models/
│   │   └── book.ts              # Mongoose schema + model for Book
│   ├── services/
│   │   └── bookService.ts       # listBooks(status?), createBook(input), updateBookStatus(id, status)
│   ├── routes/
│   │   └── books.ts             # Express Router: GET /, POST /, PATCH /:id  (thin handlers)
│   ├── lib/
│   │   └── validation.ts        # parseCreateBook, parseStatus — pure functions, shared rules
│   ├── middleware/
│   │   └── errorHandler.ts      # centralized error → JSON + status code
│   ├── app.ts                   # builds the Express app (no listen) — used by tests
│   └── server.ts                # loads .env, requires MONGODB_URI, connects Mongo + app.listen
├── scripts/
│   └── dev-with-mongo.mjs       # `dev:local` — bundled on-disk MongoDB, no install (research.md Decision 8)
├── tests/
│   ├── unit/
│   │   ├── validation.test.ts
│   │   └── bookService.test.ts  # createBook / listBooks / updateBookStatus (mongodb-memory-server)
│   ├── integration/
│   │   └── books.api.test.ts    # Supertest + mongodb-memory-server
│   └── helpers/
│       └── db.ts                # in-memory Mongo connect/clear/close
├── .env.example                 # committed template; real .env is gitignored
├── package.json
├── tsconfig.json
└── vitest.config.ts

frontend/
├── src/
│   ├── main.tsx                 # React root + Router + Redux Provider
│   ├── App.tsx                  # <Routes>: "/" -> ListPage, "/add" -> AddBookPage
│   ├── store.ts                 # configureStore({ reducer: { books } })
│   ├── routes/
│   │   ├── ListPage.tsx         # filter control + BookList + empty states + link to /add
│   │   └── AddBookPage.tsx      # add-book form, client validation, redirect to "/" on success
│   ├── features/books/
│   │   ├── booksSlice.ts        # createSlice + thunks: fetchBooks, addBook, changeStatus; filter state
│   │   └── selectors.ts         # selectVisibleBooks (applies filter + newest-first ordering)
│   ├── components/
│   │   ├── BookList.tsx
│   │   ├── BookRow.tsx          # shows title/author/status + StatusSelect
│   │   ├── StatusFilter.tsx     # all | want to read | reading | done
│   │   ├── StatusSelect.tsx     # per-book status changer
│   │   └── EmptyState.tsx       # first-run vs filter-empty variants
│   ├── lib/
│   │   ├── api.ts               # fetch wrappers for the 3 endpoints
│   │   └── status.ts            # STATUS_VALUES, statusLabel(), isStatus()
│   └── index.css                # Tailwind directives
├── tests/
│   ├── booksSlice.test.ts
│   ├── selectors.test.ts
│   └── ListPage.test.tsx
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.ts
└── vitest.config.ts
```

**Structure Decision**: Web application layout with three top-level directories.
`backend/` is an Express + Mongoose REST service with thin routes delegating to
`bookService`. `frontend/` is a Vite + React SPA with a single Redux Toolkit slice
and two React Router routes. `shared/types.ts` holds the DTO and status types
imported by both sides so the API contract is expressed once in TypeScript.

## Complexity Tracking

> No Constitution Check violations. Section intentionally empty.
