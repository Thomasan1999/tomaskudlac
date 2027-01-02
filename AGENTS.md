# AGENTS.md

## Purpose

This repository contains Tomáš Kudláč's portfolio site.

- `client/`: public frontend built with Vue 3, Vite, TypeScript, Pinia, Vue Router, Tailwind CSS, and Vitest
- `server/`: backend-related directory, intentionally not published in full

The repository is an npm workspace: install once from the root, and there is one lockfile.

The primary active codebase is the frontend in `client/`.

## Working Agreement

- Prefer making changes inside `client/` unless the task is clearly repository-wide.
- Keep edits small and aligned with the existing structure and naming.
- Do not expose or recreate hidden backend implementation details.
- Keep private PHP files under the ignored `server/` directory, outside the generated `server/public/` directory. Verify the frontend builds without them and check the Git index for staged PHP files.
- Before running the build, check `server/public/` for manually placed PHP files and `.htaccess`. If present, use a temporary output directory because `--emptyOutDir` clears the build destination.
- Preserve existing formatting and linting conventions.
- Write repository scripts in TypeScript (`.ts`), not JavaScript (`.js` or `.mjs`).

## Common Commands

Use the Node.js major version in `.nvmrc` before running `npm ci`. Check `node -v` in new worktrees because the shell can retain a different version.

Run from the repository root:

- `npm run format` - formats branch changes relative to `origin/master`, including local changes and untracked files
- `npm run format:all` - formats all repository files with Prettier
- `npm run format:check:all` - checks all repository files without writing changes
- `npm run lint` - checks frontend branch changes, with a full run when lint configuration or dependencies change
- `npm run lint:all` - checks the full frontend
- `npm run lint:fix` - checks frontend branch changes with automatic fixes
- `npm run lint:fix:all` - checks the full frontend with automatic fixes
- `npm run serve` - starts the Vite dev server on port 8082
- `npm run test:run` - runs unit tests affected by branch changes relative to `origin/master`
- `npm run test:run:all` - runs all unit tests once
- `npm run test:watch` - runs the unit tests in watch mode
- `npm run test:e2e` - runs the Puppeteer end-to-end tests, starting the dev server itself
- `npm run test:all` - runs both test projects
- `npm run type-check` - runs full-project Vue TypeScript checks without emitting output, using an incremental cache
- `npm run build` - builds the production frontend bundle from `client/`

## Frontend Notes

- Framework: Vue 3 with TypeScript
- Bundler/dev server: Vite
- Testing: Vitest, split into a `unit` project (jsdom) and an `e2e` project (node + Puppeteer)
- State: Pinia
- Routing: Vue Router
- Styling: Tailwind CSS 4
- Icons: Font Awesome

## Validation Checklist

After code changes in `client/`, prefer this order:

1. `npm run format`
2. `npm run lint`
3. `npm run type-check`
4. `npm run test:run` (and `npm run test:e2e` when routing or navigation changed)

For documentation-only or workflow-only changes, run only the relevant checks.

Run `npm run test:coverage` when adding conditional logic. The unit test command alone does not enforce CI coverage thresholds.

After Vitest dependency updates, run `npm run test:coverage` after `npm ci`:
unit tests alone do not verify that the hoisted Vitest can resolve its coverage plugin.
After changing npm overrides, run `npm ci`, check overridden packages with
`npm ls <package> --all`, and run `npm audit`. A lockfile-only install can retain
stale entries, and an audit can pass when an expected package is missing.

When testing server-side language selection, run the router with real locale files and PHP diagnostics enabled. Injecting a language directly into the template missed incorrect Czech routing and deprecation messages that prevented header delivery.

After changing the portfolio build plugin, check that the production build emits all three Markdown files alongside the PHP template. A successful build alone did not catch missing files when mutating the HTML hook's bundle. Use Rollup's `emitFile` for generated assets.

In language-switching browser tests, wait for the expected pathname before checking metadata. A hash change can update the URL while the previous language is still active.

After WebMCP changes, verify discovery and invocation in real Chrome with `--enable-features=WebMCP,WebMCPTesting`. Chrome 157 exposed `document.modelContext` while the mocked window and navigator registries were absent. Check that drafting fills an empty field without submitting.

## Git Notes

- The default branch in this repository is `master`.
- Push changes to a topic branch and open a pull request. GitHub protects `master` and requires status checks.
- Commit messages are not checked locally. Commitlint runs in CI against the pull request title, so that is what has to be a valid conventional commit.
- When updating dependencies, use `deps` as the commit scope.
- When a change is AI-related, use `ai` as the commit scope.
