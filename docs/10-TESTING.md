# 10 — Testing (client)

## Automated (vitest, pure code only)

| File | Cases |
|---|---|
| `src/lib/safe-next.test.ts` | accepts `/dashboard/attendee/orders?status=paid`; rejects `//evil.com`, `/\evil.com`, `https://evil.com`, `javascript:alert(1)`, empty string, `undefined`; falls back to the role dashboard |
| `src/lib/format.test.ts` | `formatMoney(1250, 'usd')` shows `$12.50`; `toMinor('12.5') === 1250`; `toMinor('abc')` fails; a UTC ISO date formats in Asia/Dhaka |
| `src/lib/schemas.test.ts` | login, register (role `admin` rejected), event (title length, seats range, past date rejected), order quantity (1..max) — one valid and one invalid case each |

Gate for every phase: `npm run typecheck && npm run lint && npm test && npm run build`.

## Manual role matrix (localhost, then live)

Use the seeded demo accounts. Tick each cell with the date.

| Check | Attendee | Organizer | Admin |
|---|---|---|---|
| Log in with email and password lands on own dashboard | | | |
| Log in with Google lands on own dashboard | | | |
| Menu shows only that role's items | | | |
| Dashboard stats show real numbers | | | |
| Opens another role's URL → Forbidden state | | | |
| Reload on a deep dashboard URL works | | | |
| Logged out deep link → login → back to the deep link | | | |
| Logout clears the session; back button does not show private data | | | |

Role-specific flows:

- **Attendee:** browse with search, a filter, a sort and page 2 → open details → buy 2 tickets → pay with Stripe's test card → success page → order `paid` in history → seats on details dropped by 2.
  Start another order and close the Stripe tab → see it `pending` with a countdown → resume → cancel → status `cancelled`.
- **Organizer:** create an event with invalid data (see field errors) → create a valid one → it shows "Awaiting approval" → after admin approval it appears on the public listing → edit seats below the sold count (expect an error) → mark completed → delete an event without paid orders.
- **Admin:** change a user's role; block a user (then try to use that account); approve and reject an event with a reason; payments page shows the attendee's payment.

## States and responsive

Use the `ui-states-check` skill per screen: loading, empty, error, and 360 / 768 / 1280 px.

## Evidence

Screenshots in `docs/reports/screens/`, command output in the phase report. "Works" without evidence does not count.
