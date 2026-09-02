# Claude Code & Spec-Driven Development — Student Reference

This is your reference sheet for the final lesson of the course. Keep it open in a second window during class — everything we run live is documented here with exact commands, so you can replay the whole session on your own later.

Stack we'll build with: **React + Redux Toolkit (RTK) + React Router** on the frontend, **Express + Mongoose** on the backend.


## Part 1 — Claude Code

### 1.1 What Claude Code is

Claude Code is a command-line agent: you type a request in natural language in your terminal, and it reads your files, writes code, runs commands, and edits your project directly. It is a different product from the Claude.ai chat you use in a browser — same model, different interface, with direct filesystem and shell access.

Access requires a Claude **Pro, Max, Team, Enterprise, or Console** account — the free Claude.ai plan does not include Claude Code.

### 1.2 Installing it

**Node.js is required first.** Check your version:

```
node --version
```

Then install Claude Code. Two supported methods:

**Native installer (recommended — auto-updates, no Node version conflicts):**

```
\# macOS / Linux  
curl -fsSL https://claude.ai/install.sh | bash  
  
\# Windows (PowerShell)  
irm https://claude.ai/install.ps1 | iex
```

**npm (works everywhere):**

```
npm install -g @anthropic-ai/claude-code
```

Verify and log in:

```
claude --version  
cd your-project  
claude          \# opens a browser window to sign in with your Claude.ai account
```

If anything is wrong, run `claude doctor` — it prints a read-only diagnostic of your install and settings without starting a session.

### 1.3 The four kinds of slash commands

Everything you type starting with `/` inside a Claude Code session falls into one of four buckets:

| Type | Source | Example |
| - | - | - |
| **Built-in** | Shipped with Claude Code itself | `/help`, `/clear`, `/compact`, `/model`, `/cost`, `/context`, `/hooks`, `/init` |
| **Skills** | `SKILL.md` files you or a plugin author wrote | `/optimize`, `/pr` |
| **Plugin commands** | Commands bundled inside an installed plugin | `/frontend-design:frontend-design` |
| **MCP prompts** | Exposed by a connected MCP server | `/mcp\_\_github\_\_list\_prs` |


Useful built-ins to know from day one:

- `/help` — list everything available in your current session

- `/clear` — wipe conversation history (keeps your files as they are)

- `/compact` — summarize the conversation so far to free up context

- `/context` — show how full your context window is

- `/cost` — show token/session cost so far

- `/model` — switch models mid-session

- `/init` — have Claude scan your repo and generate a starter `CLAUDE.md`

> Note: custom slash commands used to be a separate system from skills (`.claude/commands/\*.md` files). The two have since merged — files in either `.claude/commands/` or `.claude/skills/\<name\>/SKILL.md` create the same `/command-name` interface. Skills are now the recommended format; old `.claude/commands/` files still work in most versions, but some recent Claude Code releases have stopped recognizing them — if a command silently returns "Unknown skill", that's the likely cause.

### 1.4 CLAUDE.md — the project's memory

`CLAUDE.md`, placed at your project root, is read automatically by Claude Code at the start of every session (including right after `/clear`). Treat it as the durable, always-true instructions for this specific repository: build/lint/test commands, coding conventions, architecture notes, things Claude should never do.

Minimal example for our stack:

```
\# Project: reading-list-tracker  
  
\#\# Stack  
- Frontend: React + Redux Toolkit + React Router (in /client)  
- Backend: Express + Mongoose (in /server)  
  
\#\# Commands  
npm run dev       \# start both client and server  
npm test          \# run backend tests  
npm run lint  
  
\#\# Conventions  
- No default exports in React components  
- RTK slices live in client/src/features/\<name\>/  
- Mongoose models live in server/models/  
- Commit format: feat/fix/chore(scope): description
```

You can generate a first draft with `/init`, then edit it by hand — for anything you actually care about, own the file yourself rather than letting Claude keep rewriting it.

### 1.5 Plugins and skills

A **plugin** is a bundle of related slash commands, skills, agents, and hooks, distributed together as a Git repository, installed as one unit. A **skill** is one such bundle's basic unit: a directory containing a `SKILL.md` file with instructions Claude follows when relevant — either invoked manually as `/skill-name`, or triggered automatically when Claude judges the task matches the skill's description. Plugins bundle skills (and commands, agents, hooks); you install plugins, and skills come along with them — or you can write your own skill directly in a project without a plugin at all.

