# Phase 0 Research: Reading List Tracker

No `NEEDS CLARIFICATION` markers remained in the spec after `/speckit-clarify`.
The stack is fixed by the constitution and the `/speckit-plan` input. This file
records the design decisions that shape Phase 1 artifacts.

## Decision 1 — Status value representation

**Decision**: Store and transmit status as one of three slug values —
`want_to_read`, `reading`, `done`. Map to the human labels ("want to read",
"reading", "done") in one frontend module (`frontend/src/lib/status.ts`).

**Rationale**: Slugs are safe as URL query values (`GET /api/books?status=reading`),
as Mongoose `enum` members, and as Redux state keys, with no escaping. A single
label map keeps the display wording (which the acceptance tests assert on) in one
place. Spec FR-003 fixes the set at three values; a slug enum enforces that at the
schema and validation layers.

**Alternatives considered**:
- Store the label strings verbatim ("want to read"): rejected — spaces in query
  params and state keys invite encoding bugs for no benefit.
- Numeric codes (0/1/2): rejected — opaque in the database and in logs.

## Decision 2 — Identifier exposure

**Decision**: Use MongoDB `_id` (ObjectId) as the book identifier, serialized to
the client as a string field named `id`. `PATCH /api/books/:id` takes that string.

**Rationale**: One model, no need for a separate surrogate key. A `toJSON`
transform renames `_id` → `id` and drops `__v` so the wire shape matches
`shared/types.ts`.

**Alternatives considered**: UUID v4 field — unnecessary extra field for a
single-collection, single-user app.

## Decision 3 — List ordering

**Decision**: Order by `createdAt` descending in the backend query
(`.sort({ createdAt: -1 })`), and re-assert the same order in the frontend
selector `selectVisibleBooks` so client-side optimistic inserts stay newest-first.

**Rationale**: Spec FR-012 and the Q3 clarification require most-recent-first in
every view. Mongoose `timestamps: true` provides `createdAt` without extra code.
Doing it in both places keeps the UI correct between an optimistic add and the
next refetch.

**Alternatives considered**: Client-only sort — rejected; a full refetch would
briefly show server order. Server-only sort — rejected; optimistic inserts would
appear out of order until refetch.

## Decision 4 — Validation: shared rules, two call sites

**Decision**: Express the rules once as pure functions. Backend:
`backend/src/lib/validation.ts` (`parseCreateBook`, `parseStatus`) returns either
a typed value or a list of field errors. Frontend performs the same non-empty /
length / allowed-status checks in the add-book form for immediate feedback. The
backend is always authoritative.

**Rationale**: Constitution Principle II names validation as business logic that
must be tested first; pure functions are the easiest to test (`validation.test.ts`).
Frontend checks improve UX (SC-006) but never replace server enforcement.

**Rules** (from FR-002, FR-003, Edge Cases):
- `title`: trim; required; 1–300 chars after trim.
- `author`: trim; required; 1–300 chars after trim.
- `status`: optional on create (defaults to `want_to_read`); when present must be
  in `{want_to_read, reading, done}`. Required on status update.

**Alternatives considered**: A schema library (zod) shared across packages — a
reasonable future move, but the ruleset is tiny and the constitution favors YAGNI;
hand-written pure functions keep the dependency surface minimal.

## Decision 5 — Error response shape

**Decision**: All error responses are JSON `{ "error": { "message": string,
"fields"?: { [field: string]: string } } }`. Centralized `errorHandler`
middleware produces them. Status codes: `400` validation error, `404` unknown
book id, `500` unexpected.

**Rationale**: Constitution Principle IV requires centralized handling, meaningful
status codes, and no leaked stack traces. A stable shape lets the frontend show
field-level messages (SC-006).

## Decision 6 — Test tooling

**Decision**: Vitest as the single runner for both packages (constitution
Technology Stack). Backend integration tests run the Express app via Supertest
against `mongodb-memory-server`. Frontend uses Vitest + React Testing Library with
`jsdom`; API calls are mocked at the `lib/api.ts` boundary for slice/component
tests.

**Rationale**: One runner, one mental model. `mongodb-memory-server` gives real
Mongoose validation behavior without a running database in CI.

**Alternatives considered**: Jest — rejected; constitution fixes Vitest and Vite
integration is native. Hitting a real Mongo in tests — rejected; slower, stateful.

## Decision 7 — Dev/run topology

**Decision**: `frontend/` dev server (Vite, default port 5173) proxies `/api` to
the `backend/` server (default port 3000) via Vite's `server.proxy`. Backend loads
configuration from `backend/.env` via `dotenv` and reads `MONGODB_URI` from the
environment. `PORT` is optional (defaults to 3000).

**Rationale**: Keeps the frontend origin-relative (`fetch('/api/books')`) in all
environments, so no CORS handling and no environment-specific base URLs.

**Amendment (2026-09-01, T063)**: `MONGODB_URI` is **required** — `server.ts`
exits with a hint if it is unset, rather than falling back to a hardcoded
`mongodb://127.0.0.1:27017/reading-list`. The previous implicit-localhost default
was dropped so a misconfigured environment fails loudly instead of silently
writing to the wrong database. `backend/.env` is gitignored; `backend/.env.example`
is the committed template. For a zero-config run, `npm run dev:local` starts a
bundled MongoDB (see Decision 8) and sets `MONGODB_URI` itself.

## Decision 8 — No-install local MongoDB (`dev:local`)

**Decision**: `backend/scripts/dev-with-mongo.mjs` (script `dev:local`) starts a
`mongodb-memory-server` instance with a fixed port and an on-disk `dbPath`
(`backend/.dev-data/`, gitignored) so data survives restarts, sets
`process.env.MONGODB_URI` to its URI, then imports `src/server.ts`. It exists so
the app can be run without installing or provisioning MongoDB.

**Rationale**: `dotenv` does not override an already-set env var, so this path and
the `.env` path (Decision 7) coexist cleanly — `dev:local` wins when used, `.env`
otherwise. This adds one dependency, `dotenv`, which does not overlap any
constitution stack choice (it is configuration loading, not a second
state/router/HTTP/ODM library).

**Alternatives considered**: Requiring a real MongoDB for every run — rejected as
unnecessary friction for a single-user local tool. Docker-compose — heavier and
still an install.
