---
name: ui-states-check
description: Use after building or changing any screen in the client repo. Checks loading, empty, error and success states, responsive behaviour at 360/768/1280 px and basic accessibility, and records screenshots as evidence.
---

# UI states check

## Goal
Requirement R5.1: responsive on mobile, tablet and desktop, with loading, empty and error states.
Reviewers click around and look for blank screens and broken layouts.

## Steps
1. List the screens you built or changed.
2. For each screen, force every state and look at it:
   - **Loading:** throttle the network in the browser dev tools (Slow 4G) or add a temporary delay in a dev-only mock. A skeleton must appear.
   - **Empty:** use a filter or account that returns no data.
   - **Error:** stop the server or point `NEXT_PUBLIC_API_URL` at a wrong port. An error panel with Retry must appear. No raw error text, no blank page.
   - **Success:** normal data, including a long title and a long description to test wrapping.
   - **Forbidden / not found:** open the page as the wrong role and with a bad id.
3. Check three widths: 360 px, 768 px, 1280 px. Look for horizontal scroll, overlapping text, cut-off buttons, tables that do not fit.
4. Keyboard: Tab through the page. Focus is visible and the order is logical. Dialogs close with Escape.
5. Mutations: the button shows pending state, cannot be double-clicked, and a toast reports success or failure.
6. Take screenshots at 360 px and 1280 px (loading, empty and error states too if feasible) and save them in `docs/reports/screens/phase-<n>/`.
7. Fix what you find. Re-check. Commit.
8. Report as a table: Screen | Loading | Empty | Error | 360 | 768 | 1280 | Keyboard — Pass / Fail.

## Constraints
- A screen with a failing state is not done.
- Do not hide problems by removing the state; build it.
