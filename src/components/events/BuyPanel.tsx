'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { Event, Order } from '@/types/api';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { SeatMeter } from './SeatMeter';

interface BuyPanelProps {
  initialEvent: Event;
  isFuture: boolean;
}

export function BuyPanel({ initialEvent, isFuture }: BuyPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { status: authStatus, user } = useAuth();
  const [quantity, setQuantity] = useState(1);

  const { data: event } = useQuery({
    queryKey: queryKeys.event(initialEvent.id),
    queryFn: async () => {
      const res = await api.get<Event>(`/events/${initialEvent.id}`);
      return res.data;
    },
    initialData: initialEvent,
    enabled: Boolean(process.env.NEXT_PUBLIC_API_URL),
    refetchInterval: 18_000,
    refetchIntervalInBackground: false,
  });

  const maxAllowed = Math.max(
    1,
    Math.min(event.maxPerOrder, event.availableSeats),
  );
  const clampedQty = Math.min(quantity, maxAllowed);

  const createOrderMutation = useMutation({
    mutationFn: async (qty: number) => {
      const res = await api.post<{ order: Order; checkoutUrl: string }>(
        '/orders',
        { eventId: event.id, quantity: qty },
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.event(event.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders() });

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      } else {
        router.push(`/dashboard/attendee/orders/${data.order.id}`);
      }
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === 'NOT_ENOUGH_SEATS') {
        queryClient.invalidateQueries({ queryKey: queryKeys.event(event.id) });
        toast.error(err.message);
        return;
      }
      toast.error(err instanceof Error ? err.message : 'Could not start order.');
    },
  });

  const isOnSale = event.status === 'approved' && isFuture;
  const isSoldOut = event.availableSeats === 0;

  return (
    <div
      id="buy-panel"
      className="rounded-[8px] border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(22,24,29,0.04)]"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-muted">Ticket price</span>
        <span className="text-2xl font-semibold text-ink tabular-nums">
          {formatMoney(event.priceMinor, event.currency)}
        </span>
      </div>

      <div className="mt-4">
        <SeatMeter
          availableSeats={event.availableSeats}
          totalSeats={event.totalSeats}
        />
      </div>

      <div className="mt-5 border-t border-border pt-5">
        {authStatus === 'loading' ? (
          <Skeleton className="h-11 w-full" />
        ) : !isOnSale ? (
          <p className="rounded-[8px] bg-surface-alt px-3.5 py-2.5 text-sm text-muted">
            Tickets are not on sale.
          </p>
        ) : isSoldOut ? (
          <div className="space-y-3">
            <Badge tone="danger">Sold out</Badge>
            <Button disabled className="w-full">
              Sold out
            </Button>
          </div>
        ) : authStatus === 'unauthenticated' ? (
          <Link
            href={`/login?next=${encodeURIComponent(`/events/${event.id}`)}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Log in to buy tickets
          </Link>
        ) : user && user.role !== 'attendee' ? (
          <p className="rounded-[8px] bg-surface-alt px-3.5 py-2.5 text-sm text-muted">
            Only attendees can buy tickets.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Quantity</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={clampedQty <= 1 || createOrderMutation.isPending}
                  aria-label="Decrease quantity"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-border bg-surface text-ink hover:bg-surface-alt disabled:opacity-50"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-base font-semibold text-ink tabular-nums">
                  {clampedQty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(maxAllowed, q + 1))
                  }
                  disabled={
                    clampedQty >= maxAllowed || createOrderMutation.isPending
                  }
                  aria-label="Increase quantity"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-border bg-surface text-ink hover:bg-surface-alt disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Estimated total</span>
              <span className="font-semibold text-ink tabular-nums">
                {formatMoney(event.priceMinor * clampedQty, event.currency)}
              </span>
            </div>

            <Button
              loading={createOrderMutation.isPending}
              onClick={() => createOrderMutation.mutate(clampedQty)}
              className="w-full"
            >
              {event.priceMinor === 0 ? 'Confirm free ticket' : 'Pay with card'}
            </Button>

            <p className="text-xs text-muted">
              Seats are held for 30 minutes while you pay.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
