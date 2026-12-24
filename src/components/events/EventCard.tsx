import Link from 'next/link';
import {
  Briefcase,
  Cpu,
  GraduationCap,
  Music,
  Palette,
  Tag,
  Trophy,
  Utensils,
} from 'lucide-react';
import { Card } from '@heroui/react';
import type { Category, Event } from '@/types/api';
import { CATEGORY_LABELS, formatEventDate, formatMoney } from '@/lib/format';

interface EventCardProps {
  event: Event;
}

const CATEGORY_ICONS: Record<Category, typeof Music> = {
  music: Music,
  tech: Cpu,
  sports: Trophy,
  food: Utensils,
  art: Palette,
  business: Briefcase,
  education: GraduationCap,
  other: Tag,
};

export function EventCard({ event }: EventCardProps) {
  const CategoryIcon = CATEGORY_ICONS[event.category] ?? Tag;
  const isSoldOut = event.availableSeats === 0;
  const isLow = !isSoldOut && event.availableSeats <= 20;

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-[4px] border border-border bg-surface p-0 shadow-none transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-outline motion-reduce:transform-none">
        <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-surface-alt">
          {event.imageUrl ? (
            // Organizer-supplied image URLs can come from any external host.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.imageUrl}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transform-none"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-alt text-muted">
              <CategoryIcon className="h-7 w-7 text-accent" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
                {CATEGORY_LABELS[event.category]} · {event.city}
              </span>
            </div>
          )}
        </div>

        <Card.Content className="flex flex-1 flex-col p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-rust">
              {formatEventDate(event.startsAt)}
            </span>
            <span className="rounded-[2px] border border-border bg-surface-alt px-2 py-0.5 text-[11px] font-medium text-muted">
              {CATEGORY_LABELS[event.category]}
            </span>
          </div>

          <Card.Title className="line-clamp-2 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent">
            {event.title}
          </Card.Title>

          <p className="mt-1 truncate text-sm text-muted">
            {event.venue}, {event.city}
          </p>

          <div className="mt-4 flex items-baseline justify-between border-t border-border/60 pt-3">
            <span className="font-mono text-base font-bold text-ink tabular-nums">
              {formatMoney(event.priceMinor, event.currency)}
            </span>
            <span
              className={`font-mono text-xs font-bold tabular-nums ${
                isSoldOut
                  ? 'text-danger'
                  : isLow
                    ? 'text-rust'
                    : 'text-muted'
              }`}
            >
              {isSoldOut ? 'Sold out' : `${event.availableSeats} seats left`}
            </span>
          </div>

          <div className="mt-3">
            <span className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-100 group-hover:bg-accent-strong">
              <span>Select Tickets</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
              >
                →
              </span>
            </span>
          </div>
        </Card.Content>
      </Card>
    </Link>
  );
}
