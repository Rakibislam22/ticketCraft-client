# Guardrails (always on)

Applies to every task in this repository.

## Trust boundaries
- Server data is the truth. The client shows prices, totals, seats and statuses exactly as the API returns them.
- Never send a price, total, role or status the server should compute. Send only what the contract lists (`eventId`, `quantity`, form fields).
- Role-based hiding is a convenience. Do not rely on it for protection.

## Secrets and configuration
- Only `NEXT_PUBLIC_*` variables exist in this repo: API URL and the Firebase web config. They are public by design.
- No Stripe secret key, JWT secret, Firebase private key, service-account JSON or database string anywhere in this repo.
- `.env.local` is in `.gitignore` before the first commit. `.env.example` has placeholders.
- Read env values in one file (`src/lib/env.ts`) and fail loudly in development if one is missing.

## Content safety
- No `dangerouslySetInnerHTML`. Render user text as text.
- Organizer-provided `imageUrl` is shown with a plain `<img>` and a fallback; never as a link target without `rel="noopener noreferrer"`.
- Never log tokens, passwords or full API error bodies containing user data.

## Verification before claiming
- Do not state that a Next.js, TanStack Query, Firebase, Recharts or Tailwind feature behaves a certain way unless you checked the official docs in this session. Record it in `docs/source-register.md`.
- Do not say "works" without running it. Show the command output or a screenshot.

## Safety defaults
- No destructive commands without owner approval.
- No weakening, skipping or deleting tests to get green.
- Demo data only. No real names, emails or card numbers. Stripe test card only.

## Scans to run before each phase report
```bash
grep -rnE "dangerouslySetInnerHTML|console\.log|debugger" src
grep -rn "localStorage" src | grep -v "src/lib/auth-storage.ts"
grep -rnE "sk_(live|test)_|whsec_|BEGIN PRIVATE KEY" . --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git --exclude=.env.local
```
