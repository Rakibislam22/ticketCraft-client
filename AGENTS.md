# AGENTS.md — Event Tickets Web (client)

You are the coding agent for the **client** of Event Tickets, a hiring-task
project (Web Instructor Trainee). It is a Next.js (App Router) + TypeScript +
Tailwind app with three roles (attendee, organizer, admin), a public events
catalogue, a Stripe Checkout buy flow and a dashboard for each role. The server
is a separate repo (`event-tickets-server`); the two talk only through
`docs/04-API-CONTRACT.md`.

The owner is a student who will be interviewed on every file and who must
record two Bangla teaching videos about this project. **Deadline: 24 December,
11:59 PM (Asia/Dhaka).** Time is short; stay inside the scope.

## Read first (every new session)

1. `docs/INDEX.md`, then `docs/01` … `docs/11`.
2. `docs/04-API-CONTRACT.md` — the interface. Never use a field it does not define.
3. `docs/09-EXECUTION-PLAN.md` — phases, exit criteria, cut-line, report format.
4. `docs/decisions.md` — answered and default decisions.
5. `CHANGELOG.md` (what has changed so far).
6. `docs/source-register.md` and `docs/learn/` if they exist (you create them).

If two documents disagree, stop and ask the owner. If a document and this file
disagree, the stricter rule wins.

## Hard rules (never break)

1. **The UI is not security.** Hiding a button never replaces a server check.
   Still, hide what a role cannot use, and show a clear Forbidden state when a role opens a page it should not.
2. **The client never decides money or seats.** Display what the API returns. Never compute a payable
   amount to send, never mark an order paid, never trust a `?paid=true` style flag. The success page
   calls `POST /payments/confirm` and shows the server's answer.
3. **Never reload-redirect too early.** On a page load, the auth provider stays in a `loading` state until
   `GET /auth/me` answers. Only then may a guard redirect to login. (R5.2: reloading a private route must work.)
4. **Token handling in one place.** The JWT lives in `localStorage` under one key, read and written only in
   `src/lib/auth-storage.ts`, attached by one API client, cleared on a 401. Never put it in a URL, a log or React state that is rendered.
5. **Safe redirects.** The `next` query parameter after login must pass `safeNext()`: it must start with a single `/`,
   not `//`, no scheme. Otherwise go to the role's dashboard.
6. **Forms validate on the client with zod and react-hook-form, using the same limits as the contract.** The server still validates; show its field errors.
7. **Every data view has loading, empty and error states, and works at 360 px, 768 px and desktop.** (R5.1)
8. **Only public values in the client.** `NEXT_PUBLIC_*` only. No Stripe secret, no service-account key, no JWT secret. Never commit `.env.local`.
9. **No `dangerouslySetInnerHTML`.** Event descriptions render as plain text.
10. **Never invent.** Do not guess Next.js, TanStack Query, Firebase web SDK, Recharts or Tailwind APIs or package
    versions. Check the official docs in this session and record the result in `docs/source-register.md`.
    Pin versions (`npm config set save-exact true`); never `latest`.
11. **Understandable code.** The owner must be able to explain every file. Simple beats clever. See `.agents/rules/60-explainability.md`.
12. **Small commits.** One feature, one Conventional Commit. See `.agents/rules/50-git-and-commits.md`.
13. **Honest status.** Do not call a phase complete unless every exit criterion is met with real evidence.
14. **Scope.** Finish R1–R5 first (`docs/01-BRIEF-AND-SCOPE.md`). Bonus only after that.
15. **Plain writing and plain design.** No hype, no emoji, no invented stats, no template-looking UI. Run the `unslop` skill before each phase report.
16. **Changelog.** Every change adds a line under `[Unreleased]` in `CHANGELOG.md` in the same commit. See `.agents/rules/80-changelog.md`.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · TanStack Query · axios ·
react-hook-form + zod · Firebase JS SDK (Google sign-in only) · Recharts · sonner (toasts) ·
lucide-react (icons) · optional: qrcode.react. No component library (decision D13).
Verify current APIs and compatible versions before installing.

## Working style

- One phase at a time (`docs/09-EXECUTION-PLAN.md`). Test it, commit it, report it.
- Server components for static or public data where simple (event details); client components for anything interactive or private. Add `'use client'` only when needed.
- Data fetching in client components goes through TanStack Query hooks in `src/hooks/`. No `useEffect` + `fetch` chains.
- All money and date formatting goes through `src/lib/format.ts` (one place).
- Types for API data live in `src/types/api.ts` and mirror the contract exactly.
- Reuse small UI components in `src/components/ui/`. Keep pages thin.

## Commands (create in Phase 0; keep current)

```text
npm run dev        next dev
npm run build      next build
npm start          next start
npm run lint       next lint / eslint
npm run typecheck  tsc --noEmit
npm test           vitest run (utils and schemas)
```

A phase is not done until `typecheck`, `lint`, `test` and `build` pass.

## When to stop and ask

- A decision in `docs/decisions.md` is open and blocks the work.
- You need an API field the contract does not have (change the contract in both repos first).
- A library behaviour cannot be verified from official docs.
- A change would break a hard rule above.

## Reporting (end of every phase)

Use the `phase-report` skill. Format:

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

## More agent config

Scoped rules: `.agents/rules/`. Task playbooks: `.agents/skills/`.
Procedures: `.agents/workflows/`. `GEMINI.md` and `CLAUDE.md` point back here.
