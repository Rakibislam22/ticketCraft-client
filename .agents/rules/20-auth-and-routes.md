# Auth and route rules (apply to `src/lib/**`, `src/app/dashboard/**`, `src/app/(auth)/**`)

Docs: `docs/05-AUTH-AND-ROUTE-GUARDS.md`.

## Auth provider
- `AuthProvider` exposes `{ status, user, login, register, loginWithGoogle, logout }`.
- `status` is `'loading' | 'authenticated' | 'unauthenticated'`. It starts as `'loading'`.
- On mount (in an effect, never during server render): read the token from `auth-storage`.
  No token → `unauthenticated`. Token → call `GET /auth/me`: success → `authenticated`; 401/403 → clear token → `unauthenticated`.
  Network error or server waking up → stay `loading` for a few retries, then show an error state with a retry button. Do not log the user out because the server was slow.
- Reading `localStorage` during render causes hydration mismatches. Do it only in effects or event handlers.

## API client (`src/lib/api.ts`)
- One axios instance, base URL from env, adds `Authorization: Bearer <token>` when a token exists.
- Response interceptor: on 401 `UNAUTHENTICATED` or `TOKEN_EXPIRED` clear the token and set the user to null (guards then redirect). On 403 `USER_BLOCKED` clear the token and show "Your account is blocked." on the login page.
- Normalise errors to `{ code, message, status, fields? }` so forms and toasts read one shape.

## Guards
- `PrivateRoute` (used by the dashboard layout): `loading` → full-page skeleton; `unauthenticated` → `router.replace('/login?next=' + encodeURIComponent(path))`; `authenticated` → render children.
- `RoleGuard allow={['admin']}`: wrong role → render a Forbidden state with a link to the user's own dashboard. Do not redirect silently.
- `/login` and `/register` for an already logged-in user redirect to their dashboard.

## `next` redirect
- After login/register/Google: `router.replace(safeNext(next, user.role))`.
- `safeNext(next, role)` returns `next` only if it is a string that starts with `/`, does not start with `//` or `/\`, and has no scheme. Otherwise `/dashboard`.
- Unit test it (`src/lib/safe-next.test.ts`).

## Role landing
- `/dashboard` is a client page that redirects by role: attendee → `/dashboard/attendee`, organizer → `/dashboard/organizer`, admin → `/dashboard/admin`.

## Google login
- Firebase web SDK: `signInWithPopup` with the Google provider, `user.getIdToken()`, then `POST /auth/google { idToken, role? }`. Our JWT replaces Firebase as the session; do not keep Firebase auth state as the source of truth.
- Registration page lets a new Google user choose attendee or organizer before pressing the Google button.
- Handle popup closed, popup blocked and network errors with a clear message.

## Logout
- Clear the token, clear the TanStack Query cache, go to `/`.

## Token storage
- One key, `et_token`, read/written only in `src/lib/auth-storage.ts`. The reason and trade-off are in `docs/05-AUTH-AND-ROUTE-GUARDS.md` and go into the README.
