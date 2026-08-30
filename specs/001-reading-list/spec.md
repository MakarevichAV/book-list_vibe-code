# Feature Specification: Reading List Tracker

**Feature Branch**: `001-reading-list`

**Created**: 2026-08-30

**Status**: Draft

**Input**: User description: "Апликация Reading List Tracker:
- A user can add a book (title, author, status: want to read / reading / done)
- A user can see their list, filtered by status
- A user can update a book's status"

## Clarifications

### Session 2026-08-30

- Q: When a user changes a book's status, should any status be reachable from any other status, or only forward moves along want to read → reading → done? → A: Any status → any status, no restrictions (free-form)
- Q: What language(s) should the user interface text be presented in? → A: English only, no localization mechanism
- Q: Should the most recently added book appear at the top of the list or at the bottom? → A: Newest book at the top (descending by add time)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add a book to the reading list (Priority: P1)

A reader wants to keep track of a book they care about. They enter the book's
title and author, choose where the book currently stands for them (want to read,
reading, or done), and save it. The book then appears in their reading list.

**Why this priority**: Without the ability to capture books, the product has no
content and no value. Every other capability depends on books existing in the
list. This story alone delivers a usable "capture" tool.

**Independent Test**: Start with an empty list, add a book with a title, author,
and status, and confirm it appears in the list with exactly those details and
persists after reloading the application.

**Acceptance Scenarios**:

1. **Given** an empty reading list, **When** the user submits a new book with a
   title, an author, and the status "want to read", **Then** the book appears in
   the list showing that title, author, and status.
2. **Given** the add-book form, **When** the user submits without a title,
   **Then** the book is not added and the user is told the title is required.
3. **Given** the add-book form, **When** the user submits without an author,
   **Then** the book is not added and the user is told the author is required.
4. **Given** the add-book form, **When** the user does not choose a status,
   **Then** the book is saved with the status "want to read".
5. **Given** a book already in the list, **When** the user adds another book with
   the same title and author, **Then** both entries are kept as separate books.

---

### User Story 2 - View the reading list filtered by status (Priority: P2)

A reader with a growing list wants to focus on one part of it — for example, only
the books they are currently reading, or only the ones still on the "want to
read" pile. They open their list and narrow it to a single status, or view all
books at once.

**Why this priority**: As soon as the list has more than a handful of books,
being able to see "all" is not enough; filtering is what makes the list usable
day to day. It depends on Story 1 for content but adds distinct value.

**Independent Test**: With books in each of the three statuses, apply each status
filter in turn and confirm only books of that status are shown, and that
selecting "all" shows every book.

**Acceptance Scenarios**:

1. **Given** books in all three statuses, **When** the user filters by "reading",
   **Then** only books with the status "reading" are shown.
2. **Given** books in all three statuses, **When** the user filters by "want to
   read", **Then** only books with the status "want to read" are shown.
3. **Given** books in all three statuses, **When** the user filters by "done",
   **Then** only books with the status "done" are shown.
4. **Given** an active status filter, **When** the user selects "all", **Then**
   every book is shown regardless of status.
5. **Given** a filter for a status that no book currently has, **When** the
   filter is applied, **Then** the list shows an empty state indicating there are
   no books with that status.

---

### User Story 3 - Update a book's status (Priority: P3)

A reader's relationship with a book changes over time: a book moves from "want to
read" to "reading" when they start it, and to "done" when they finish. The reader
finds the book in their list and changes its status.

**Why this priority**: This keeps the list accurate over time and is the reason a
tracker beats a static list. It is lower priority than capture and viewing
because the list is still useful without it for a first release.

**Independent Test**: Add a book with the status "want to read", change its
status to "reading", then to "done", and confirm the displayed status and any
active filter reflect each change and that the change persists after reloading.

**Acceptance Scenarios**:

1. **Given** a book with the status "want to read", **When** the user changes its
   status to "reading", **Then** the book is shown with the status "reading".
2. **Given** a book with the status "reading", **When** the user changes its
   status to "done", **Then** the book is shown with the status "done".
3. **Given** the list is filtered by "want to read" and a visible book's status
   is changed to "reading", **When** the change is saved, **Then** the book no
   longer appears under the "want to read" filter.
