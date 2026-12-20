# Repository Guidelines

## Project Structure

Honil is a Korean-language 3D history globe. Start with `src/main.ts` for application wiring. Rendering lives in `src/globe/`, year controls in `src/timeline/`, detail panels in `src/panel/`, and data loading and lookups in `src/data/`.

Edit historical events, overlay recipes, and translations in `data-src/`. Use the scripts in `scripts/` to regenerate raw downloads in `data-raw/` and browser assets in `public/data/`. Never edit either generated directory by hand.

## Build and Development

Use Node.js 26 to match CI.

- `npm ci` installs dependencies from the lockfile.
- `npm run build:data` fetches source data and generates map assets. Run it before first launch and after data changes.
- `npm run dev` starts the Vite development server.
- `npm run build` filters out unreviewed overlays and builds `dist/`. Run `npm run preview` to inspect the production build.

## Coding Style and Naming

Use TypeScript modules, two-space indentation, double quotes, and semicolons. Follow existing patterns such as `year-form.ts`, `setupPanel`, and `HistoryEvent`. Write code and comments in English. Use Korean for UI copy and display fields such as `title_ko`.

Run `npm run typecheck`, `npm run lint`, and `npm run format:check` before submitting. Use `npm run format` to apply Prettier.

## Testing

Write Vitest tests before changing transforms or lookups. Name files `tests/<feature>.test.ts` and keep reusable inputs in `tests/fixtures/`. Run `npm test` for the suite or `npm test -- tests/epochs.test.ts` for one file. CI sets no percentage threshold.

For rendering or geometry changes, inspect affected years in a browser and report any unchecked views.

## Historical Data Review

Include a source URL for each new historical fact. Set new or materially changed overlay recipes to `reviewed: false` with confidence at most 2. Mark them reviewed only after the user explicitly approves those exact recipes in chat after seeing the preview. Run `npm run validate:overlay` and `npm run validate:events`.

## Commits and Pull Requests

Use concise, imperative English subjects such as “Bound globe zoom and reduce scroll sensitivity.” Merged subjects typically end with the PR number.

Describe changes and test results in English, link related issues, and include screenshots for visual changes. Check off completed tasks in `docs/PLAN.md` in the same PR. Request human review for events and manual translations.
