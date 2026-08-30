# Phase 1 Data Model: Reading List Tracker

## Entity: Book

One row in the reading list. Stored in the MongoDB `books` collection via a single
Mongoose model. Serialized to clients in the shape defined by `shared/types.ts`.

### Fields

| Field | Wire type | Storage | Required | Rules |
|-------|-----------|---------|----------|-------|
| `id` | `string` | `_id` (ObjectId), exposed as `id` string | system-assigned | Immutable. `PATCH` target. |
| `title` | `string` | `String` | yes | Trimmed. 1–300 chars after trim. Whitespace-only ⇒ invalid (treated as empty). |
| `author` | `string` | `String` | yes | Trimmed. 1–300 chars after trim. Whitespace-only ⇒ invalid. |
| `status` | `BookStatus` | `String`, `enum` | yes (defaulted) | One of `want_to_read` \| `reading` \| `done`. Defaults to `want_to_read` when omitted on create. |
| `createdAt` | `string` (ISO 8601) | `Date`, `timestamps` | system-assigned | Immutable. Sort key: list is ordered by this **descending** (newest first). |
| `updatedAt` | `string` (ISO 8601) | `Date`, `timestamps` | system-assigned | Bumped on every status change. |

### Derived / non-persisted

- **Display label**: `statusLabel(status)` maps slug → `"want to read"` \|
  `"reading"` \| `"done"` for the UI. Not stored.

### Validation origin

| Rule | Source |
|------|--------|
| title & author required, non-empty after trim | FR-002, Edge Case "whitespace-only" |
| title & author ≤ 300 chars | Edge Case "very long title or author" |
| status ∈ 3 values only | FR-003, Edge Case "unknown status value" |
| status defaults to `want_to_read` | FR-004 |
| no cross-book uniqueness (duplicates allowed) | FR-011, US1 scenario 5 |

Enforced at two layers: `backend/src/lib/validation.ts` (pure functions, tested
first) and the Mongoose schema (`required`, `trim`, `maxlength`, `enum`). The
frontend add-book form applies the same checks for immediate feedback only.

### State model

`status` is free-form: any value → any other value, including `done` →
`want_to_read` (FR-009, Clarification Q1). No transition guard exists in code.
Setting `status` to its current value is a valid no-op (US3 scenario 4).

```
        ┌───────────────┐
        ▼               │
  want_to_read ⇄ reading ⇄ done
        ▲                     │
        └─────────────────────┘
   (every pair is reachable in both directions)
```

### Relationships

None. `Book` is standalone. The "Reading List" from the spec is simply the full
set of `Book` documents; it is not a stored entity. There are no users in v1, so
no ownership field.

### Indexes

- Default `_id` index.
- `{ createdAt: -1 }` — supports the newest-first list query and every filtered
  variant.
- `{ status: 1, createdAt: -1 }` — supports `GET /api/books?status=<s>` ordering
  without an in-memory sort. Optional at current scale; include for correctness of
  the query plan.

## Type definitions (`shared/types.ts`)

```ts
export const STATUS_VALUES = ['want_to_read', 'reading', 'done'] as const;
export type BookStatus = (typeof STATUS_VALUES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}

export interface CreateBookRequest {
  title: string;
  author: string;
  status?: BookStatus;         // omitted ⇒ 'want_to_read'
}

export interface UpdateBookStatusRequest {
  status: BookStatus;
}

export interface ApiError {
  error: {
    message: string;
    fields?: Record<string, string>;
  };
}
```
