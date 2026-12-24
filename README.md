# TicketCraft Web (Client)

Frontend web application for **TicketCraft**, an event ticketing platform built with Next.js (App Router), TypeScript, Tailwind CSS v4, and HeroUI.

## Demo Logins (Seed Data)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ticketcraft.demo` | `Password123!` |
| Organizer | `organizer1@ticketcraft.demo` | `Password123!` |
| Attendee | `attendee1@ticketcraft.demo` | `Password123!` |

## Problem & Solution

Attendees need a clear place to browse upcoming events, check real-time seat counts, and complete checkout safely, while organizers and admins need role-scoped workspaces to manage events, users, and payments. All pricing, seat counts, and payment confirmations are enforced by the backend API (`docs/04-API-CONTRACT.md`).

## Roles & Features

- **Public**: Landing page with interactive auto-sliding spotlight, `/events` catalogue with URL-synced server-side search/filter/sort/pagination, and `/events/[id]` details with live seat polling.
- **Attendee (`/dashboard/attendee`)**: Overview stats, order history, resume/cancel pending orders, delete cancelled/expired orders, view ticket codes, and Stripe return pages (`/payment/success`, `/payment/cancel`).
- **Organizer (`/dashboard/organizer`)**: Overview stats, event list, create/edit event forms (`react-hook-form` + `zod`, Dhaka time input), mark events completed, and delete events.
- **Admin (`/dashboard/admin`)**: Platform stats, user role & block/unblock management, event moderation (with details modal and required rejection reason), and all-payments table.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, `@heroui/react`, `lucide-react`, `sonner`
- **Data & Forms**: TanStack Query, `axios`, `react-hook-form`, `zod`
- **Auth**: Email/password + Google OAuth 2.0 (`@react-oauth/google`)

## Token Storage & Auth Design Decision

The client (Vercel) and the API server (Render) are deployed on different domains. Because browsers restrict cross-site cookies, I stored the JWT in `localStorage` (isolated in `src/lib/auth-storage.ts`) and sent it via the `Authorization: Bearer <token>` header. The trade-off is that JavaScript on the page can read `localStorage`, so an XSS vulnerability would expose the token. To mitigate this, user-supplied text is never rendered with `dangerouslySetInnerHTML`, and the server re-verifies the user's role and `blocked` status from the database on every private request. If both apps shared one domain, I would use an `httpOnly` cookie instead.

## Project Structure

```text
ticket-craft-client/
└── src/
    ├── app/
    │   ├── error.tsx                 # Global error boundary
    │   ├── globals.css               # Tailwind v4 theme tokens and base styles
    │   ├── layout.tsx                # Root layout, fonts, Navbar, Footer, AppProviders
    │   ├── not-found.tsx             # 404 page
    │   ├── page.tsx                  # Landing page with spotlight and upcoming events
    │   ├── events/
    │   │   ├── page.tsx              # Public catalogue with URL-synced filters and pagination
    │   │   └── [id]/
    │   │       └── page.tsx          # Event details and ticket purchase view
    │   ├── login/
    │   │   └── page.tsx              # Email/password and Google OAuth sign-in page
    │   ├── register/
    │   │   └── page.tsx              # Attendee/organizer registration page
    │   ├── payment/
    │   │   ├── cancel/
    │   │   │   └── page.tsx          # Stripe Checkout cancel return page
    │   │   └── success/
    │   │       └── page.tsx          # Stripe Checkout confirmation and ticket pass page
    │   └── dashboard/
    │       ├── layout.tsx            # Protected dashboard shell with sticky role sidebar
    │       ├── page.tsx              # Redirects to the user's role-specific dashboard
    │       ├── admin/                # Admin overview, users, event moderation, and payments
    │       ├── attendee/             # Attendee overview, orders, and QR ticket pass details
    │       └── organizer/            # Organizer overview, my events, create, and edit event
    ├── components/
    │   ├── auth/
    │   │   └── GoogleSignInButton.tsx # Full-page Google OAuth 2.0 redirect button
    │   ├── charts/
    │   │   └── DashboardCharts.tsx   # Recharts line and bar charts for organizer/admin
    │   ├── events/
    │   │   ├── BuyPanel.tsx          # Quantity selector, live SSE seats, checkout trigger
    │   │   ├── EventCard.tsx         # Event summary card
    │   │   ├── EventForm.tsx         # Create/edit event form (react-hook-form + zod)
    │   │   ├── EventsCatalogue.tsx   # Search, category/city/price/date filters, sort, grid
    │   │   └── SeatMeter.tsx         # Available vs. total seats progress indicator
    │   ├── home/
    │   │   └── InteractiveHero.tsx   # Auto-sliding spotlight card with prev/next controls
    │   ├── layout/
    │   │   ├── DashboardShell.tsx    # Sticky sidebar navigation and mobile drawer
    │   │   ├── Footer.tsx            # Site footer (hidden on /dashboard/* routes)
    │   │   ├── Navbar.tsx            # Sticky top navigation bar and auth menu
    │   │   ├── PrivateRoute.tsx      # Redirects unauthenticated users to /login
    │   │   └── RoleGuard.tsx         # Enforces allowed user roles per dashboard route
    │   ├── orders/
    │   │   └── TicketPassList.tsx    # Printable QR entry passes (qrcode.react)
    │   ├── providers/
    │   │   └── AppProviders.tsx      # QueryClientProvider, AuthProvider, and Toaster
    │   └── ui/
    │       ├── Badge.tsx             # Status badge
    │       ├── Button.tsx            # HeroUI button wrapper
    │       ├── ConfirmDialog.tsx     # Confirmation modal for destructive/moderation actions
    │       ├── EmptyState.tsx        # Empty list state with optional reset action
    │       ├── ErrorState.tsx        # Error state with retry action
    │       ├── Input.tsx             # Form text input
    │       ├── Pagination.tsx        # Server-side page controls
    │       ├── Select.tsx            # Form select input
    │       ├── Skeleton.tsx          # Loading placeholder
    │       ├── StatTile.tsx          # Dashboard KPI card
    │       └── Textarea.tsx          # Form textarea input
    ├── lib/
    │   ├── api.ts                    # Axios instance with Bearer token interceptor
    │   ├── auth-context.tsx          # Auth state, login, Google OAuth callback, logout
    │   ├── auth-storage.ts           # localStorage token persistence helpers
    │   ├── demo-events.ts            # Fallback showcase data
    │   ├── env.ts                    # Public environment variable readers
    │   ├── format.ts                 # Currency and Asia/Dhaka date/time formatters
    │   ├── query-keys.ts             # TanStack Query key builders
    │   ├── safe-next.ts              # Open-redirect guard for post-login redirects
    │   └── schemas.ts                # Shared Zod schemas for forms
    └── types/
        └── api.ts                    # TypeScript interfaces matching the server API contract
```

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy on Vercel

1. Import the `ticket-craft-client` repository in Vercel.
2. Set environment variables:
   - `NEXT_PUBLIC_API_URL`: Your live Render server URL (no trailing slash)
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Your Google OAuth Web Client ID
3. Add the Vercel domain to **Authorized JavaScript origins** in Google Cloud Console and to `CLIENT_URL` on Render.

## Live Links

- **Client App**: https://ticket-craft-client.vercel.app
- **Server API**: https://ticketcraft-server.onrender.com
