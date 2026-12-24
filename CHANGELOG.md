# Changelog

All notable changes to **Event Tickets Web (client)** are recorded here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Dates are `YYYY-MM-DD` in `Asia/Dhaka`.

## How to write an entry

- Add the line under `[Unreleased]` in the **same commit** as the change.
- One line per change, written for a reader who did not see the code: what changed and the effect.
- Categories: **Added**, **Changed**, **Fixed**, **Removed**, **Security**, **Breaking**,
  **Contract** (API contract change; the server repo gets the same line), **Decisions**, **Docs**.
- Add the requirement ID when it applies, for example `(R2.6)`.
- Never put secrets, tokens, real emails or card data in an entry.
- Before submission: rename `[Unreleased]` to `[1.0.0] — YYYY-MM-DD` and start a new empty `[Unreleased]`.

---

## [Unreleased]

### Added
- Client environment setup (`.env.example`, `src/lib/env.ts`) connecting `NEXT_PUBLIC_API_URL` to the backend API.
- Agent setup for the client: `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, rules, skills (including `unslop`), workflows and docs `01`–`11`.
- API contract v1.0 in `docs/04-API-CONTRACT.md`, shared with the server repo.
- Landing page (`/`), `Navbar`, `Footer`, `EventCard`, `SeatMeter`, and UI primitives (`Button`, `Badge`, `Input`, `Select`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorState`) (R5.1).
- Public events catalogue (`/events`) with URL-synced search, filters, sort, and server-side pagination (R3.3).
- Event details page (`/events/[id]`) with Dhaka time formatting, `SeatMeter`, mobile sticky bar, and `BuyPanel` (`POST /orders` -> Stripe redirect) (R4.1).
- Auth foundation (`auth-storage.ts`, `safe-next.ts`, `api.ts`, `auth-context.tsx`, `schemas.ts`, `AppProviders.tsx`) and `/login`, `/register` pages (R2.1, R2.6) (needs owner review).
- Dashboard shell, `PrivateRoute`, `RoleGuard`, `/dashboard` redirect, `StatTile`, `ConfirmDialog`, and `Textarea` (R1.1, R1.2, R2.6).
- Admin dashboard (`/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/events`, `/dashboard/admin/payments`) (R1.4, R4.4).
- Organizer dashboard (`/dashboard/organizer`, `/dashboard/organizer/events`, `/dashboard/organizer/events/new`, `/dashboard/organizer/events/[id]/edit`) (R3.1, R3.4).
- Attendee dashboard (`/dashboard/attendee`, `/dashboard/attendee/orders`, `/dashboard/attendee/orders/[id]`) and Stripe return pages (`/payment/success`, `/payment/cancel`) (R1.3, R4.1, R4.2, R4.4).
- Printable QR entry passes (`TicketPassList.tsx`, `qrcode.react`) on order detail (`/dashboard/attendee/orders/[id]`) and `/payment/success` pages.
- Real-time `EventSource` seat subscription in `BuyPanel.tsx` (`GET /api/events/:id/stream`) so seat counts update live without reloading (R4.3).
- Recharts line and bar charts (`DashboardCharts.tsx`) on Organizer Overview (`/dashboard/organizer`) and Admin Platform Overview (`/dashboard/admin`) (R1.3).
- Custom `not-found.tsx` and `error.tsx` pages and production `README.md` for Vercel deployment (R5.1, R5.4).
- Event details modal on `/dashboard/admin/events` so admins can inspect all event fields (image, description, venue, Dhaka time, seats, price, organizer) before approving or rejecting.
- Interactive hero spotlight (`InteractiveHero.tsx`) with prev/next event switching and subtle hover micro-animations on cards, category chips, and links.
- Google OAuth sign-in using full-page redirect flow (`GoogleSignInButton.tsx`, `auth-context.tsx`) so browser popup blockers never block login (R2.2) (needs owner review).

### Changed
- Made `Navbar` sticky (`sticky top-0 z-30`), removed the duplicate `TicketCraft` logo from the dashboard sidebar, and sized the sticky sidebar to `h-[calc(100vh-4rem)]` below the navbar so the user logout bar stays visible.
- Hid the site footer on `/dashboard/*` routes and made the desktop dashboard sidebar full-screen height (`h-screen`) and sticky (`sticky top-0`).
- Redesigned the entire UI to match the Espresso & Sage Studio design system (`Space Grotesk`, `Instrument Sans`, `Space Mono`, `#FAF9F6` ground, `#2A4900` primary, `#A53C19` burnt-rust accents, `4px` modular grid, and `1px` borders).
- Adopted HeroUI (`@heroui/react@3.2.9`, `@heroui/styles@3.2.9`) for `Button`, `Skeleton`, `Badge`, and `EventCard`, with `#2A4900` as primary color and black as secondary color.

### Fixed
- Wrapped `HomePage` upcoming events fetch in `<Suspense>` in `src/app/page.tsx` to satisfy Next.js 16 `cacheComponents` prerendering.

### Decisions
- Defaults D1–D14 proposed in `docs/decisions.md`; none confirmed by the owner yet.
- `D6-v2` in `docs/decisions.md`: switched Google login method from Firebase to Google OAuth 2.0 (`@react-oauth/google`).

### Docs
- Added the `src/` project structure tree to `README.md`.
