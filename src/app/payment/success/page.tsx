'use client';

import { Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Ticket } from 'lucide-react';
import type { Order } from '@/types/api';
import { api, ApiError } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { RoleGuard } from '@/components/layout/RoleGuard';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const queryClient = useQueryClient();
  const triggeredRef = useRef(false);

  const confirmMutation = useMutation({
    mutationFn: async (sid: string) => {
      const res = await api.post<{ order: Order }>('/payments/confirm', {
        sessionId: sid,
      });
      return res.data.order;
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(order.id) });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats() });
    },
  });

  useEffect(() => {
    if (sessionId && !triggeredRef.current) {
      triggeredRef.current = true;
      confirmMutation.mutate(sessionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (!sessionId) {
    return (
      <ErrorState
        message="This link is incomplete."
      />
    );
  }

  if (confirmMutation.isPending || (!confirmMutation.data && !confirmMutation.isError)) {
    return (
      <div className="space-y-4 rounded-[8px] border border-border bg-surface p-6">
        <p className="text-sm font-medium text-muted">
          Confirming your payment...
        </p>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (confirmMutation.isError) {
    const err = confirmMutation.error;
    const message =
      err instanceof ApiError
        ? err.message
        : 'Could not confirm your payment.';
    return (
      <ErrorState
        message={message}
        onRetry={() => confirmMutation.mutate(sessionId)}
      />
    );
  }

  const order = confirmMutation.data;

  return (
    <div className="space-y-6 rounded-[8px] border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-3 text-success">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-2xl font-semibold text-ink">Payment received</h1>
      </div>

      <p className="text-sm text-muted">
        Order for <span className="font-medium text-ink">{order.event.title}</span>{' '}
        ({order.quantity} {order.quantity === 1 ? 'ticket' : 'tickets'} ·{' '}
        {formatMoney(order.totalMinor, order.currency)}) is confirmed.
      </p>

      <div className="border-t border-border pt-5">
        <h2 className="text-base font-semibold text-ink">Ticket codes</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {order.ticketCodes.map((code) => (
            <li
              key={code}
              className="flex items-center gap-2 rounded-[8px] border border-border bg-surface-alt px-3.5 py-2.5 font-mono text-sm font-medium text-ink"
            >
              <Ticket className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>{code}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/dashboard/attendee/orders"
          className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
        >
          View my orders
        </Link>
        <Link
          href="/events"
          className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-alt"
        >
          Browse more events
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PrivateRoute>
          <RoleGuard allow={['attendee']}>
            <PaymentSuccessContent />
          </RoleGuard>
        </PrivateRoute>
      </Suspense>
    </div>
  );
}
