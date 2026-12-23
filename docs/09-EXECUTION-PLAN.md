# 09 — Execution Plan (client)

Deadline: **24 December, 11:59 PM (Asia/Dhaka)**. Target submission: 24 December, 9:00 PM.
Phase numbers match the server plan. Finish **server phase N first**, then the client phase N, so the client always talks to a real API.

## Mandatory behaviour

1. Read `AGENTS.md`, this file, the contract and `decisions.md` before coding.
2. Use only fields from `docs/04-API-CONTRACT.md`. Need more? Change the contract in both repos first.
3. Do not invent library behaviour. Verify and record in `docs/source-register.md`.
4. Commit after every feature and add its `CHANGELOG.md` line. At the end of each phase run `ui-states-check`, `unslop`, `explain-for-interview` and `phase-report`.
5. A phase is not complete unless `typecheck`, `lint`, `test`, `build` pass and the exit criteria have evidence.
6. Stay inside the scope in `01-BRIEF-AND-SCOPE.md`.

## Owner decisions

All have defaults in `decisions.md`. Say "use the defaults" to skip them. Ask the owner only for
accounts and values the agent cannot create (Firebase web config, Vercel, GitHub).

## Phases

### Phase 0 — Setup and empty deploy (budget 45 min)
- `create-next-app` with TypeScript and Tailwind (verify the current command and prompts), `.gitignore` check, tokens in `globals.css`, font, `env.ts`, axios instance, `QueryClient` provider, types file stub, base layout with Navbar and Footer.
- A temporary home section that calls `/health` and shows the result. Remove it in Phase 5.
- Push to GitHub, deploy to Vercel, set env vars, set `CLIENT_URL` on the server.
- Exit: the live page shows "Server: ok"; `typecheck`, `lint`, `build` pass.

### Phase 1 — Auth, guards, shell, admin users (budget 2.5 h) — R1.2, R1.4, R2.1, R2.2, R2.6
- `auth-storage`, API client interceptors, `AuthProvider`, login, register (with role choice), Google login.
- `PrivateRoute`, `RoleGuard`, `/dashboard` role redirect, `DashboardShell` with a per-role menu, `safeNext` + tests.
- Admin users page: list, search, filters, role change, block/unblock with confirm dialog.
- Exit: `safeNext` tests pass; `private-route-reload-test` rows 1–7 pass on localhost for all roles; admin can change a role and block a user; blocked user sees the blocked message.

### Phase 2 — Events (budget 2.5 h) — R3.1–R3.4
- Home with upcoming events. Listing with URL filters, debounce, sort, pagination. Details page (server component) with `SeatMeter` and a stub `BuyPanel`.
- Organizer: events list, create, edit forms with zod, complete, delete. Admin: events list with approve / reject (reason).
- Exit: listing network calls show the filters in the query string and results change per page; forms reject invalid input and show server errors; organizer cannot reach admin pages; `ui-states-check` passes for these screens.

### Phase 3 — Buy flow and orders (budget 3 h) — R4
- Real `BuyPanel`, redirect to Stripe, success page with confirm, cancel page with resume/cancel, attendee orders list and detail with countdown and actions, organizer event orders page.
- Exit: one full purchase with Stripe's test card ends with a paid order and ticket codes; seats on the event page drop; reload of the success page does not break; `NOT_ENOUGH_SEATS` shows the right message (test with two browsers or the server's race demo); `private-route-reload-test` row 10 passes.

### Phase 4 — Dashboards (budget 1.5 h) — R1.3, R4.4
- Stats overview for each role, charts (cut-line item 2: tiles only if short on time), admin payments page.
- Exit: numbers on the dashboards match what the API returns and what the seed data implies; empty and error states exist.

### Phase 5 — Polish and README (budget 1.5 h) — R5
- Remove the temporary health block. Custom `not-found` and `error` pages. Responsive audit with `ui-states-check` on every screen at 360 / 768 / 1280. Copy and `unslop` pass. Profile page if time allows.
- README via `readme-writer` (problem, roles, features, stack, links, logins, token explanation, one design decision).
- Exit: no console errors on the main flows; no screen fails the table in `ui-states-check`; README passes the checklist.

### Phase 6 — Live check and videos (budget 5 h)
- `pre-submit` workflow with the server repo. `private-route-reload-test` on the live URL for all roles.
- Videos: the owner records; see `10-VIDEO-PLAN.md` in the server repo. Agent helps with the outline only.

## Suggested clock (Asia/Dhaka)

Same as the server plan. Client phases follow server phases by about 30–60 minutes.

## Cut-line

If Phase 3 slips past Thursday 10:00, drop in this order: charts (keep tiles), profile page, organizer event-orders page,
home page extras. Never drop: forms validation, the four states, the private-route reload behaviour, the README.

## Agent reporting format

```text
PHASE:
STATUS: Complete / Blocked / Needs owner input
REQUIREMENTS COVERED:
FILES CREATED/UPDATED:
COMMANDS EXECUTED:
TESTS: Passed / Failed / Not run
COMMITS:
CHANGELOG:
UNSLOP / EXPLAINED:
RISKS / BLOCKERS:
OWNER ACTION REQUIRED:
NEXT PHASE:
```
