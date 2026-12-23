import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin, User as UserIcon } from 'lucide-react';
import type { Event } from '@/types/api';
import { CATEGORY_LABELS, formatEventDate, formatMoney } from '@/lib/format';
import { DEMO_UPCOMING_EVENTS } from '@/lib/demo-events';
import { Badge } from '@/components/ui/Badge';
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:py-10 lg:pb-12">
      <div className="mb-6">
        <Link
          href="/events"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to events</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-[8px] border border-border bg-surface-alt">
            {event.imageUrl ? (
              // Organizer-supplied image URLs can come from any external host.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.imageUrl}
                alt={event.title}
                className="aspect-video w-full object-cover"
              />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center text-sm text-muted">
                {CATEGORY_LABELS[event.category]} event
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Badge tone="neutral">{CATEGORY_LABELS[event.category]}</Badge>
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {event.title}
            </h1>

            <div className="space-y-2 pt-2 text-sm text-muted">
              <p className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                <span>{formatEventDate(event.startsAt, true)}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                <span>
                  {event.venue}, {event.city}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <UserIcon className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                <span>Organized by {event.organizer.name}</span>
              </p>
            </div>
          </div>

          <section
            className="border-t border-border pt-6"
            aria-labelledby="about-event-heading"
          >
            <h2
              id="about-event-heading"
              className="text-lg font-semibold text-ink"
            >
              About this event
            </h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink">
              {event.description}
            </p>
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <BuyPanel initialEvent={event} isFuture={isFuture} />
          </div>
        </div>
      </div>

      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-border bg-surface px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted">Price per ticket</p>
            <p className="text-base font-semibold text-ink tabular-nums">
              {formatMoney(event.priceMinor, event.currency)}
            </p>
          </div>
          <a
            href="#buy-panel"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-accent px-5 text-sm font-medium text-white hover:bg-accent-strong"
          >
            Buy tickets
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
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Skeleton className="mb-6 h-8 w-36" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      }
    >
      <EventDetailsContent params={params} />
    </Suspense>
  );
}
