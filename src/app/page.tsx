import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, CreditCard, Search, TicketCheck } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/format';
import { DEMO_UPCOMING_EVENTS } from '@/lib/demo-events';
import { EventCard } from '@/components/events/EventCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

async function getUpcomingEvents(): Promise<{
  events: Event[];
  isSample: boolean;
}> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return { events: DEMO_UPCOMING_EVENTS, isSample: true };
  }

  try {
    const res = await fetch(`${apiUrl}/api/events?limit=6&sort=date_asc`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return { events: [], isSample: false };
    }
    const payload = (await res.json()) as PaginatedResponse<Event>;
    return { events: payload.data ?? [], isSample: false };
  } catch {
    return { events: [], isSample: false };
  }
}

const STEPS = [
  {
    step: '01',
    title: 'Find an event',
    description:
      'Search by title, venue, or city and check how many seats are left before you buy.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Pay online',
    description:
      'Your seats are held for 30 minutes while you complete card checkout with Stripe.',
    icon: CreditCard,
  },
  {
    step: '03',
    title: 'Get your ticket',
    description:
      'The server verifies payment and adds your ticket codes to your order history.',
    icon: TicketCheck,
  },
];

async function UpcomingEventsSection() {
  const { events, isSample } = await getUpcomingEvents();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="upcoming-heading"
            className="text-2xl font-semibold tracking-tight text-ink"
          >
            Upcoming events
          </h2>
          {isSample ? (
            <p className="mt-1 text-xs text-muted">
              Showing sample demo events until the API server is connected.
            </p>
          ) : null}
        </div>

        <Link
          href="/events"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-strong"
        >
          <span>View all events</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {events.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <EmptyState
          message="No upcoming events are listed right now."
          action={
            <Link
              href="/events"
              className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-alt"
            >
              Browse catalogue
            </Link>
          }
        />
      )}
    </>
  );
}

function UpcomingEventsFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-72 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <section className="border-b border-border pb-10 sm:pb-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Book tickets for events across Bangladesh
          </h1>
          <p className="mt-3 text-base text-muted">
            Check live seat availability, reserve your spot, and pay online with
            instant order confirmation.
          </p>

          <form
            action="/events"
            method="GET"
            className="mt-6 flex flex-col gap-3 sm:flex-row"
            role="search"
            aria-label="Search events"
          >
            <label htmlFor="home-search" className="sr-only">
              Search by event, venue, or city
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="home-search"
                name="q"
                type="search"
                placeholder="Search by event, venue, or city (e.g. Dhaka)"
                className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface py-2 pr-3 pl-10 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
            </div>
            <Button type="submit" className="sm:px-6">
              Search events
            </Button>
          </form>

          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            aria-label="Browse by category"
          >
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/events?category=${category}`}
                className="inline-flex min-h-[36px] items-center rounded-[6px] border border-border bg-surface px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-ink/30 hover:bg-surface-alt"
              >
                {CATEGORY_LABELS[category]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12" aria-labelledby="upcoming-heading">
        <Suspense fallback={<UpcomingEventsFallback />}>
          <UpcomingEventsSection />
        </Suspense>
      </section>

      <section
        className="border-t border-border py-10 sm:py-12"
        aria-labelledby="how-it-works-heading"
      >
        <h2
          id="how-it-works-heading"
          className="text-2xl font-semibold tracking-tight text-ink"
        >
          How it works
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-[8px] border border-border bg-surface p-5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-accent tabular-nums">
                    STEP {item.step}
                  </span>
                  <Icon className="h-4 w-4 text-muted" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        className="rounded-[8px] border border-border bg-surface-alt p-6 sm:p-8"
        aria-labelledby="organizer-cta-heading"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2
              id="organizer-cta-heading"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              Hosting an event?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Create an organizer account to publish events, track ticket sales,
              and manage seat capacity.
            </p>
          </div>
          <Link
            href="/register?role=organizer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[8px] bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Sell tickets
          </Link>
        </div>
      </section>
    </div>
  );
}
