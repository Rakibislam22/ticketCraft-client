# 03 — Pages and Navigation

Endpoints are named from `04-API-CONTRACT.md`.

## Public pages

| Path | Purpose | Data | Notes |
|---|---|---|---|
| `/` | Home | `GET /events?limit=6&sort=date_asc` | Hero with a search box (goes to `/events?q=`), category links, "Upcoming events" grid, three-step "How it works" (Find, Pay, Get your ticket), a "Sell tickets" link for organizers. No fake numbers. |
| `/events` | Catalogue | `GET /events` | Filters, sort, pagination. Filters in the URL. See `40-forms-and-data.md`. |
| `/events/[id]` | Event details | `GET /events/:id` | Image, title, category, date and time (Dhaka), venue, city, description, price, seats left, organizer name, `BuyPanel`. |
| `/login` | Log in | `POST /auth/login`, `POST /auth/google` | Email + password and a Google button. Honours `?next=`. |
| `/register` | Sign up | `POST /auth/register`, `POST /auth/google` | Role selector: attendee or organizer. |

## Payment return pages (logged-in only)

| Path | Purpose | Notes |
|---|---|---|
| `/payment/success?session_id=` | After Stripe | Calls `POST /payments/confirm` once, shows tickets or an honest error. See `06-BUY-FLOW-AND-PAYMENT-UI.md`. |
| `/payment/cancel?order_id=` | User left Stripe | Explains the seats are held until `expiresAt`; buttons "Resume payment" and "Cancel order". |

## Dashboard (logged-in only)

`/dashboard` redirects by role.

**Attendee** — menu: Overview · My orders · Profile

| Path | Data | Contents |
|---|---|---|
| `/dashboard/attendee` | `GET /dashboard/stats` | Stat tiles (orders, tickets bought, total spent, upcoming events) + last 5 orders |
| `/dashboard/attendee/orders` | `GET /orders/my` | Status filter, pagination, card per order with status badge, payment status, countdown while pending. Actions: Resume payment, Cancel, Delete (cancelled/expired), View tickets. |
| `/dashboard/attendee/orders/[id]` | `GET /orders/:id` | Order summary, ticket codes (and QR if built), event info |

**Organizer** — menu: Overview · My events · Create event · Profile

| Path | Data | Contents |
|---|---|---|
| `/dashboard/organizer` | `GET /dashboard/stats` | Tiles (events, pending, tickets sold, revenue, seats left) + sales by event (bar) + sales by day (line) |
| `/dashboard/organizer/events` | `GET /organizer/events` | Search, status filter, pagination. Row/card actions: Edit, Mark completed, Delete, View orders. Status badge incl. rejection reason. |
| `/dashboard/organizer/events/new` | `POST /events` | Event form. After save: "Sent for approval" message. |
| `/dashboard/organizer/events/[id]/edit` | `GET /events/:id`, `PATCH /events/:id` | Same form, prefilled. Seats field shows sold count and the minimum allowed. |
| `/dashboard/organizer/events/[id]/orders` | `GET /organizer/events/:id/orders` | Table of buyers, quantity, total, status |

**Admin** — menu: Overview · Users · Events · Payments · Profile

| Path | Data | Contents |
|---|---|---|
| `/dashboard/admin` | `GET /dashboard/stats` | Tiles (users by role, blocked, events, pending approvals, orders, revenue) + orders by status + revenue by day |
| `/dashboard/admin/users` | `GET /admin/users`, role and status PATCHes | Search, role and status filters. Role select and Block/Unblock with a confirm dialog. Own row has the controls disabled with a reason. |
| `/dashboard/admin/events` | `GET /admin/events`, status PATCH | Status filter (default `pending`). Approve; Reject with a required reason; Delete. |
| `/dashboard/admin/payments` | `GET /admin/payments` | Table: buyer, event, amount, status, paid time, Stripe session id. Filters: status, date range. |

**Shared:** `/dashboard/profile` — `GET /auth/me`, `PATCH /users/me` (name, photo URL). (Cut-line item 3.)

## Navigation

Navbar (all pages): logo · Events · [logged out: Log in, Sign up] · [logged in: Dashboard, user menu with Profile and Log out].
On mobile: a menu button opens a panel with the same items.

Dashboard shell: sidebar with the role's menu (desktop), drawer (below `lg`), a top bar with page title and user menu.
The active item is highlighted by path.

## Redirect rules

| Situation | Result |
|---|---|
| Logged out opens a private page | `/login?next=<path+query>` |
| Login or register succeeds | `safeNext(next)` or the role dashboard |
| Logged in opens `/login` or `/register` | Role dashboard |
| Wrong role opens a role page | Forbidden state with a link to the user's dashboard |
| Blocked user | Token cleared, `/login` shows "Your account is blocked." |
| Unknown path or id | `not-found` page or a not-found state inside the dashboard |
