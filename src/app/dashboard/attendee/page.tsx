'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import type { Order, OrderStatus } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate, formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatTile, StatTileSkeleton } from '@/components/ui/StatTile';

interface AttendeeStats {
  role: 'attendee';
  totals: {
    orders: number;
    paidOrders: number;
    ticketsBought: number;
    spentMinor: number;
    upcomingEvents: number;
  };
  recentOrders: Order[];
}

const ORDER_BADGE: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending payment', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
};

export default function AttendeeOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.stats(),
    queryFn: async () => {
      const res = await api.get<AttendeeStats>('/dashboard/stats');
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            My dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Your ticket purchases and upcoming events.
          </p>
        </div>

        <Link
          href="/events"
          className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
        >
          Browse events
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      ) : isError || !data ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load dashboard.'
          }
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Total orders" value={data.totals.orders} />
            <StatTile label="Tickets bought" value={data.totals.ticketsBought} />
            <StatTile
              label="Total spent"
              value={formatMoney(data.totals.spentMinor)}
            />
            <StatTile
              label="Upcoming events"
              value={data.totals.upcomingEvents}
            />
          </div>

          <section className="space-y-4" aria-labelledby="recent-orders-heading">
            <div className="flex items-center justify-between">
              <h2
                id="recent-orders-heading"
                className="text-lg font-semibold text-ink"
              >
                Recent orders
              </h2>
              <Link
                href="/dashboard/attendee/orders"
                className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
              >
                <span>View all</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {data.recentOrders.length > 0 ? (
              <div className="space-y-3">
                {data.recentOrders.map((order) => {
                  const badge = ORDER_BADGE[order.status];
                  return (
                    <Link
                      key={order.id}
                      href={`/dashboard/attendee/orders/${order.id}`}
                      className="flex flex-col justify-between gap-3 rounded-[8px] border border-border bg-surface p-4 transition-colors hover:border-ink/25 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                        <p className="text-base font-semibold text-ink">
                          {order.event.title}
                        </p>
                        <p className="text-xs text-muted">
                          {formatEventDate(order.event.startsAt)} ·{' '}
                          {order.quantity}{' '}
                          {order.quantity === 1 ? 'ticket' : 'tickets'}
                        </p>
                      </div>
                      <span className="text-base font-semibold text-ink tabular-nums">
                        {formatMoney(order.totalMinor, order.currency)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                message="You have no orders yet."
                action={
                  <Link
                    href="/events"
                    className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
                  >
                    Browse events
                  </Link>
                }
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
