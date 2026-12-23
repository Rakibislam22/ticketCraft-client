# 02 — Client Architecture

## Overview

```text
Browser
  │
  ├── Next.js app (Vercel)
  │      server components: event details (metadata + first render)
  │      client components: auth, forms, lists, dashboards, buy flow
  │
  ├── API calls ──► Express API (Render) ──► MongoDB, Stripe
  │        axios instance adds Authorization: Bearer <jwt>
  │
  ├── Firebase JS SDK: Google popup only → ID token → POST /auth/google
  └── Stripe Checkout: full-page redirect to the URL the API returns
```

The client never calls Stripe's API directly and never holds Stripe secrets.

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js App Router, TypeScript | Required by the brief |
| Styling | Tailwind CSS with CSS-variable tokens | Fast, consistent, easy to explain |
| Server state | TanStack Query | Caching, loading and error states, invalidation after mutations |
| HTTP | axios (one instance) | Interceptors for token and errors |
| Forms | react-hook-form + zod | Same limits as the server contract |
| Auth session | Own React context + `localStorage` token | Matches the server-issued JWT (decision D5) |
| Google login | Firebase JS SDK (popup) | Decision D6 |
| Charts | Recharts | Decision D13 |
| Toasts, icons | sonner, lucide-react | Small and common |
| Bonus | qrcode.react for the ticket page | Optional |

Verify each package's current API and compatible versions in the official docs before use.

## Folder layout

```text
src/
  app/
    layout.tsx                 fonts, Providers (QueryClient, AuthProvider, Toaster), Navbar, Footer
    page.tsx                   home
    not-found.tsx  error.tsx
    events/page.tsx            listing (client component, filters in URL)
    events/[id]/page.tsx       details (server component) + <BuyPanel/>
    (auth)/login/page.tsx  (auth)/register/page.tsx
    payment/success/page.tsx   payment/cancel/page.tsx
    dashboard/
      layout.tsx               PrivateRoute + DashboardShell
      page.tsx                 redirect by role
      profile/page.tsx
      attendee/  (layout RoleGuard) page.tsx  orders/page.tsx  orders/[id]/page.tsx
      organizer/ (layout RoleGuard) page.tsx  events/page.tsx  events/new/page.tsx
                                     events/[id]/edit/page.tsx  events/[id]/orders/page.tsx
      admin/     (layout RoleGuard) page.tsx  users/page.tsx  events/page.tsx  payments/page.tsx
  components/
    ui/        Button Input Select Badge Card StatTile Skeleton EmptyState ErrorState ConfirmDialog Pagination
    layout/    Navbar Footer DashboardShell Sidebar
    events/    EventCard EventGrid EventFilters EventForm BuyPanel SeatMeter
    orders/    OrderCard OrderTable StatusBadge Countdown TicketList
    dashboard/ StatsGrid SalesChart RevenueChart UsersTable PaymentsTable
  hooks/       use-events.ts use-orders.ts use-stats.ts use-admin.ts use-organizer.ts
  lib/         api.ts auth-storage.ts auth-context.tsx firebase.ts env.ts
               format.ts safe-next.ts schemas.ts query-keys.ts
  types/api.ts
```

## Data flow for a typical screen

1. The page renders a component that calls a hook, for example `useEvents(filters)`.
2. The hook calls `api.get('/events', { params })` through TanStack Query with a key from `query-keys.ts`.
3. The component renders skeleton / error / empty / data.
4. A mutation hook (`useCreateOrder`) calls the API, shows a toast, and invalidates the affected keys.

## Auth flow

```text
page load → AuthProvider status 'loading'
          → token in localStorage?  no → 'unauthenticated'
                                    yes → GET /auth/me → ok → 'authenticated'
                                                       → 401 → clear token → 'unauthenticated'
PrivateRoute: loading → skeleton · unauthenticated → /login?next=<path> · authenticated → children
```

Details in `05-AUTH-AND-ROUTE-GUARDS.md`.

## Environment

Only `NEXT_PUBLIC_*` values: API URL and the Firebase web config. See `08-ENV-AND-DEPLOYMENT.md`.

## Not used

No Redux or Zustand, no component library, no `next-auth`, no Next.js middleware for auth, no Server Actions for mutations, no i18n.
(The token is not a cookie, so middleware cannot see it. Keeping the whole API in the Express server also keeps the story simple for the videos.)