4. **Given** a book with a given status, **When** the user "changes" it to the
   same status, **Then** the book is unchanged and no error is shown.

---

### Edge Cases

- **Whitespace-only title or author**: input consisting only of spaces is treated
  as empty and rejected with the same "required" message.
- **Very long title or author**: values longer than 300 characters are rejected
  with a message indicating the maximum length.
- **Unknown status value**: a status other than "want to read", "reading", or
  "done" is rejected; only the three defined statuses are accepted.
- **Empty list**: when no books have been added, the list shows a friendly empty
  state prompting the user to add their first book.
- **Filter with no matches**: see Story 2, scenario 5 — an empty state specific to
  the selected status is shown, not a generic error.
- **Concurrent edits**: if the same book is updated from two places, the last
  saved status wins; no data is lost beyond the overwritten status.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a user to add a book by providing a title, an
  author, and a status.
- **FR-002**: System MUST require a non-empty title and a non-empty author when
  adding a book, rejecting the entry otherwise with a clear message.
- **FR-003**: System MUST restrict a book's status to exactly one of: "want to
  read", "reading", "done".
- **FR-004**: System MUST default a new book's status to "want to read" when the
  user does not specify one.
- **FR-005**: System MUST persist added books so they remain available after the
  application is closed and reopened.
- **FR-006**: System MUST display the user's list of books, showing each book's
  title, author, and current status.
- **FR-007**: Users MUST be able to filter the displayed list by a single status
  ("want to read", "reading", or "done") and to view all books together.
- **FR-008**: System MUST show a status-specific empty state when a filter matches
  no books, and a first-run empty state when no books exist at all.
- **FR-009**: Users MUST be able to change the status of an existing book to any
  of the three allowed statuses, from any current status, with no transition
  restrictions (e.g. "done" may be changed back to "want to read").
- **FR-010**: System MUST persist a status change so it survives reopening the
  application, and MUST reflect the change immediately in the list and in any
  active filter.
- **FR-011**: System MUST allow multiple books with the same title and author to
  coexist as distinct entries.
- **FR-012**: System MUST order the displayed list by time added, most recent
  first, in both the "all" view and every status-filtered view.

### Key Entities *(include if feature involves data)*

- **Book**: A single item on the reading list. Attributes: title (text, required),
  author (text, required), status (one of "want to read", "reading", "done"), and
  a creation reference used to keep a stable display order. Each book is an
  independent entry; there is no enforced uniqueness across books.
- **Reading List**: The full collection of Books belonging to the user. It is
  viewed as a whole or narrowed to a single status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can add a book — from opening the add form to seeing it in
  the list — in under 30 seconds.
- **SC-002**: A user can go from viewing all books to viewing only one status in a
  single action, and the filtered view appears within 1 second.
- **SC-003**: A user can change a book's status in 2 actions or fewer (select the
  book's status control, choose the new status).
- **SC-004**: 95% of first-time users successfully add a book and change its
  status without external help in a short usability test.
- **SC-005**: 100% of added books and status changes are still present and correct
  after the application is closed and reopened.
- **SC-006**: Attempting to save a book with a missing title or author never
  results in a saved book and always produces a message that names the missing
  field.

## Assumptions

- **Single user, no accounts**: v1 serves one user; sign-in, multi-user accounts,
  and sharing are out of scope. "The user's list" means the only list.
- **Status set is fixed**: the three statuses ("want to read", "reading", "done")
  are the complete set for v1; custom or additional statuses are out of scope.
- **Status is the only editable field**: editing a book's title or author after
  creation, and deleting a book, are out of scope for this feature.
- **No ratings, notes, dates, covers, or progress tracking**: only title, author,
  and status are captured in v1.
- **No search or sort beyond status filter and add-order**: full-text search and
  alternative sort orders are out of scope.
- **English-only interface**: all UI text is in English; no localization or
  language-switching mechanism is included in v1.
- **Reasonable list size**: the list is expected to hold on the order of hundreds
  of books, not tens of thousands; pagination is not required for v1.
- **Standard web app expectations** apply for responsiveness, error messaging,
  and data retention (books are kept until the user has a way to remove them,
  which is a later feature).
