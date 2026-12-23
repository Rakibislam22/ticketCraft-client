# Testing rules (always on)

Docs: `docs/10-TESTING.md`. The client has fewer automated tests than the server; the manual role matrix matters more.

- **Gate for every phase:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass. Show real output.
- Unit tests (vitest) for pure code only:
  1. `safeNext` — accepts `/dashboard/orders`, rejects `//evil.com`, `/\evil.com`, `https://evil.com`, empty and non-string values.
  2. `format.ts` — `formatMoney`, `toMinor` (`"12.5"` → `1250`, `"abc"` → error), date helpers.
  3. zod schemas — one valid and one invalid case each for login, register, event, order quantity.
- Manual role matrix (see `docs/10-TESTING.md`) on localhost and again on the live site.
- Run the `private-route-reload-test` skill after Phase 1 and again before submission.
- Never skip, weaken or delete a test to get green.
- Do not add Playwright or Cypress unless every mandatory item is done and there are 2 hours spare.
