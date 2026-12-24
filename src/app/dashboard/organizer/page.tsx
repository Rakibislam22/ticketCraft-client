'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, CreditCard, Plus, Ticket } from 'lucide-react';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import {
  SimpleBarChart,
  SimpleLineChart,
} from '@/components/charts/DashboardCharts';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatTile, StatTileSkeleton } from '@/components/ui/StatTile';

interface OrganizerStats {
  role: 'organizer';
  totals: {
    events: number;
    pendingEvents: number;
    approvedEvents: number;
    ticketsSold: number;
    revenueMinor: number;
    seatsLeft: number;
  };
  salesByEvent: {
    eventId: string;
    title: string;
    ticketsSold: number;
    revenueMinor: number;
  }[];
  salesByDay: {
    date: string;
    ticketsSold: number;
    revenueMinor: number;
  }[];
}

export default function OrganizerOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.stats(),
    queryFn: async () => {
      const res = await api.get<OrganizerStats>('/dashboard/stats');
      return res.data;
    },
  });

  const dailyChartData =
    data?.salesByDay.map((d) => ({
      date: d.date,
      label: d.date.slice(5),
      value: Math.round(d.revenueMinor / 100),
    })) ?? [];

  const eventChartData =
    data?.salesByEvent.slice(0, 6).map((e) => ({
      label: e.title.length > 16 ? `${e.title.slice(0, 15)}…` : e.title,
      value: e.ticketsSold,
    })) ?? [];

  const last14Tickets =
    data?.salesByDay.reduce((sum, d) => sum + d.ticketsSold, 0) ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
            Organizer Studio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
            Event & Revenue Overview
          </h1>
        </div>

        <Link
          href="/dashboard/organizer/events/new"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Event</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
      ) : isError || !data ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Could not load organizer stats.'
          }
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile
              label="Total ticket revenue"
              value={formatMoney(data.totals.revenueMinor)}
              hint="Verified paid orders"
              icon={<CreditCard className="h-4 w-4" aria-hidden="true" />}
            />
            <StatTile
              label="Tickets sold"
              value={data.totals.ticketsSold}
              hint={`${data.totals.seatsLeft} seats remaining`}
              icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
            />
            <StatTile
              label="Active events"
              value={data.totals.approvedEvents}
              hint={`${data.totals.pendingEvents} pending · ${data.totals.events} total`}
              icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SimpleLineChart
              title="Daily revenue"
              subtitle="Last 14 days (USD)"
              data={dailyChartData}
              valuePrefix="$"
              valueLabel="Revenue"
              summary={`Tickets sold in the last 14 days: ${last14Tickets}.`}
            />

            <SimpleBarChart
              title="Tickets sold by event"
              subtitle="Top events"
              data={eventChartData}
              valueLabel="Tickets"
              summary={`Total tickets sold across ${data.salesByEvent.length} events: ${data.totals.ticketsSold}.`}
            />
          </div>

          {data.salesByEvent.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-ink">
                  Sales by event
                </h2>
                <Link
                  href="/dashboard/organizer/events"
                  className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:text-accent-strong"
                >
                  <span>Manage events</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="overflow-hidden rounded-[4px] border border-border bg-surface">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface-alt text-xs font-semibold text-muted">
                    <tr>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Tickets Sold</th>
                      <th className="px-4 py-3 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.salesByEvent.map((row) => (
                      <tr key={row.eventId} className="hover:bg-surface-alt/50">
                        <td className="px-4 py-3 font-semibold text-ink">
                          {row.title}
                        </td>
                        <td className="px-4 py-3 font-mono text-sm text-muted tabular-nums">
                          {row.ticketsSold}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-ink tabular-nums">
                          {formatMoney(row.revenueMinor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
