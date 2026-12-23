# UI states and responsive rules (apply to `src/components/**`, `src/app/**`)

Docs: `docs/07-UI-DESIGN-SPEC.md`. Requirement: R5.1.

## Every data view has four states
1. **Loading** — skeleton shaped like the content (not a lone spinner), for lists, cards, tables and stat tiles.
2. **Empty** — a sentence that says what is missing and what to do ("No events match these filters." + a Clear filters button).
3. **Error** — what failed in plain words, the API message if it is safe, and a Retry button. Server asleep: "The server is waking up. This can take up to a minute." with auto-retry.
4. **Success** — the data.

Mutations (buy, cancel, approve, block) show a pending state on the button, disable it, and finish with a toast and updated data.

## Responsive
- Test at 360 px, 768 px and 1280 px. No horizontal page scroll at 360 px.
- Mobile first. Breakpoints use Tailwind defaults.
- Navbar collapses into a menu below `md`. Dashboard sidebar becomes a drawer below `lg`.
- Event grid: 1 column on mobile, 2 on tablet, 3 on desktop.
- Filters: a collapsible panel or drawer on mobile, a sidebar on desktop.
- Tables become stacked cards below `md`, or sit in a horizontally scrollable container with the first column sticky. Prefer cards for orders and events.
- Touch targets at least 44 × 44 px. Inputs 16 px font or larger so iOS does not zoom.

## Accessibility basics
- Every input has a visible label (or `aria-label` for icon buttons). Errors are text under the field and linked with `aria-describedby`.
- Visible focus ring. Keyboard can reach every action. Dialogs trap focus and close on Escape.
- Status is never colour alone: badges carry text ("Paid", "Pending").
- Images have `alt` text (event title). Decorative icons are `aria-hidden`.
- Colour contrast at least 4.5:1 for body text.

## Copy
- Buttons say the action: "Pay with card", "Cancel order", "Approve event".
- Money and dates come from `src/lib/format.ts`. Dates show in Asia/Dhaka time with the zone abbreviation on the details page.
- Say what will happen: "Seats are held for 30 minutes while you pay."

## Check before reporting
Use the `ui-states-check` skill on each new screen. Attach 360 px and desktop screenshots to the phase report.
