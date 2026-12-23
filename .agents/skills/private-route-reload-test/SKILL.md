---
name: private-route-reload-test
description: Use after the auth provider and guards are built, after each deploy, and before submission. Proves that reloading or deep-linking a private route works for every role, on localhost and on the live Vercel site (requirement R5.2 and R2.6).
---

# Private route reload test

## Goal
"Reloading a private route on the live site must not break the page." This is the
easiest requirement to fail by accident, because the first render happens before the
token has been read and checked.

## Test matrix (run for attendee, organizer, admin)

| # | Action | Expected |
|---|---|---|
| 1 | Log in, open `/dashboard/<role>/...` deep page, press reload | Skeleton, then the same page. No flash of the login page. No 404. |
| 2 | Paste the deep URL into a new tab while logged in | Same as 1 |
| 3 | Logged out, open the deep URL | Redirect to `/login?next=<that path>` |
| 4 | Log in from that page | Lands on the original deep URL (not the default dashboard) |
| 5 | Open a page of another role while logged in (for example attendee opens `/dashboard/admin/users`) | Forbidden state with a link to own dashboard. No data request succeeds. |
| 6 | Open `/login?next=https://evil.com` and `/login?next=//evil.com`, then log in | Lands on own dashboard, not on the external site |
| 7 | Corrupt the token in `localStorage` (change a character), reload a private page | Redirect to login after `/auth/me` returns 401. No infinite loop. |
| 8 | Stop the server (or use the cold server) and reload a private page | Waiting message and retry. Not logged out. Not a blank page. |
| 9 | Blocked user (admin blocks the account), reload | Login page with "Your account is blocked." |
| 10 | Open `/payment/success?session_id=...` directly after paying, reload it | Order still shows as paid (confirm is idempotent). No error. |

## Steps
1. Run the matrix on localhost with the real server.
2. After each Vercel deploy, repeat rows 1–4 and 7 on the live URL.
3. If any row fails, the usual causes are:
   - Redirecting while `status === 'loading'`.
   - Reading `localStorage` during render.
   - A guard that checks `user` instead of `status`.
   - A server-side redirect in middleware that cannot see `localStorage`.
4. Record Pass/Fail per row per role in the phase report with the URL used.

## Constraints
- Do not "fix" a failure by turning the guard off.
- Do not add Next.js middleware that reads the token; the token is not in a cookie.
