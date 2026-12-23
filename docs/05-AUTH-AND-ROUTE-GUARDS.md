# 05 — Auth and Route Guards (client)

Covers R2.1–R2.2, R2.6, R2.7, R5.2.

## Pieces

| File | Job |
|---|---|
| `src/lib/auth-storage.ts` | `getToken()`, `setToken()`, `clearToken()` — the only code that touches `localStorage`. Every call in try/catch (storage can throw in private mode). |
| `src/lib/api.ts` | axios instance: base URL, `Authorization` header, response interceptor for 401/403, error normaliser |
| `src/lib/auth-context.tsx` | `AuthProvider`, `useAuth()` |
| `src/lib/firebase.ts` | Firebase app init from `NEXT_PUBLIC_FIREBASE_*`, Google provider |
| `src/lib/safe-next.ts` | `safeNext(next, role)` |
| `src/components/layout/PrivateRoute.tsx` | status-based guard |
| `src/components/layout/RoleGuard.tsx` | role check, Forbidden state |

## Auth state

```ts
type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
// context value: { status, user, login, register, loginWithGoogle, logout, retry }
```

Bootstrap (inside `useEffect` in the provider):
1. `getToken()`. None → `unauthenticated`.
2. Token → `GET /auth/me`.
   - 200 → `authenticated`, store the user.
   - 401 → `clearToken()`, `unauthenticated`.
   - 403 `USER_BLOCKED` → `clearToken()`, `unauthenticated`, keep a flag so `/login` can say "Your account is blocked."
   - Network error or timeout (a sleeping free server) → stay `loading`, retry up to 3 times with a short delay, then expose an error with `retry()`.

The guard uses **status**, not `user`. `user === null` is true both while loading and when logged out, which is the classic bug that redirects on reload.

## Login, register, Google

- Email/password: `POST /auth/login` or `/auth/register` → `{ token, user }` → `setToken`, set user, status `authenticated`, then `router.replace(safeNext(next, user.role))`.
- Google: `signInWithPopup(auth, provider)` → `getIdToken()` → `POST /auth/google { idToken, role? }` → same as above. On the register page the user picks attendee or organizer first.
- Show errors from the API (`UNAUTHENTICATED` → "Invalid email or password.", `USER_BLOCKED`, `CONFLICT` → "This email is already registered."). Google popup closed by the user is not an error toast.
- Rate limit 429: "Too many attempts. Try again in a few minutes."

## Guards

```tsx
// dashboard/layout.tsx
<PrivateRoute>
  <DashboardShell>{children}</DashboardShell>
</PrivateRoute>

// dashboard/admin/layout.tsx
<RoleGuard allow={['admin']}>{children}</RoleGuard>
```

- `PrivateRoute`: `loading` → full-page skeleton. `unauthenticated` → `router.replace('/login?next=' + encodeURIComponent(pathname + search))`. `authenticated` → children.
- `RoleGuard`: wrong role → `<Forbidden/>` with a link to the user's own dashboard.
- `/payment/*` pages also use `PrivateRoute`, restricted to attendees.

## Logout

`clearToken()`, `queryClient.clear()`, status `unauthenticated`, `router.replace('/')`.

## Why the token is in localStorage (text for the README)

The client (Vercel) and the API (Render) are on different domains. Browsers restrict cross-site
cookies, so a cookie-based session would be fragile in this setup. So the JWT is stored in
`localStorage` and sent in the `Authorization: Bearer` header. The cost: JavaScript on the page
can read it, so an XSS bug would expose it. I reduce that risk by never rendering user HTML,
keeping third-party scripts to a minimum and letting the server re-check the user's role and
blocked status on every request. With one domain I would use an httpOnly cookie instead.

## Hydration and storage pitfalls

- Never read `localStorage` while rendering. Server render has no `localStorage`, so values differ and React warns about hydration.
- Do not branch UI on `typeof window`. Use the provider's `status`.
- Next.js middleware cannot read `localStorage`, so private routes are protected on the client (UX) and on the server (real security).

## Tests

`safe-next.test.ts` (see `45-testing.md`) and the `private-route-reload-test` skill.
