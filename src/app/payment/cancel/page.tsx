'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Order } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { RoleGuard } from '@/components/layout/RoleGuard';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

function PaymentCancelContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const queryClient = useQueryClient();

  const { data: order, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.order(orderId ?? ''),
    enabled: Boolean(orderId),
    queryFn: async () => {
      const res = await api.get<Order>(`/orders/${orderId}`);
      return res.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/orders/${id}/cancel`);
    },
    onSuccess: (_, id) => {
      toast.success('Order cancelled and seats released.');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(id) });
      if (order?.event.id) {
        router.push(`/events/${order.event.id}`);
      } else {
        router.push('/dashboard/attendee/orders');
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not cancel order.');
    },
  });

  if (!orderId) {
    return <ErrorState message="This link is incomplete." />;
  }

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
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

  return (
    <div className="space-y-5 rounded-[8px] border border-border bg-surface p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-ink">Payment not completed</h1>

      {order.status === 'pending' ? (
        <>
          <p className="text-sm text-muted">
            Your seats for{' '}
            <span className="font-medium text-ink">{order.event.title}</span>{' '}
            are held
            {order.expiresAt
              ? ` until ${formatEventDate(order.expiresAt, true)}`
              : ''}
            .
          </p>
          <div className="flex flex-wrap gap-3">
            {order.checkoutUrl ? (
              <a
                href={order.checkoutUrl}
                className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
              >
                Resume payment
              </a>
            ) : null}
            <Button
              variant="secondary"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate(order.id)}
            >
              Cancel order
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">
            This order is currently <span className="font-medium text-ink">{order.status}</span>.
          </p>
          <Link
            href={`/events/${order.event.id}`}
            className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
          >
            Back to event
          </Link>
        </>
      )}
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <PrivateRoute>
          <RoleGuard allow={['attendee']}>
            <PaymentCancelContent />
          </RoleGuard>
        </PrivateRoute>
      </Suspense>
    </div>
  );
}
