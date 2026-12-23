'use client';

import { useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Order, OrderStatus, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate, formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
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

export default function AttendeeOrdersPage() {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.orders({ statusFilter, page }),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('limit', '10');
      const res = await api.get<PaginatedResponse<Order>>(
        `/orders/my?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/orders/${id}/cancel`);
    },
    onSuccess: () => {
      toast.success('Order cancelled and seats released.');
      setCancelTarget(null);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats() });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not cancel order.');
      setCancelTarget(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/orders/${id}`);
    },
    onSuccess: () => {
      toast.success('Order removed from history.');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not delete order.');
      setDeleteTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            My orders
          </h1>
          <p className="mt-1 text-sm text-muted">
            View tickets, resume pending payments, or cancel unpaid orders.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter orders by status"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending payment</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load orders.'
          }
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <div className="space-y-4">
          {data.data.map((order) => {
            const badge = ORDER_BADGE[order.status];
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-[8px] border border-border bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                  <h2 className="text-base font-semibold text-ink">
                    {order.event.title}
                  </h2>
                  <p className="text-sm text-muted">
                    {formatEventDate(order.event.startsAt)} · {order.quantity}{' '}
                    {order.quantity === 1 ? 'ticket' : 'tickets'} ·{' '}
                    <span className="font-medium text-ink tabular-nums">
                      {formatMoney(order.totalMinor, order.currency)}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.status === 'pending' && order.checkoutUrl ? (
                    <a
                      href={order.checkoutUrl}
                      className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
                    >
                      Resume payment
                    </a>
                  ) : null}

                  {order.status === 'pending' ? (
                    <Button
                      variant="secondary"
                      onClick={() => setCancelTarget(order)}
                    >
                      Cancel order
                    </Button>
                  ) : null}

                  {order.status === 'paid' ? (
                    <Link
                      href={`/dashboard/attendee/orders/${order.id}`}
                      className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
                    >
                      View tickets
                    </Link>
                  ) : null}

                  {(order.status === 'cancelled' ||
                    order.status === 'expired') ? (
                    <Button
                      variant="danger"
                      onClick={() => setDeleteTarget(order)}
                    >
                      Delete
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}

          <Pagination
            page={data.meta.page}
            limit={data.meta.limit}
            total={data.meta.total}
            totalPages={data.meta.totalPages}
            onPageChange={setPage}
          />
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

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel pending order?"
        description="Your reserved seats will be released immediately."
        confirmLabel="Cancel order"
        danger
        loading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) {
            cancelMutation.mutate(cancelTarget.id);
          }
        }}
        onCancel={() => setCancelTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove order?"
        description="Remove this cancelled or expired order from your history."
        confirmLabel="Delete"
        danger
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
