'use client';

import { useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Event, EventStatus, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { formatEventDate, formatMoney } from '@/lib/format';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';

const STATUS_BADGE: Record<EventStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Awaiting approval', tone: 'warning' },
  approved: { label: 'On sale', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  completed: { label: 'Completed', tone: 'info' },
};

export default function OrganizerEventsPage() {
  const queryClient = useQueryClient();

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['organizer-events', { q, statusFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('limit', '10');
      const res = await api.get<PaginatedResponse<Event>>(
        `/organizer/events?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const completeMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/events/${id}/complete`);
    },
    onSuccess: () => {
      toast.success('Event marked as completed.');
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      queryClient.invalidateQueries({ queryKey: ['organizer-overview-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Action failed.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/events/${id}`);
    },
    onSuccess: () => {
      toast.success('Event deleted.');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      queryClient.invalidateQueries({ queryKey: ['organizer-overview-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not delete event.');
      setDeleteTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            My events
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage your event listings and seat capacity.
          </p>
        </div>

        <Link
          href="/dashboard/organizer/events/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Create event</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[8px] border border-border bg-surface p-4 sm:grid-cols-2">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search your events"
          aria-label="Search my events"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter my events by status"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All statuses</option>
          <option value="pending">Awaiting approval</option>
          <option value="approved">On sale</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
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
            error instanceof Error ? error.message : 'Could not load events.'
          }
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <div className="space-y-4">
          {data.data.map((event) => {
            const badge = STATUS_BADGE[event.status];
            return (
              <div
                key={event.id}
                className="flex flex-col justify-between gap-4 rounded-[8px] border border-border bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                  <h2 className="text-base font-semibold text-ink">
                    {event.title}
                  </h2>
                  <p className="text-sm text-muted">
                    {formatEventDate(event.startsAt)} · {event.venue},{' '}
                    {event.city} · {formatMoney(event.priceMinor, event.currency)} ·{' '}
                    {event.availableSeats}/{event.totalSeats} seats left
                  </p>
                  {event.status === 'pending' ? (
                    <p className="text-xs text-muted">
                      Awaiting admin approval. You can edit it while you wait.
                    </p>
                  ) : null}
                  {event.rejectionReason ? (
                    <p className="text-xs text-danger">
                      Rejection reason: {event.rejectionReason}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {event.status !== 'completed' ? (
                    <Link
                      href={`/dashboard/organizer/events/${event.id}/edit`}
                      className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-alt"
                    >
                      Edit
                    </Link>
                  ) : null}

                  {event.status === 'approved' ? (
                    <Button
                      variant="secondary"
                      loading={completeMutation.isPending}
                      onClick={() => completeMutation.mutate(event.id)}
                    >
                      Mark completed
                    </Button>
                  ) : null}

                  <Button
                    variant="danger"
                    onClick={() => setDeleteTarget(event)}
                  >
                    Delete
                  </Button>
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
          message="You have not created any events yet."
          action={
            <Link
              href="/dashboard/organizer/events/new"
              className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
            >
              Create event
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete event?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title}". Events with paid orders cannot be deleted.`
            : ''
        }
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
