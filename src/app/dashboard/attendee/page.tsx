'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, CreditCard, Plus, Ticket } from 'lucide-react';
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
  pending: { label: 'Pending', tone: 'warning' },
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
            Attendee Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
            My Tickets & Orders
          </h1>
        </div>

        <Link
          href="/events"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Book New Event</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
          </div>
          <Skeleton className="h-56 w-full" />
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile
              label="Upcoming events"
              value={data.totals.upcomingEvents}
              hint={`${data.totals.paidOrders} confirmed orders`}
              icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
            />
            <StatTile
              label="Tickets purchased"
              value={data.totals.ticketsBought}
              hint={`Across ${data.totals.orders} orders`}
              icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
            />
            <StatTile
              label="Total spent"
              value={formatMoney(data.totals.spentMinor)}
              hint="Verified payments"
              icon={<CreditCard className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <section className="space-y-4" aria-labelledby="recent-orders-heading">
            <div className="flex items-center justify-between">
              <h2
                id="recent-orders-heading"
                className="font-display text-xl font-bold text-ink"
              >
                Booking & payment history
              </h2>
              <Link
                href="/dashboard/attendee/orders"
                className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:text-accent-strong"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {data.recentOrders.length > 0 ? (
              <>
                <div className="hidden overflow-hidden rounded-[4px] border border-border bg-surface md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-surface-alt text-xs font-semibold text-muted">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Event</th>
                        <th className="px-4 py-3">Seats</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Pass</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.recentOrders.map((order) => {
                        const badge = ORDER_BADGE[order.status];
                        return (
                          <tr key={order.id} className="hover:bg-surface-alt/50">
                            <td className="px-4 py-3.5 font-mono text-xs text-muted">
                              #TC-{order.id.slice(-4).toUpperCase()}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-ink">
                                {order.event.title}
                              </p>
                              <p className="font-mono text-xs text-muted">
                                {formatEventDate(order.event.startsAt)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-muted tabular-nums">
                              {order.quantity} × Standard
                            </td>
                            <td className="px-4 py-3.5 font-mono font-bold text-ink tabular-nums">
                              {formatMoney(order.totalMinor, order.currency)}
                            </td>
                            <td className="px-4 py-3.5">
                              <Badge tone={badge.tone}>{badge.label}</Badge>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              {order.status === 'pending' && order.checkoutUrl ? (
                                <a
                                  href={order.checkoutUrl}
                                  className="inline-flex min-h-[34px] items-center rounded-[4px] bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-strong"
                                >
                                  Complete Pay
                                </a>
                              ) : (
                                <Link
                                  href={`/dashboard/attendee/orders/${order.id}`}
                                  className="inline-flex min-h-[34px] items-center rounded-[4px] border border-border bg-surface px-3 text-xs font-semibold text-ink hover:border-outline"
                                >
                                  View Pass
                                </Link>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 md:hidden">
                  {data.recentOrders.map((order) => {
                    const badge = ORDER_BADGE[order.status];
                    return (
                      <Link
                        key={order.id}
                        href={`/dashboard/attendee/orders/${order.id}`}
                        className="block rounded-[4px] border border-border bg-surface p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={badge.tone}>{badge.label}</Badge>
                          <span className="font-mono text-sm font-bold text-ink tabular-nums">
                            {formatMoney(order.totalMinor, order.currency)}
                          </span>
                        </div>
                        <p className="mt-2 font-display text-base font-bold text-ink">
                          {order.event.title}
                        </p>
                        <p className="mt-1 font-mono text-xs text-muted">
                          {formatEventDate(order.event.startsAt)} ·{' '}
                          {order.quantity} tickets
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : (
              <EmptyState
                message="You have no orders yet."
                action={
                  <Link
                    href="/events"
                    className="inline-flex min-h-[42px] items-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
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
