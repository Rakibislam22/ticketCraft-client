'use client';

import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

export default function AdminEventsPage() {
  const queryClient = useQueryClient();

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [page, setPage] = useState(1);

  const [rejectTarget, setRejectTarget] = useState<Event | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-events', { q, statusFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('limit', '10');
      const res = await api.get<PaginatedResponse<Event>>(
        `/admin/events?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const statusMutation = useMutation({
    mutationFn: async (vars: {
      id: string;
      status: 'approved' | 'rejected';
      reason?: string;
    }) => {
      await api.patch(`/admin/events/${vars.id}/status`, {
        status: vars.status,
        reason: vars.reason,
      });
    },
    onSuccess: () => {
      toast.success('Event status updated.');
      setRejectTarget(null);
      setRejectReason('');
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-events'] });
      queryClient.invalidateQueries({
        queryKey: ['admin-overview-pending-events'],
      });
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
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not delete event.');
      setDeleteTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Events moderation
        </h1>
        <p className="mt-1 text-sm text-muted">
          Approve pending events to publish them, or reject with a reason.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[8px] border border-border bg-surface p-4 sm:grid-cols-2">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search title, venue, or city"
          aria-label="Search admin events"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter events by status"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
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
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    <span className="text-xs text-muted">
                      by {event.organizer.name || 'Organizer'}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-ink">
                    {event.title}
                  </h2>
                  <p className="text-sm text-muted">
                    {formatEventDate(event.startsAt)} · {event.venue},{' '}
                    {event.city} · {formatMoney(event.priceMinor, event.currency)} ·{' '}
                    {event.availableSeats}/{event.totalSeats} seats
                  </p>
                  {event.rejectionReason ? (
                    <p className="text-xs text-danger">
                      Reason: {event.rejectionReason}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {event.status === 'pending' ? (
                    <>
                      <Button
                        loading={statusMutation.isPending}
                        onClick={() =>
                          statusMutation.mutate({
                            id: event.id,
                            status: 'approved',
                          })
                        }
                      >
                        Approve event
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setRejectTarget(event);
                          setRejectReason('');
                        }}
                      >
                        Reject
                      </Button>
                    </>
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
        <EmptyState message="No events match these filters." />
      )}

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-dialog-title"
        >
          <div className="w-full max-w-md rounded-[8px] border border-border bg-surface p-6 shadow-lg">
            <h2 id="reject-dialog-title" className="text-lg font-semibold text-ink">
              Reject event
            </h2>
            <p className="mt-1 text-sm text-muted">
              Provide a short reason for rejecting &ldquo;{rejectTarget.title}&rdquo;.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. Missing venue details or past start time."
              className="mt-4 w-full rounded-[8px] border border-border bg-surface p-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setRejectTarget(null)}
                className="border border-border"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={statusMutation.isPending}
                disabled={rejectReason.trim().length < 3}
                onClick={() =>
                  statusMutation.mutate({
                    id: rejectTarget.id,
                    status: 'rejected',
                    reason: rejectReason.trim(),
                  })
                }
              >
                Reject event
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete event?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title}". This cannot be undone.`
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
