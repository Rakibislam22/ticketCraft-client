'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import type { OrderStatus } from '@/types/api';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import {
  SimpleBarChart,
  SimpleLineChart,
} from '@/components/charts/DashboardCharts';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatTile, StatTileSkeleton } from '@/components/ui/StatTile';

interface AdminStats {
  role: 'admin';
  totals: {
    users: number;
    attendees: number;
    organizers: number;
    admins: number;
    blockedUsers: number;
    events: number;
    pendingEvents: number;
    orders: number;
    paidOrders: number;
    revenueMinor: number;
  };
  ordersByStatus: { status: OrderStatus; count: number }[];
  revenueByDay: { date: string; revenueMinor: number }[];
}

export default function AdminOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.stats(),
    queryFn: async () => {
      const res = await api.get<AdminStats>('/dashboard/stats');
      return res.data;
    },
  });

  const revenueChartData =
    data?.revenueByDay.map((d) => ({
      date: d.date,
      label: d.date.slice(5),
      value: Math.round(d.revenueMinor / 100),
    })) ?? [];

  const statusChartData =
    data?.ordersByStatus.map((s) => ({
      label: s.status.charAt(0).toUpperCase() + s.status.slice(1),
      value: s.count,
    })) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-rust">
            Admin Control Plane
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
            Users, Roles & Payments
          </h1>
        </div>

        <span className="rounded-[2px] border border-border bg-surface px-3 py-1.5 font-mono text-xs font-medium text-muted">
          JWT Role Guard: Active
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
      ) : isError || !data ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Could not load admin stats.'
          }
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label="Gross ticket volume"
              value={formatMoney(data.totals.revenueMinor)}
              hint={`${data.totals.paidOrders} paid orders`}
            />
            <StatTile
              label="Registered users"
              value={data.totals.users}
              hint={`${data.totals.organizers} organizers · ${data.totals.attendees} attendees`}
            />
            <StatTile
              label="Pending approvals"
              value={data.totals.pendingEvents}
              hint={`${data.totals.events} total events`}
            />
            <StatTile
              label="Blocked accounts"
              value={data.totals.blockedUsers}
              tone={data.totals.blockedUsers > 0 ? 'danger' : 'default'}
              hint="Cannot sign in or call APIs"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SimpleLineChart
              title="Platform revenue"
              subtitle="Last 14 days (USD)"
              data={revenueChartData}
              valuePrefix="$"
              valueLabel="Revenue"
              summary={`Total verified revenue: ${formatMoney(data.totals.revenueMinor)} across ${data.totals.paidOrders} paid orders.`}
            />

            <SimpleBarChart
              title="Orders by status"
              subtitle="All time"
              data={statusChartData}
              valueLabel="Orders"
              summary={`Total orders: ${data.totals.orders} (${data.totals.paidOrders} paid).`}
            />
          </div>
        </>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/admin/events"
          className="flex items-center justify-between rounded-[4px] border border-border bg-surface p-5 transition-colors hover:border-outline"
        >
          <div>
            <p className="font-display text-base font-bold text-ink">
              Moderate Events
            </p>
            <p className="mt-1 text-xs text-muted">
              Approve or reject pending submissions.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>

        <Link
          href="/dashboard/admin/users"
          className="flex items-center justify-between rounded-[4px] border border-border bg-surface p-5 transition-colors hover:border-outline"
        >
          <div>
            <p className="font-display text-base font-bold text-ink">
              Users & Roles
            </p>
            <p className="mt-1 text-xs text-muted">
              Change roles or block accounts.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>

        <Link
          href="/dashboard/admin/payments"
          className="flex items-center justify-between rounded-[4px] border border-border bg-surface p-5 transition-colors hover:border-outline"
        >
          <div>
            <p className="font-display text-base font-bold text-ink">
              All Payments
            </p>
            <p className="mt-1 text-xs text-muted">
              Inspect orders and payment statuses.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
