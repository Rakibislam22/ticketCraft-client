# Next.js structure rules (apply when editing `src/**`)

Docs: `docs/02-ARCHITECTURE.md`, `docs/03-PAGES-AND-NAVIGATION.md`.

## Folders
```text
src/app/              routes (App Router). Pages stay thin.
src/components/ui/    Button, Input, Select, Badge, Card, StatTile, Skeleton, EmptyState, ErrorState, ConfirmDialog, Pagination
src/components/       layout/, events/, orders/, dashboard/, charts/
src/hooks/            TanStack Query hooks: use-events.ts, use-orders.ts, use-admin.ts, ...
src/lib/              api.ts, auth-storage.ts, auth-context.tsx, firebase.ts, env.ts, format.ts, safe-next.ts, schemas.ts, query-keys.ts
src/types/api.ts      types mirroring docs/04-API-CONTRACT.md
```

## Server vs client components
- Default to server components. Add `'use client'` only for state, effects, event handlers, browser APIs, TanStack Query or the auth context.
- Public event details page: a server component fetches the event (`fetch` with `cache: 'no-store'`), sets metadata, and renders a client `BuyPanel`. If the server fetch fails, render an error state, not a crash.
- Everything under `/dashboard`, `/payment`, the listing filters and forms is client-side.

## Routing
- Route groups: `(public)` and `(auth)` are folders for organisation only.
- Dashboard layout (`src/app/dashboard/layout.tsx`) wraps the shell and the auth guard. Each role section has its own `layout.tsx` with `RoleGuard`.
- Add `loading.tsx` and `error.tsx` where a route fetches data. Add a custom `not-found.tsx`.
- Dynamic ids come from `params`. Validate nothing here; the API returns 404 and the page shows a not-found state.

## Data
- Client data through hooks in `src/hooks/` built on one axios instance (`src/lib/api.ts`). Query keys come from `src/lib/query-keys.ts`.
- Mutations invalidate the exact keys they change.
- No `useEffect` for fetching. No duplicate state copies of server data.

## Images
- Event images use a plain `<img loading="lazy">` with a fixed aspect ratio and an `onError` fallback block, because organizers supply any URL and `next/image` needs a domain allow-list. Add a one-line comment for the ESLint override.

## Styling
- Tailwind utility classes. Design tokens as CSS variables in `globals.css` and mapped in the Tailwind config (see `docs/07-UI-DESIGN-SPEC.md`). No hard-coded hex values in components.
- Fonts through `next/font`. One family.

## Size limits
- Page files under about 150 lines (move parts to components). Components under about 200 lines.
