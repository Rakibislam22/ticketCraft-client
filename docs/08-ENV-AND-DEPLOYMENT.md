# 08 — Environment and Deployment (client)

Covers R2.7, R5.2.

## Environment variables (`.env.local`, never committed)

| Name | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` (dev), `https://<server-host>/api` (prod) | includes `/api`, no trailing slash |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | | Firebase web config, public by design |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` | |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | | |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | | |

Everything with `NEXT_PUBLIC_` is visible to anyone who opens the site. Put no secret in it.
`src/lib/env.ts` reads and checks these in one place.

## What the owner sets up by hand (the agent must not)

1. **GitHub:** public repo `event-tickets-client`.
2. **Firebase:** the same project the server uses. Enable Google sign-in. Register a web app and copy its web config into `.env.local` and into Vercel.
   **Authorised domains:** add `localhost` and the Vercel domain (and any custom domain). A missing Vercel domain is the usual reason Google login works locally and fails live.
3. **Vercel:** import the repo. Framework preset Next.js. Add the four-plus env variables for Production (and Preview if used). Deploy.
4. **Server `CLIENT_URL`:** set it to the live Vercel origin in Render so CORS and Stripe redirects work. Redeploy the server.
   Check the current Vercel and Firebase consoles before relying on this list.

## Deploy early

Phase 0 deploys a page that calls `GET <API_URL>/health` and shows "Server: ok" or an error.
That proves CORS, env variables and both deployments before any feature exists.

## Live checks after every deploy

1. Home loads and shows events (the server may need a minute to wake).
2. Log in with each demo account. Google login on the live domain.
3. Reload a deep dashboard URL for each role (`private-route-reload-test`).
4. Run one full purchase with Stripe's test card.
5. Browser console has no CORS or mixed-content errors.

## Common problems

| Symptom | Likely cause |
|---|---|
| CORS error in console | `CLIENT_URL` on the server does not exactly match the client origin |
| Google popup: "unauthorized domain" | Vercel domain missing from Firebase authorised domains |
| API calls go to localhost on the live site | `NEXT_PUBLIC_API_URL` not set in Vercel, or set after the build (redeploy) |
| Blank page on reload of a dashboard URL | Guard redirects while `status === 'loading'`, or crash from reading `localStorage` during render |
| Stripe success page loses the session id | `success_url` on the server is missing the `{CHECKOUT_SESSION_ID}` placeholder |
| First request very slow | Free server cold start; warm it up before testing or recording |
