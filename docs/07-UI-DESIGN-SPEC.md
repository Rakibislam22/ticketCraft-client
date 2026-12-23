# 07 — UI Design Spec

There are no mockups. This file is the design. Keep it simple, readable and not template-looking
(see Part C of the `unslop` skill).

## Direction

A ticketing site for events in Bangladesh. Calm, clear, a little warm. Information first:
date, place, price and seats left should be readable at a glance. One accent colour.

## Tokens (CSS variables in `globals.css`, mapped in the Tailwind config)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#fafaf7` | page background |
| `--surface` | `#ffffff` | cards, panels |
| `--surface-alt` | `#f1efe8` | table headers, subtle blocks |
| `--border` | `#e4e2da` | borders, dividers |
| `--ink` | `#16181d` | text |
| `--muted` | `#5b6170` | secondary text |
| `--accent` | `#c2410c` | primary buttons, links, active menu |
| `--accent-strong` | `#9a3412` | button hover |
| `--accent-tint` | `#ffedd5` | accent backgrounds |
| `--success` | `#15803d` | paid, on sale |
| `--warning` | `#b45309` | pending |
| `--danger` | `#b91c1c` | errors, rejected, delete |
| `--info` | `#1d4ed8` | completed |

Check text/background contrast at 4.5:1 or better. Dark mode is not required.

Type: one family through `next/font` (for example Inter). Sizes: 14/16 body, 20 and 24–32 headings.
Line height 1.5. Numbers in tables use tabular figures. Radius 8 px for cards and inputs, 6 px for badges. One subtle shadow for raised cards; no glow effects, no gradient backgrounds.

## Layout

- Max content width 1152 px on public pages, centred, 16 px side padding on mobile.
- Home: a plain hero (heading, one line of text, search box), then upcoming events, then three-step explainer.
- Event grid: 1 / 2 / 3 columns at the default breakpoints.
- Details page: two columns on `lg` (content left, sticky `BuyPanel` right); single column on mobile with the buy panel after the summary and a sticky bottom bar showing price and a "Buy tickets" button that scrolls to it.
- Dashboard: sidebar 240 px on `lg+`, drawer below. Content area with a page title and a primary action at the top right (for example "Create event").

## Components

| Component | Notes |
|---|---|
| `Button` | variants `primary`, `secondary`, `danger`, `ghost`; `loading` prop; min height 44 px |
| `Input`, `Select`, `Textarea` | label, hint, error text, `aria-describedby` |
| `Badge` / `StatusBadge` | text label always; tone from the table in `06` |
| `Card` | surface, border, padding 16–24 px |
| `StatTile` | label, big number, optional hint; skeleton variant |
| `EventCard` | image (aspect 16:9, fallback block with category icon), category, title (2 lines max), date, venue + city, price, `SeatMeter` |
| `SeatMeter` | "N seats left" text plus a thin bar; "Sold out" state |
| `Skeleton` | shape matches the content it replaces |
| `EmptyState`, `ErrorState` | icon, sentence, action button |
| `ConfirmDialog` | title, description, confirm and cancel buttons, focus trap, Escape closes |
| `Pagination` | previous / next and page numbers; shows "Showing 1–9 of 42" |
| `Countdown` | `mm:ss` until `expiresAt` |
| Charts | Recharts bar and line, one colour from tokens, axis labels, an accessible text summary below ("Tickets sold: 120 in the last 14 days") |

## Pages with specific notes

- **Events listing:** filter bar on top for mobile (collapsible "Filters" button), left sidebar on desktop. Active filters shown as removable chips. Clear all.
- **Forms:** one column, labels above inputs, helper text for seats and price rules, "Dhaka time" label by the date input. Primary button at the end, disabled while submitting.
- **Tables:** header with `--surface-alt`, row hover, status badges, cards below `md` (see `30-ui-states-responsive.md`).
- **Auth pages:** centred card, short heading, Google button above the email form with an "or" divider.

## Copy (examples; keep this tone)

- Empty events: "No events match these filters." / "Clear filters"
- Empty orders: "You have no orders yet." / "Browse events"
- Server asleep: "The server is waking up. This can take up to a minute."
- Sold out: "Sold out"
- Pending event: "Awaiting admin approval. You can edit it while you wait."
- Forbidden: "This page is for organizers. Go to your dashboard."

## Seed content tone (server seed script; keep in mind for screenshots)

Realistic events: a Dhaka tech meetup, a Chattogram music night, a Sylhet food festival, a Rajshahi
book fair talk, a cricket fan screening. Prices from free to a few thousand taka equivalents. README states the data is demo data.

## Avoid

Purple-blue gradients, glass cards everywhere, emoji icons, "Elevate your experience" headings,
fake counters ("10K+ happy customers"), fake reviews, stock-photo testimonials, identical oversized rounded cards.
