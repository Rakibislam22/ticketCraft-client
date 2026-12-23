# 06 — Buy Flow and Payment UI

Covers R4.1, R4.2 (client side), R4.4.

## Flow

```text
/events → /events/[id] → BuyPanel (pick quantity) → POST /orders
      → window.location.assign(checkoutUrl)  → Stripe Checkout (test card)
      → /payment/success?session_id=...  → POST /payments/confirm → tickets shown
         or /payment/cancel?order_id=... → resume or cancel
→ /dashboard/attendee/orders shows the order with its status
```

## BuyPanel states (`src/components/events/BuyPanel.tsx`)

| Situation | What the panel shows |
|---|---|
| Auth `loading` | Skeleton for the button area |
| Logged out | Price, "Log in to buy tickets" button → `/login?next=/events/<id>` |
| Logged in as organizer or admin | "Only attendees can buy tickets." (no button) |
| Event not `approved`, or already started | "Tickets are not on sale." |
| `availableSeats === 0` | "Sold out" badge, disabled button |
| Buyable | Quantity stepper from 1 to `min(maxPerOrder, availableSeats)`, live total (`unit price × quantity` for display only), "Pay with card" button, note "Seats are held for 30 minutes while you pay." |
| Submitting | Button disabled with a spinner |
| `NOT_ENOUGH_SEATS` | Toast "Someone bought those seats first. Seats left: N." and refetch the event |
| Other error | Toast with the API message, button enabled again |

- The displayed total is a convenience. The server computes the real total; the Stripe page shows it.
- After `POST /orders` succeeds, go to Stripe with `window.location.assign(checkoutUrl)`. Do not open a popup.
- The seat count (`SeatMeter`) refetches every 15–20 seconds while the tab is visible. "Only N left" shows when 10 or fewer remain.

## Success page (`/payment/success`)

1. Read `session_id` from the query. Missing → error state "This link is incomplete" with a link to orders.
2. Call `POST /payments/confirm { sessionId }` **once** per page load. React Strict Mode runs effects twice in development, so use a TanStack mutation triggered from an effect guarded by a ref. The server is idempotent either way.
3. States:
   - Confirming: "Confirming your payment…" skeleton.
   - Paid: heading "Payment received", order summary, ticket codes (`TicketList`), buttons "View my orders" and "Browse more events".
   - 409 `PAYMENT_NOT_COMPLETED`: "Stripe has not confirmed this payment yet." with "Check again" and a link to orders.
   - 409 `INVALID_STATE` (paid after the order expired): "Your order expired before the payment was confirmed. Please contact the organizer." (Documented limitation: no refunds.)
   - 404: "We could not find this order."
4. Invalidate `['orders']`, `['order', id]`, `['events']` and `['stats']`.

## Cancel page (`/payment/cancel`)

Loads `GET /orders/:id` from `order_id`.
- `pending`: "Your payment was not completed. Your seats are held until <time>." Buttons: **Resume payment** (`checkoutUrl` from the order) and **Cancel order** (`PATCH /orders/:id/cancel`, then back to the event).
- `expired` / `cancelled`: say so, link to the event.
- `paid`: link to the order.

## Orders list (attendee)

- Card per order: event title and date, quantity, total, status badge, payment status, created time.
- `pending`: `Countdown` to `expiresAt` (updates every second, stops at zero and refetches), buttons Resume payment and Cancel.
- `paid`: View tickets.
- `cancelled` / `expired`: Delete (confirm dialog).
- Empty: "You have no orders yet." with a Browse events button.

## Status badges (text always shown)

| Value | Label | Tone |
|---|---|---|
| order `pending` | Pending payment | amber |
| order `paid` | Paid | green |
| order `cancelled` | Cancelled | grey |
| order `expired` | Expired | grey |
| event `pending` | Awaiting approval | amber |
| event `approved` | On sale | green |
| event `rejected` | Rejected | red |
| event `completed` | Completed | blue |

## Bonus (only after R1–R5 pass)

Ticket page with a QR code per `ticketCode` (`qrcode.react`), printable with a print stylesheet.
Do not claim the QR is verified by anything; there is no check-in feature unless built.
