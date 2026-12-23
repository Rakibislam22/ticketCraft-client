# Event Tickets Web (client) — Documentation Index

Project documentation for the coding agent. The project is the **client** half of a
hiring-task app (Web Instructor Trainee). Deadline: 24 December, 11:59 PM (Asia/Dhaka).

## Read in this order

1. [Brief and scope](01-BRIEF-AND-SCOPE.md) (identical in the server repo)
2. [Architecture](02-ARCHITECTURE.md)
3. [Pages and navigation](03-PAGES-AND-NAVIGATION.md)
4. [API contract](04-API-CONTRACT.md) (identical in the server repo)
5. [Auth and route guards](05-AUTH-AND-ROUTE-GUARDS.md)
6. [Buy flow and payment UI](06-BUY-FLOW-AND-PAYMENT-UI.md)
7. [UI design spec](07-UI-DESIGN-SPEC.md)
8. [Environment and deployment](08-ENV-AND-DEPLOYMENT.md)
9. [Execution plan](09-EXECUTION-PLAN.md)
10. [Testing](10-TESTING.md)
11. [Submission checklist](11-SUBMISSION-CHECKLIST.md) (identical in the server repo)

Also: [Decisions log](decisions.md) and the root `CHANGELOG.md`. The teaching-video plan is in the server repo (`docs/10-VIDEO-PLAN.md`).

The agent creates these as it works: `source-register.md` (verified external facts),
`learn/` (study notes for the owner), `reports/` (phase reports and screenshots).

## Implementation rules in one list

- The UI is not security. The server decides prices, seats, roles. The client displays.
- Never redirect to login before `/auth/me` has answered. The token lives only in `auth-storage.ts`.
- Every data view has loading, empty and error states and works at 360 px.
- Use only fields from the API contract. Do not invent library behaviour; verify and record it.
- The owner must be able to explain every file. Simple code, small commits, teach after each phase.
