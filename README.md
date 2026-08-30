# Reading List Tracker

Capture books (title, author, status), view the list filtered by status, and change
a book's status. Single user, no accounts.

- **Spec & design**: [`specs/001-reading-list/`](specs/001-reading-list/) — `spec.md`, `plan.md`, `tasks.md`, `contracts/books-api.yaml`, `quickstart.md`
- **Frontend**: React + Redux Toolkit + React Router + Tailwind, built with Vite (`frontend/`)
- **Backend**: Express REST API + Mongoose, one `Book` model (`backend/`)
- **Shared**: TypeScript API/domain types imported by both sides (`shared/types.ts`)

## Prerequisites

- Node.js 20+ and npm
- MongoDB reachable at `mongodb://127.0.0.1:27017`
  (local install, or `docker run -p 27017:27017 mongo:7`).
  Tests do **not** need a running MongoDB — they use `mongodb-memory-server`.

## Install

```bash
npm install
```

This is an npm workspace; the single install covers `backend/` and `frontend/`.

## Run (two terminals)

```bash
# Terminal 1 — API on http://localhost:3000
MONGODB_URI="mongodb://127.0.0.1:27017/reading-list" npm run dev:backend

# Terminal 2 — SPA on http://localhost:5173 (proxies /api -> :3000)
npm run dev:frontend
```

Open <http://localhost:5173>.

Environment variables (backend):

| Var | Default |
|-----|---------|
| `PORT` | `3000` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/reading-list` |

## Checks

```bash
npm run typecheck   # tsc --noEmit in both packages
npm run lint         # eslint (flat config at repo root)
npm test             # vitest run in both packages
```

All three must pass before merging (project constitution, Development Workflow gate).

## Layout

```text
shared/types.ts      Shared BookStatus / Book / request / error types
backend/src/         models · services · routes · lib · middleware · app.ts · server.ts
backend/tests/       unit/ (validation, service) · integration/ (Supertest + in-memory Mongo)
frontend/src/        routes/ · features/books/ (RTK slice + selectors) · components/ · lib/
frontend/tests/      Vitest + React Testing Library
```
