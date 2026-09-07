# Plans

## Purpose

Plans capture proposed, active, completed, and retired work without letting stale checklists clutter the root of the repository.

## Lifecycle folders

- [`active/`](./active/) — work currently being implemented. A plan here should have an owner or active branch.
- [`planned/`](./planned/) — approved or likely future work that is not currently underway.
- [`implemented/`](./implemented/) — completed work retained as historical reference. These plans describe what was done; they are not active instructions or current priority lists.
- [`archived/`](./archived/) — superseded, rejected, or stale plans retained only for reference.

## Plan template

Use this shape for new plans:

```md
# Plan: Short title

## State

Active | Planned | Implemented | Archived

## Goal

What user or project outcome this plan creates.

## Scope

- In scope
- Out of scope

## Steps

1. First concrete step
2. Second concrete step

## Acceptance criteria

- How we know this is done

## Risks / decisions

- Open questions, trade-offs, or dependencies
```

## How to read implemented plans

Implemented plans are useful for understanding past decisions, acceptance criteria, and why the codebase exists in its current shape. They are not critical current guidance. If implemented-plan guidance conflicts with current docs or code, prefer the current docs and code.

## Maintenance rules

- Exactly one lifecycle folder should contain a given plan.
- Move a plan as its state changes; do not duplicate it.
- When implementation finishes, add a short result note before moving it to `implemented/`.
- If a plan becomes misleading, move it to `archived/` with a short archive note.
