'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { Event, Order } from '@/types/api';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { clientEnv } from '@/lib/env';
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
    enabled: Boolean(clientEnv.apiUrl),
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!clientEnv.apiUrl) {
      return;
    }

    const source = new EventSource(
      `${clientEnv.apiUrl}/api/events/${initialEvent.id}/stream`,
    );

    source.onmessage = (msg) => {
      try {
        const payload = JSON.parse(msg.data) as {
          availableSeats?: number;
          totalSeats?: number;
        };
        if (typeof payload.availableSeats === 'number') {
          queryClient.setQueryData<Event>(
            queryKeys.event(initialEvent.id),
            (prev) =>
              prev
                ? {
                    ...prev,
                    availableSeats: payload.availableSeats ?? prev.availableSeats,
                    totalSeats: payload.totalSeats ?? prev.totalSeats,
                  }
                : prev,
          );
        }
      } catch {
        // Ignore malformed keepalive or partial frames.
      }
    };

    return () => {
      source.close();
    };
  }, [initialEvent.id, queryClient]);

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
      className="rounded-[4px] border border-border bg-surface p-6"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-ink">
          Select Tickets
        </h2>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-rust tabular-nums">
          <span
            className="h-2 w-2 rounded-full bg-success"
            aria-hidden="true"
            title="Live seat updates"
          />
          {event.availableSeats} / {event.totalSeats} available
        </span>
      </div>

      <div className="mt-4 rounded-[4px] border border-accent bg-surface p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-ink">
            Standard Admission
          </span>
          <span className="font-mono text-base font-bold text-ink tabular-nums">
            {formatMoney(event.priceMinor, event.currency)}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Max {event.maxPerOrder} per order · Instant digital ticket codes
        </p>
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
          <p className="rounded-[4px] bg-surface-alt px-3.5 py-2.5 text-sm text-muted">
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
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-100 hover:bg-accent-strong"
          >
            Sign in to reserve tickets
          </Link>
        ) : user && user.role !== 'attendee' ? (
          <p className="rounded-[4px] bg-surface-alt px-3.5 py-2.5 text-sm text-muted">
            Only attendees can buy tickets.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Quantity</p>
                <p className="text-xs text-muted">Standard Admission</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={clampedQty <= 1 || createOrderMutation.isPending}
                  aria-label="Decrease quantity"
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[4px] border border-border bg-surface text-ink hover:border-outline hover:bg-surface-alt disabled:opacity-50"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-base font-bold text-ink tabular-nums">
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
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[4px] border border-border bg-surface text-ink hover:border-outline hover:bg-surface-alt disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex items-center justify-between text-muted">
                <span>
                  {clampedQty} × Standard Admission
                </span>
                <span className="font-mono tabular-nums">
                  {formatMoney(event.priceMinor * clampedQty, event.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-2 text-base font-bold text-ink">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(event.priceMinor * clampedQty, event.currency)}
                </span>
              </div>
            </div>

            <Button
              loading={createOrderMutation.isPending}
              onClick={() => createOrderMutation.mutate(clampedQty)}
              className="w-full"
            >
              {event.priceMinor === 0
                ? `Reserve ${clampedQty} Free ${clampedQty === 1 ? 'Ticket' : 'Tickets'}`
                : `Reserve ${clampedQty} ${clampedQty === 1 ? 'Ticket' : 'Tickets'}`}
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
