<!--
Sync Impact Report
==================
Version change: (none / template) → 1.0.0
Rationale: Initial ratification of the project constitution. MAJOR bump from an
unversioned placeholder template to a concrete governing document.

Modified principles:
- [PRINCIPLE_1_NAME] → I. TypeScript Everywhere
- [PRINCIPLE_2_NAME] → II. Tested Business Logic (NON-NEGOTIABLE)
- [PRINCIPLE_3_NAME] → III. Frontend Architecture Standards
- [PRINCIPLE_4_NAME] → IV. Backend Architecture Standards
- [PRINCIPLE_5_NAME] → V. Deliberate Visual Design

Added sections:
- Technology Stack & Tooling (was [SECTION_2_NAME])
- Development Workflow & Quality Gates (was [SECTION_3_NAME])
- Governance (populated)

Removed sections: none

Deferred TODOs: none

Templates / files reviewed for consistency:
- .specify/templates/plan-template.md ✅ (Constitution Check gate compatible)
- .specify/templates/spec-template.md ✅ (no conflicts)
- .specify/templates/tasks-template.md ✅ (test-first ordering compatible)
- .specify/templates/checklist-template.md ✅ (no conflicts)
-->

# Reading List Tracker Constitution

## Core Principles

### I. TypeScript Everywhere

All application code — frontend, backend, shared utilities, and scripts — MUST be written in
TypeScript. Plain JavaScript source files are not permitted outside generated output and config
files that upstream tools require to be `.js`. Every package MUST compile under `strict` mode with
no implicit `any`. Public functions, module boundaries, API request/response payloads, and
persisted data shapes MUST have explicit type declarations. Type errors MUST fail the build; they
are never suppressed with `// @ts-ignore` unless accompanied by a comment explaining why and a
linked follow-up.

Rationale: A single strictly-typed language across the stack removes an entire class of runtime
defects, makes refactoring safe, and lets frontend and backend share contract types.

### II. Tested Business Logic (NON-NEGOTIABLE)

Business logic MUST be covered by automated tests. "Business logic" means: domain rules, state
transitions, validation, data transformations, Redux slices/reducers/selectors, and Express route
handlers and services. Tests for this logic MUST be written before or alongside the implementation
and MUST fail before the implementation exists. A change to business logic that ships without a
corresponding test is a constitution violation and MUST be rejected in review.

Purely presentational rendering, third-party glue, and generated code are exempt from the coverage
requirement but MAY still be tested where it adds value.

Rationale: The value of this product lives in its rules (what counts as "read", how progress is
tracked, how lists are ordered). Those rules must be pinned down by tests so they can evolve
without regression.

### III. Frontend Architecture Standards

The frontend MUST be built with:

- **React using function components and hooks only.** Class components are not permitted.
- **Redux Toolkit** for shared/application state. State updates go through slices created with
  `createSlice`; direct store mutation and hand-rolled action-type constants are not permitted.
  Local, non-shared UI state SHOULD use component state rather than the store.
- **React Router** for all client-side routing. Navigation MUST NOT be done by direct
  `window.location` manipulation except for leaving the app.
- **Tailwind CSS** for styling. Styling MUST be expressed as Tailwind utility classes (and
  `@apply` in CSS where a class is genuinely reused). Ad-hoc inline `style` objects and one-off
  hand-written CSS files are permitted only for values Tailwind cannot express (e.g. dynamic
  computed dimensions).

Rationale: A fixed frontend stack keeps every screen consistent, keeps state predictable and
inspectable, and keeps styling reviewable without hunting through stylesheets.

### IV. Backend Architecture Standards

The backend MUST be built with:

- **Express.js** as the HTTP framework. Routes MUST be thin: parse and validate input, delegate to
  a service/domain function, map the result to a response. Business rules do not live in route
  callbacks beyond that delegation.
- **Mongoose** as the sole data-access layer for the primary datastore. All collections MUST have
  an explicit Mongoose schema with types, `required` constraints, and validation. Raw driver
  access is permitted only for operations Mongoose cannot express, and MUST be isolated in a
  clearly named module.
- Every endpoint MUST validate its input and return meaningful HTTP status codes; unexpected
  errors MUST be caught by centralized error-handling middleware, never leaked as stack traces.

Rationale: A thin-controller / schema-enforced-model structure keeps the server testable in
isolation and keeps the database shape honest.

### V. Deliberate Visual Design

Whenever a new web page or view is created, or an existing one is meaningfully reshaped, the
`frontend-design` skill MUST be consulted for aesthetic direction, layout, and typography before
the UI is considered done. UI MUST NOT ship looking like un-styled framework defaults. Design
decisions (color, spacing scale, type scale, key components) SHOULD be captured so later screens
stay consistent with earlier ones.

Rationale: The product is a personal tool people look at often; a coherent, intentional interface
is a feature, not a finishing touch.

## Technology Stack & Tooling

- **Language**: TypeScript (strict) across all packages.
- **Frontend framework**: React (function components + hooks).
- **Frontend state**: Redux Toolkit.
- **Frontend routing**: React Router.
- **Styling**: Tailwind CSS.
- **Build system / dev server**: Vite. The frontend MUST build and run through Vite; alternative
  bundlers are not introduced without a constitution amendment.
- **Backend framework**: Express.js.
- **ODM / data access**: Mongoose (MongoDB).
- **Design workflow**: the `frontend-design` skill for page and component design.
- **Testing**: a single test runner for the repository (e.g. Vitest) covering frontend and
  backend business logic; the choice is fixed once and changed only by amendment.

Adding a runtime dependency that overlaps with a stack choice above (a second state library, a
second router, a CSS-in-JS system, a second HTTP framework, a second ODM) requires an amendment
to this constitution with recorded justification.

## Development Workflow & Quality Gates

- **Constitution Check**: `/speckit-plan` output MUST include a Constitution Check section that
  confirms the plan honors these principles. Violations MUST be resolved or explicitly justified
  in the plan's Complexity Tracking before implementation starts.
- **Test-first ordering**: `tasks.md` MUST schedule business-logic tests before the implementation
  tasks they cover (Principle II).
- **Green before merge**: type checking, linting, and the full test suite MUST pass before any
  change is merged. A failing or skipped test is a blocker, not a footnote.
- **Review**: every change is reviewed against this constitution. The reviewer MUST confirm:
  TypeScript strictness upheld, business logic tested, stack choices respected, UI design
  addressed for user-facing changes.
- **Agent guidance files** (e.g. `CLAUDE.md`) provide runtime development guidance and MUST stay
  consistent with this constitution; on conflict, the constitution wins.

## Governance

This constitution supersedes other development practices and conventions for this project. Where a
lower-level document or habit conflicts with it, this document prevails.

**Amendment procedure**: Proposed changes MUST be made as a pull request that edits this file,
states the motivation, and updates the version and Sync Impact Report. An amendment is adopted
when the repository owner approves and merges it. Dependent templates and agent guidance files
MUST be updated in the same change or a tracked follow-up.

**Versioning policy** (semantic versioning of governance):

- **MAJOR**: removal or backward-incompatible redefinition of a principle or governance rule.
- **MINOR**: a new principle or section, or materially expanded mandatory guidance.
- **PATCH**: clarifications, wording, and non-semantic refinements.

**Compliance review**: Every plan and every code review MUST verify compliance with these
principles. Added complexity or deviation MUST be justified in writing at the point it is
introduced; unjustified deviations are rejected.

**Version**: 1.0.0 | **Ratified**: 2026-08-30 | **Last Amended**: 2026-08-30
