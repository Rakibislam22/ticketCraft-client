# Title: add-page
# Description: Add or change one page the safe way, from contract to states to commit.

Step 1: Find the page in `docs/03-PAGES-AND-NAVIGATION.md` and the endpoints it
uses in `docs/04-API-CONTRACT.md`. If something is missing, follow `sync-contract` first.

Step 2: Add or update types in `src/types/api.ts` and a hook in `src/hooks/`.
Use the query keys from `src/lib/query-keys.ts`.

Step 3: Build the page as a thin route file and put the parts in components.
Server component only if the page is public and simple; otherwise `'use client'`.

Step 4: Build the four states: loading skeleton, empty, error with Retry, success.

Step 5: Add form validation with zod and react-hook-form if the page has a form.
Map server field errors back to the fields.

Step 6: Wrap in the right guard (`PrivateRoute` through the dashboard layout, and
`RoleGuard` in the role layout). Test as the wrong role.

Step 7: Run the `ui-states-check` skill at 360 px and desktop.

Step 8: Run `typecheck`, `lint`, `test`, `build`. Commit with `feat(<area>): ...`.
