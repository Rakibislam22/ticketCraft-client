import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  formatEventDate,
  formatMoney,
} from '@/lib/format';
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

async function FeaturedStubAndGrid() {
  const { events, isSample } = await getUpcomingEvents();
  const featured = events[0] ?? null;

  return (
    <>
      <section className="overflow-hidden rounded-[4px] border border-border bg-surface">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-rust">
              Featured Box Office · Bangladesh
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-[42px] sm:leading-[48px]">
              Live concerts, tech summits, and studio workshops.
            </h1>
            <p className="mt-3 max-w-xl text-base text-muted">
              Browse verified venues across Bangladesh with real-time seat
              inventory and instant digital ticket delivery.
            </p>

            <form
              action="/events"
              method="GET"
              className="mt-6 flex flex-col gap-2.5 sm:flex-row"
              role="search"
              aria-label="Search events"
            >
              <label htmlFor="home-search" className="sr-only">
                Search by title, venue, or city
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-outline"
                  aria-hidden="true"
                />
                <input
                  id="home-search"
                  name="q"
                  type="search"
                  placeholder="Title, venue, or city (e.g. Dhaka)..."
                  className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface py-2 pr-3 pl-9 text-base text-ink placeholder:text-outline focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
              </div>
              <Button type="submit" className="sm:px-6">
                Search Events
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
                  className="rounded-[2px] border border-border bg-surface-alt px-2.5 py-1 text-xs font-medium text-muted transition-colors duration-100 hover:border-outline hover:text-ink"
                >
                  {CATEGORY_LABELS[category]}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-border bg-surface-alt p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
            {featured ? (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                      Next on sale
                    </span>
                    <span className="rounded-[2px] border border-border bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-rust">
                      {featured.availableSeats} seats left
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                    {featured.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">
                    {featured.description}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-border pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <Calendar className="h-4 w-4 text-ink" aria-hidden="true" />
                    <span className="font-mono text-xs">
                      {formatEventDate(featured.startsAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <MapPin className="h-4 w-4 text-ink" aria-hidden="true" />
                    <span>
                      {featured.venue}, {featured.city}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-mono text-lg font-bold text-ink tabular-nums">
                      {formatMoney(featured.priceMinor, featured.currency)}
                    </span>
                    <Link
                      href={`/events/${featured.id}`}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-100 hover:bg-accent-strong"
                    >
                      <span>Select Tickets</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                    Box Office
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                    Verified event listings
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    Every listing is reviewed before going on sale. Seats are
                    reserved atomically during checkout.
                  </p>
                </div>
                <Link
                  href="/events"
                  className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
                >
                  <span>Browse Catalogue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-10" aria-labelledby="upcoming-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="upcoming-heading"
              className="font-display text-2xl font-bold tracking-tight text-ink"
            >
              Upcoming events
            </h2>
            {isSample ? (
              <p className="mt-1 font-mono text-xs text-muted">
                Showing sample demo events until the API server is connected.
              </p>
            ) : null}
          </div>

          <Link
            href="/events"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:text-accent-strong"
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
                className="inline-flex min-h-[42px] items-center rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-alt"
              >
                Browse catalogue
              </Link>
            }
          />
        )}
      </section>
    </>
  );
}

function HomeFallback() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-72 w-full" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-80 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Suspense fallback={<HomeFallback />}>
        <FeaturedStubAndGrid />
      </Suspense>

      <section
        className="border-t border-border py-10"
        aria-labelledby="how-it-works-heading"
      >
        <h2
          id="how-it-works-heading"
          className="font-display text-2xl font-bold tracking-tight text-ink"
        >
          How it works
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Find an event',
              body: 'Search by title, venue, or city and inspect live seat counts.',
            },
            {
              step: '02',
              title: 'Reserve & pay',
              body: 'Seats are held for 30 minutes while you complete card checkout via Stripe.',
            },
            {
              step: '03',
              title: 'Get your tickets',
              body: 'The server verifies payment and issues ticket codes to your dashboard.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-[4px] border border-border bg-surface p-5"
            >
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-rust">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-ink">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[4px] border border-border bg-surface-alt p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
              Organizer Studio
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              Hosting an event?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Publish events, manage seat capacity, and track ticket revenue in
              real time.
            </p>
          </div>
          <Link
            href="/register?role=organizer"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-[4px] bg-ink px-5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-neutral-800"
          >
            Sell Tickets
          </Link>
        </div>
      </section>
    </div>
  );
}