Anthropic runs an official marketplace (`claude-plugins-official`, auto-registered — you don't need to add it), plus a community marketplace, and any team can host its own from a plain git repo.

```
/plugin                                    \# open the plugin browser (Discover / Installed / Marketplaces)  
/plugin install \<name\>@claude-plugins-official  
/plugin marketplace add \<owner\>/\<repo\>     \# add a third-party marketplace
```

Recommended plugins for this course, all from the official marketplace:

| Plugin | Why |
| - | - |
| `frontend-design` | Better default UI output — design tokens and layout reasoning instead of generic AI-looking pages. Most-installed plugin in the marketplace. We'll use it directly on our practice project (§2.6). |
| `skill-creator` | Scaffolds and tests new skills for you — useful once you want to package your own team conventions as a skill. |
| `superpowers` | A bundle of workflows: brainstorming, sub-agent-driven development, systematic debugging, red/green TDD, code review — plus tooling to build your own skills. |
| `code-review` | Structured review pass on diffs before you merge. |
| `commit-commands` | `/commit` generates a conventional-commit message from your staged diff and commits it. |
| `pr-review-toolkit` | Reviews pull requests across tests, types, and simplification. |
| `github` | MCP connection to GitHub — issues, PRs, comments from inside the session. |
| `security-guidance` | Flags unsafe patterns while Claude edits code. |


Check `/plugin` in your own session for the current catalog — it changes frequently.

### 1.6 Skills in detail

```
.claude/skills/security-check/  
  SKILL.md  
  (optional supporting files: templates, scripts, examples)
```

Minimal `SKILL.md`:

```
---  
name: security-check  
description: Use when reviewing authentication or authorization code for common vulnerabilities.  
---  
  
\# Security Check  
  
When invoked, check the diff for:  
- Missing input validation  
- Hardcoded secrets  
- Broken access control on routes
```

Skills you write yourself live in `.claude/skills/` (project-local) or `~/.claude/skills/` (personal, all projects). Plugin-provided skills are namespaced as `plugin-name:skill-name` to avoid collisions.


## Part 2 — Spec-Driven Development with GitHub Spec Kit

### 2.1 The idea

**Vibe coding**: you describe what you want in one prompt, the agent writes code immediately, you iterate by re-prompting. Fast, but drifts on anything non-trivial — the agent fills gaps with assumptions you never reviewed.

**Spec-Driven Development (SDD)**: before any code is written, the agent produces a chain of reviewable artifacts — what to build, why, how, broken into tasks — and you approve or correct each one before moving to the next. Wrong specs cost you a few edited sentences; wrong code costs a refactor.

Rule of thumb: vibe code for prototypes and throwaway scripts; use SDD for anything a team will maintain.

### 2.2 Installing Spec Kit

Spec Kit ships a CLI called `specify`. Install it (via `uv`, a Python package manager):

```
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git  
specify --version  
specify check       \# verifies git, your coding agent, and other required tools are installed  
specify self check   \# separately checks whether a newer release of the specify CLI itself exists
```

Run `specify check` right after installing, before you do anything else — it catches a missing `git` or a misconfigured agent before you get an obscure failure mid-workflow.

> The CLI's flags changed in 2026 — older tutorials showing `--ai claude` are outdated. The current flag is `--integration`.

### 2.3 Starting a project

```
specify init reading-list-tracker --integration claude  
cd reading-list-tracker
```

This scaffolds:

```
.claude/      \# /speckit.\* skills that specify installed for Claude Code  
.specify/  
  memory/constitution.md   \# empty — you fill this in with /speckit.constitution  
  templates/
```

**No `CLAUDE.md` is created here — this is a known, currently-open behavior of `specify init` (tracked as spec-kit issue \#1983): the `--integration claude` / older `--ai claude` flag does not generate one.** Without it, Claude Code has no automatic pointer to `.specify/memory/constitution.md` at the start of a session.

Create it yourself, in the project root, before your first `claude` session in this project:

```
\# Claude's Role  
Read \`.specify/memory/constitution.md\` first.  
It is the authoritative source of truth for this project.  
Everything in it is non-negotiable.
```

(Running `/init` instead would work too, but it scans the whole repo and writes a generic starter file — it won't specifically point at the Spec Kit constitution. Writing the three lines above yourself is faster and more precise.)

### 2.4 The full workflow

Run these as slash commands **inside a Claude Code session started in the project folder.** Each one produces or updates a markdown file under `.specify/` (or elsewhere in the repo) that you're expected to actually read before continuing.

| Command | Produces | Purpose |
| - | - | - |
| `/speckit.constitution` | `.specify/memory/constitution.md` | Project principles: code quality, testing standard, non-negotiables. Written once, referenced by every later step. |
| `/speckit.specify` | `spec.md` | **What** to build and **why** — user stories, requirements. No tech stack, no implementation detail. |
| `/speckit.clarify` | updates `spec.md` | Quality gate — the agent asks you about the underspecified parts of the spec instead of guessing. |
| `/speckit.plan` | `plan.md` | **How** to build it — architecture, stack, constraints. |
| `/speckit.tasks` | `tasks.md` | Breaks the plan into ordered, testable units of work, organized by user story, with IDs like `T001`, `\[P\]` for parallelizable tasks. |
| `/speckit.analyze` | report | Quality gate — cross-checks spec, plan, and tasks for consistency before you implement anything. Read-only: if it flags issues, fix them at the source and re-run. |
| `/speckit.implement` | code | Executes `tasks.md` in dependency order. |
| `/speckit.checklist` *(optional)* | checklist file | Generates a custom checklist to validate that an artifact (usually the spec) is complete and unambiguous — "unit tests for English." |
| `/speckit.converge` *(optional, check availability in your installed version)* | report | Verifies the implementation actually matches spec + plan + tasks; if it finds gaps it appends new tasks to `tasks.md` — repeat implement → converge until it reports "Converged." |


**Important:** nothing forces you past a gate automatically. You decide when the spec is good enough to plan, and when the plan is good enough to implement. Reflect and correct at every step — don't just approve by default.

### 2.5 Going back a step when something's wrong

SDD is not a one-way pipeline — you're expected to backtrack. But re-running a command doesn't always merge cleanly with what's already there, so know the two ways to revise:

**A. Amend in place (lightweight, for small additions/corrections).** Tell the relevant command what changed, in plain language, instead of starting over:

```
/speckit.specify In the current spec, add a requirement: books with an empty title should be rejected with a validation error.

/speckit.analyze  
\# ...findings table comes back with rows A1, C2...  
Fix A1 and C2.
```

This works well for adding or correcting individual requirements without regenerating the whole artifact.

**B. Full revision (for larger changes).** Follow the chain downstream, in this order, so every derived artifact matches the source of truth again:

1. Revise `spec.md` (`/speckit.clarify` or an explicit edit)

2. Re-run `/speckit.plan` so the technical approach matches the revised spec

3. Re-run `/speckit.tasks` so the task list matches the revised plan

4. Re-run `/speckit.analyze` before implementing again

5. Re-run `/speckit.implement`, then review the diff

**Known gotcha:** re-running `/speckit.plan` after a spec change has been reported to sometimes overwrite `plan.md` with the blank template instead of merging your prior decisions into it (spec-kit issue \#1391). Commit your artifacts to git before any revision step — that way you can diff or revert if a re-run clobbers something you wanted to keep, and you can paste the old content back in as context if needed.

### 2.6 Practice project: Reading List Tracker

We'll walk the full workflow on one small feature end to end:

- A user can add a book (title, author, status: *want to read / reading / done*)

- A user can see their list, filtered by status

- A user can update a book's status

- Frontend: React + RTK (one slice for books) + React Router (list page, add-book page)

- Backend: Express REST API + Mongoose model

You'll type the `/speckit.\*` commands yourself, in order, during class.

**Using `frontend-design` on the UI tasks.** Once `/speckit.tasks` has produced the frontend tasks (the list page and add-book page), invoke the plugin explicitly before or during `/speckit.implement` so the generated components get real design attention instead of default styling:

```
/frontend-design:frontend-design Design the book list page and the add-book form for the Reading List Tracker. Status should be visually distinct (want to read / reading / done).
```

The plugin also often triggers automatically once installed when Claude works on frontend/UI code — but calling it explicitly on a specific page, as above, gives you more control over what gets designed and when, which matters when you're also trying to follow `tasks.md` in order.

### 2.7 Implementing incrementally instead of all at once

`/speckit.implement` doesn't have to run the whole `tasks.md` in one shot. For anything beyond a tiny feature, scope it to one phase (one user story) at a time, review, then continue:

```
/speckit.implement Implement only the Phase 1 / User Story 1 tasks (book creation). Stop before Phase 2.
```

Review the diff and run the app. Then continue:

```
/speckit.implement Continue with Phase 2 (status filtering).
```

This keeps each review small and catches a bad assumption before it propagates into the next phase — the same reason you don't `/speckit.implement` the entire `tasks.md` blind the first time you try this workflow.

### 2.8 Using Spec Kit on an existing project

Everything above assumed a brand-new (**greenfield**) project. Adding Spec Kit to code that already exists (**brownfield**) works differently in one important way: the constitution.

```
cd my-existing-project  
specify init . --integration claude --force
```

`--force` is required because the directory isn't empty; it merges the `.specify/` and `.claude/` structure alongside your code without touching or deleting anything you already have.

The difference that matters: in a new project, the constitution is **aspirational** — "here is how we intend to build." In an existing project, the constitution needs to be **archaeological** — "here is how this codebase already works, and the agent must respect it." Spec Kit knows nothing about your existing code the moment it's initialized, so don't skip straight to `/speckit.constitution`:

```
Analyze this codebase. Document the architecture, key modules, data flows,  
and existing conventions (state management, ORM/query patterns, test setup, API style).
```

Then write the constitution from what was actually found, not from a generic template:

```
/speckit.constitution  
Base this on the existing codebase: \[paste or reference the analysis above\].  
Do not introduce new conventions that conflict with what's already there.
```

From there, `/speckit.specify` is used only for the *new* feature you're adding — the rest of the existing app is context the agent must work around, not something it re-plans.

### 2.9 Command cheat-sheet (copy-paste block)

```
\# Claude Code  
claude --version  
claude doctor  
/init  
/plugin install frontend-design@claude-plugins-official  
/plugin install code-review@claude-plugins-official  
/plugin install commit-commands@claude-plugins-official  
  
\# Spec Kit — new project  
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git  
specify check  
specify init reading-list-tracker --integration claude  
cd reading-list-tracker  
claude  
/speckit.constitution  
/speckit.specify  
/speckit.clarify  
/speckit.plan  
/speckit.tasks  
/speckit.analyze  
/speckit.implement  
  
\# Spec Kit — existing project  
cd my-existing-project  
specify init . --integration claude --force  
claude  
\# ask Claude to analyze the codebase first, THEN:  
/speckit.constitution
```


## Sources (for anything you want to verify or go deeper on)

- Claude Code setup & requirements: [https://code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup)

- Claude Code slash commands / skills merge: [https://code.claude.com/docs/en/agent-sdk/slash-commands](https://code.claude.com/docs/en/agent-sdk/slash-commands)

- Spec-Driven Development methodology: [https://specdriven.ai](https://specdriven.ai)

- Spec Kit GitHub repo: [https://github.com/github/spec-kit](https://github.com/github/spec-kit)

- Spec Kit installation guide: [https://github.github.io/spec-kit/installation.html](https://github.github.io/spec-kit/installation.html)

- Spec Kit quick start / command reference: [https://github.github.io/spec-kit/quickstart.html](https://github.github.io/spec-kit/quickstart.html)

- Spec Kit — evolving specs / revising downstream artifacts: [https://github.com/github/spec-kit/blob/main/docs/guides/evolving-specs.md](https://github.com/github/spec-kit/blob/main/docs/guides/evolving-specs.md)

- Spec Kit — brownfield/existing-project tutorial: [https://www.braingrid.ai/blog/github-spec-kit-tutorial-existing-project](https://www.braingrid.ai/blog/github-spec-kit-tutorial-existing-project)

- `specify init` CLAUDE.md generation gap (issue \#1983): [https://github.com/github/spec-kit/issues/1983](https://github.com/github/spec-kit/issues/1983)

- `/speckit.plan` re-run overwrite behavior (issue \#1391): [https://github.com/github/spec-kit/issues/1391](https://github.com/github/spec-kit/issues/1391)

