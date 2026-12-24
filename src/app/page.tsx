import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import { DEMO_UPCOMING_EVENTS } from '@/lib/demo-events';
import { EventCard } from '@/components/events/EventCard';
import { InteractiveHero } from '@/components/home/InteractiveHero';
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

  return (
    <>
      <InteractiveHero events={events} />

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
            className="group inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:text-accent-strong"
          >
            <span>View all events</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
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
      <Skeleton className="h-80 w-full" />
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
              className="rounded-[4px] border border-border bg-surface p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-outline motion-reduce:transform-none"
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
