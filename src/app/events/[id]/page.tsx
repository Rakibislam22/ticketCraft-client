import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  User as UserIcon,
} from 'lucide-react';
import type { Event } from '@/types/api';
import { CATEGORY_LABELS, formatEventDate, formatMoney } from '@/lib/format';
import { DEMO_UPCOMING_EVENTS } from '@/lib/demo-events';
import { Skeleton } from '@/components/ui/Skeleton';
import { BuyPanel } from '@/components/events/BuyPanel';

async function getEventById(
  id: string,
): Promise<{ event: Event; isFuture: boolean } | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    const found = DEMO_UPCOMING_EVENTS.find((item) => item.id === id) ?? null;
    if (!found) {
      return null;
    }
    return {
      event: found,
      isFuture: new Date(found.startsAt).getTime() > Date.now(),
    };
  }

  try {
    const res = await fetch(`${apiUrl}/api/events/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return null;
    }
    const event = (await res.json()) as Event;
    return {
      event,
      isFuture: new Date(event.startsAt).getTime() > Date.now(),
    };
  } catch {
    return null;
  }
}

async function EventDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getEventById(id);

  if (!result) {
    notFound();
  }

  const { event, isFuture } = result;
  const isSoldOut = event.availableSeats === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 sm:py-10 lg:pb-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/events"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Events</span>
        </Link>

        <span className="font-mono text-xs uppercase tracking-wider text-outline">
          EVENT ID · {event.id.slice(-8).toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-[4px] border border-border bg-surface-alt">
            {event.imageUrl ? (
              // Organizer-supplied image URLs can come from any external host.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.imageUrl}
                alt={event.title}
                className="aspect-video w-full object-cover"
              />
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 text-muted">
                <span className="font-mono text-xs uppercase tracking-wider text-outline">
                  {CATEGORY_LABELS[event.category]} · {event.city}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[2px] border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                {CATEGORY_LABELS[event.category]}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                  isSoldOut
                    ? 'bg-red-50 text-danger'
                    : 'bg-amber-50 text-warning'
                }`}
              >
                {isSoldOut ? 'Sold out' : `${event.availableSeats} seats left`}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-[34px] sm:leading-[40px]">
              {event.title}
            </h1>

            <p className="whitespace-pre-line text-base leading-relaxed text-muted">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-[4px] border border-border bg-surface p-5 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-muted">Date & Time</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-ink">
                  {formatEventDate(event.startsAt, true)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-muted">Venue</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {event.venue}, {event.city}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-muted">Organizer</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {event.organizer.name}
                </p>
              </div>
            </div>
          </div>

          <section className="rounded-[4px] border border-border bg-surface p-5">
            <h2 className="font-display text-base font-bold text-ink">
              Entry & Seat Policy
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  Seats are held for 30 minutes upon proceeding to checkout.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  Confirmed orders issue digital ticket codes in your dashboard.
                </span>
              </li>
            </ul>
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-6">
            <BuyPanel initialEvent={event} isFuture={isFuture} />
          </div>
        </div>
      </div>

      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-border bg-surface px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted">Price per ticket</p>
            <p className="font-mono text-base font-bold text-ink tabular-nums">
              {formatMoney(event.priceMinor, event.currency)}
            </p>
          </div>
          <a
            href="#buy-panel"
            className="inline-flex min-h-[42px] items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Select Tickets
          </a>
        </div>
      </div>
    </div>
  );
}

export default function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <Skeleton className="mb-6 h-8 w-36" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <Skeleton className="h-64 w-full lg:col-span-4" />
          </div>
        </div>
      }
    >
      <EventDetailsContent params={params} />
    </Suspense>
  );
}
