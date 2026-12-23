import Link from 'next/link';
import {
  Briefcase,
  Calendar,
  Cpu,
  GraduationCap,
  MapPin,
  Music,
  Palette,
  Tag,
  Trophy,
  Utensils,
} from 'lucide-react';
import { Card } from '@heroui/react';
import type { Category, Event } from '@/types/api';
import { CATEGORY_LABELS, formatEventDate, formatMoney } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { SeatMeter } from './SeatMeter';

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

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-[8px] border border-border bg-surface p-0 shadow-[0_1px_2px_rgba(22,24,29,0.04)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-ink/25 group-hover:shadow-[0_6px_16px_rgba(22,24,29,0.06)]">
        <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-surface-alt">
          {event.imageUrl ? (
            // Organizer-supplied image URLs can come from any external host.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.imageUrl}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted">
              <CategoryIcon className="h-8 w-8" aria-hidden="true" />
            </div>
          )}
        </div>

        <Card.Content className="flex flex-1 flex-col p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <Badge tone="neutral">{CATEGORY_LABELS[event.category]}</Badge>
            <span className="text-sm font-semibold text-ink tabular-nums">
              {formatMoney(event.priceMinor, event.currency)}
            </span>
          </div>

          <Card.Title className="line-clamp-2 text-base font-semibold text-ink transition-colors group-hover:text-accent">
            {event.title}
          </Card.Title>

          <div className="mt-3 space-y-1.5 text-sm text-muted">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formatEventDate(event.startsAt)}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {event.venue}, {event.city}
              </span>
            </p>
          </div>

          <div className="mt-auto pt-4">
            <SeatMeter
              availableSeats={event.availableSeats}
              totalSeats={event.totalSeats}
            />
          </div>
        </Card.Content>
      </Card>
    </Link>
  );
}
