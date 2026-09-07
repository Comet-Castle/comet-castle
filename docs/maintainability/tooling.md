# Tooling

## Purpose

Define the local quality tools used to keep the codebase consistent.

## Scripts

| Command                | Purpose                                   |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Start the local Next.js dev server.       |
| `npm run build`        | Create a production build with webpack.   |
| `npm run start`        | Serve the production build.               |
| `npm run lint`         | Run ESLint.                               |
| `npm run format`       | Format supported files with Prettier.     |
| `npm run format:check` | Check formatting without writing changes. |
| `npm run check`        | Run format check, lint, and build.        |

## Build

`npm run build` uses `next build --webpack`. Next.js 16 defaults to Turbopack, but this repo currently uses webpack for production builds because Turbopack hit a local internal trace error while scanning Next's `sharp` dependency. Revisit this once the Next/Turbopack issue is resolved.

## ESLint

ESLint uses the Next.js core web vitals and TypeScript configs. Keep lint clean before merging.

## Prettier

Prettier is the canonical formatter. Use it for TypeScript, TSX, CSS, JSON, and Markdown so style choices stay mechanical instead of subjective.

Configuration lives in `.prettierrc`; ignore rules live in `.prettierignore`.

## Recommended before PRs

```bash
npm run format:check
npm run lint
npm run build
```

For a final local gate, run:

```bash
npm run check
```
