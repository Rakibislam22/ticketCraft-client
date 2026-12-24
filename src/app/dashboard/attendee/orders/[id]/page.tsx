'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import type { Order, OrderStatus } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate, formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { TicketPassList } from '@/components/orders/TicketPassList';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

const ORDER_BADGE: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending payment', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
};

export default function AttendeeOrderDetailPage() {
  const params = useParams<{ id: string }>();

  const { data: order, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.order(params.id),
    queryFn: async () => {
      const res = await api.get<Order>(`/orders/${params.id}`);
      return res.data;
    },
  });

  if (isLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (isError || !order) {
    return (
      <ErrorState
        message={
          error instanceof Error ? error.message : 'Could not load order.'
        }
        onRetry={() => refetch()}
      />
    );
  }

  const badge = ORDER_BADGE[order.status];

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Link
          href="/dashboard/attendee/orders"
          className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to orders</span>
        </Link>
      </div>

      <div className="space-y-5 rounded-[4px] border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge tone={badge.tone}>{badge.label}</Badge>
            <h1 className="mt-2 font-display text-2xl font-bold text-ink">
              {order.event.title}
            </h1>
          </div>
          <p className="font-mono text-xl font-bold text-ink tabular-nums">
            {formatMoney(order.totalMinor, order.currency)}
          </p>
        </div>

        <div className="space-y-1.5 text-sm text-muted">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="font-mono text-xs">
              {formatEventDate(order.event.startsAt, true)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>
              {order.event.venue}, {order.event.city}
            </span>
          </p>
        </div>

        {order.status === 'paid' && order.ticketCodes.length > 0 ? (
          <div className="border-t border-border pt-5">
            <TicketPassList
              eventTitle={order.event.title}
              venue={order.event.venue}
              city={order.event.city}
              startsAt={order.event.startsAt}
              ticketCodes={order.ticketCodes}
            />
          </div>
        ) : order.status === 'pending' && order.checkoutUrl ? (
          <div className="border-t border-border pt-5">
            <a
              href={order.checkoutUrl}
              className="inline-flex min-h-[42px] items-center rounded-[4px] bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-strong"
            >
              Resume payment
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
