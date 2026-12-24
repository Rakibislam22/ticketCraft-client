# TicketCraft Web (Client)

Frontend web application for **TicketCraft**, an event ticketing platform built with Next.js (App Router), TypeScript, Tailwind CSS v4, and HeroUI.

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

## Demo Logins (Seed Data)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ticketcraft.demo` | `Password123!` |
| Organizer | `organizer1@ticketcraft.demo` | `Password123!` |
| Attendee | `attendee1@ticketcraft.demo` | `Password123!` |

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

- **Client App**: `<add-vercel-url-after-deploy>`
- **Server API**: `<add-render-url-after-deploy>`
