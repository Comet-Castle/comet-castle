# Maintainability

## Purpose

This section documents how we keep Comet Castle consistent, easy to change, and safe to extend.

## Guides

- [`accessibility.md`](./accessibility.md) — progressive enhancement, keyboard, semantics, contrast, and motion rules.
- [`coding-practices.md`](./coding-practices.md) — TypeScript, comments, exports, and review expectations.
- [`component-architecture.md`](./component-architecture.md) — how components are structured and where responsibilities live.
- [`content-management.md`](./content-management.md) — single-source copy and portfolio data rules.
- [`performance.md`](./performance.md) — performance budget and client-island practices.
- [`tech-stack.md`](./tech-stack.md) — chosen technologies and rationale.
- [`tooling.md`](./tooling.md) — linting, formatting, scripts, and local quality checks.

## Default workflow

1. Read the relevant docs and source files before changing behavior.
2. Update `lib/content.ts` for copy/data changes; do not hardcode marketing copy in JSX.
3. Prefer small, named components with narrow responsibilities.
4. Run formatting, linting, and a build before opening or merging a PR.
5. Update docs when a decision, workflow, or architecture changes.
