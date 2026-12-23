# Forms and data rules (apply when editing `src/**`)

Docs: `docs/04-API-CONTRACT.md`, `docs/06-BUY-FLOW-AND-PAYMENT-UI.md`. Requirement: R3.3, R3.4.

## Forms
- `react-hook-form` with a zod resolver. Schemas live in `src/lib/schemas.ts` and use the same limits as the contract
  (title 3–120, description 10–5000, password min 8, seats 1–100000, `quantity` 1..`maxPerOrder`, and so on).
- Show field errors under the field on blur and on submit. Disable the submit button while submitting.
- Map server `VALIDATION_ERROR` `details.fields` back onto the matching fields with `setError`.
- Money inputs: the user types a decimal amount (for example `12.50`); convert to minor units in one function in `format.ts` (`toMinor`) and test it.
- Dates: `datetime-local` input; convert to an ISO UTC string before sending; show the Dhaka time label next to the input.

## Listing page (events)
- Filters live in the URL query string (`q`, `category`, `city`, `minPrice`, `maxPrice`, `from`, `to`, `availableOnly`, `sort`, `page`) so reload and share work.
- Search input is debounced (about 400 ms). Changing any filter resets `page` to 1.
- The page sends the query to `GET /events`. **No client-side filtering, sorting or paging of the data.** (R3.3)
- Show `meta.total` and a Pagination component driven by `meta.totalPages`.
- Keep the previous page of results visible while the next one loads (`placeholderData: keepPreviousData` in TanStack Query v5; verify the current API).

## TanStack Query
- One `QueryClient` with sensible defaults: `staleTime` 30 s, `retry` 1 (but see the "server waking up" rule in 30-ui-states), no refetch on window focus for lists.
- Query keys from `src/lib/query-keys.ts`, e.g. `['events', filters]`, `['order', id]`, `['stats']`.
- After a mutation, invalidate the keys it affects. Examples: creating an order invalidates `['events']` and `['orders']`; approving an event invalidates `['admin-events']` and `['events']`.
- Seats on the details page refetch every 15–20 seconds while the page is visible, so the number stays honest.

## Types
- `src/types/api.ts` mirrors the contract exactly. If you need a new field, change the contract first (`sync-contract` workflow).
- Do not use `any`. `unknown` plus narrowing is fine for caught errors.

## Formatting (`src/lib/format.ts`)
- `formatMoney(minor, currency)`, `toMinor(decimalString)`, `formatDateTime(iso)`, `formatDate(iso)`, `timeUntil(iso)`.
- Use `Intl.NumberFormat` and `Intl.DateTimeFormat` with `timeZone: 'Asia/Dhaka'`. Tests cover each function.
