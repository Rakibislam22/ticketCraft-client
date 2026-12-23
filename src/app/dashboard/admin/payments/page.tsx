'use client';

import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Order, OrderStatus, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate, formatMoney } from '@/lib/format';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';

const ORDER_BADGE: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending payment', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
};

export default function AdminPaymentsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-payments', { statusFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('limit', '10');
      const res = await api.get<PaginatedResponse<Order>>(
        `/admin/payments?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Payments
          </h1>
          <p className="mt-1 text-sm text-muted">
            All ticket orders and Stripe payment statuses across the platform.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter payments by status"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load payments.'
          }
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <div className="hidden overflow-hidden rounded-[8px] border border-border bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-alt text-xs font-medium text-muted">
                <tr>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.data.map((order) => {
                  const badge = ORDER_BADGE[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-surface-alt/40">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">
                          {order.user?.name ?? 'User'}
                        </p>
                        <p className="text-xs text-muted">
                          {order.user?.email ?? ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-ink">
                        {order.event.title}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink tabular-nums">
                        {formatMoney(order.totalMinor, order.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {formatEventDate(order.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.data.map((order) => {
              const badge = ORDER_BADGE[order.status];
              return (
                <div
                  key={order.id}
                  className="space-y-2 rounded-[8px] border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatMoney(order.totalMinor, order.currency)}
                    </span>
                  </div>
                  <p className="font-medium text-ink">{order.event.title}</p>
                  <p className="text-xs text-muted">
                    {order.user?.name ?? 'User'} ·{' '}
                    {formatEventDate(order.createdAt)}
                  </p>
                </div>
              );
            })}
          </div>

          <Pagination
            page={data.meta.page}
            limit={data.meta.limit}
            total={data.meta.total}
            totalPages={data.meta.totalPages}
            onPageChange={setPage}
          />
        </>
      ) : (
        <EmptyState message="No payment records match these filters." />
      )}
    </div>
  );
}
