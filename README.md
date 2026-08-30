# Reading List Tracker

Capture books (title, author, status), view the list filtered by status, and change
a book's status. Single user, no accounts.

- **Spec & design**: [`specs/001-reading-list/`](specs/001-reading-list/) — `spec.md`, `plan.md`, `tasks.md`, `contracts/books-api.yaml`, `quickstart.md`
- **Frontend**: React + Redux Toolkit + React Router + Tailwind, built with Vite (`frontend/`)
- **Backend**: Express REST API + Mongoose, one `Book` model (`backend/`)
- **Shared**: TypeScript API/domain types imported by both sides (`shared/types.ts`)

## Prerequisites

- Node.js 20+ and npm
- A MongoDB the API can reach (see **Configuration** below).
  Tests do **not** need one — they use `mongodb-memory-server`.

## Install

```bash
npm install
```

This is an npm workspace; the single install covers `backend/` and `frontend/`.

## Configuration

The backend reads its settings from `backend/.env` (loaded via `dotenv`).
`backend/.env` is gitignored; copy the template and fill it in:

```bash
cp backend/.env.example backend/.env
```

| Var | Required | Notes |
|-----|----------|-------|
| `MONGODB_URI` | yes (for `npm run dev` / `start`) | e.g. `mongodb://user:pass@localhost:27017/reading-list?authSource=admin` |
| `PORT` | no | API port, defaults to `3000` |

A quick local MongoDB via Docker:

```bash
docker run -d --name mongodb -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=makar -e MONGO_INITDB_ROOT_PASSWORD=1234 \
  mongo:8
# -> MONGODB_URI=mongodb://makar:1234@localhost:27017/reading-list?authSource=admin
```

## Run (two terminals)

```bash
# Terminal 1 — API on http://localhost:3000 (uses backend/.env)
npm run dev:backend

# Terminal 2 — SPA on http://localhost:5173 (proxies /api -> :3000)
npm run dev:frontend
```

Open <http://localhost:5173>.

**No MongoDB handy?** `npm run dev:local --workspace backend` starts the API
against a bundled, on-disk MongoDB (`mongodb-memory-server`, data under
`backend/.dev-data/`) and ignores `MONGODB_URI`.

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
