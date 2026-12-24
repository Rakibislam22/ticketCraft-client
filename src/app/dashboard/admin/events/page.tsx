'use client';

import { useEffect, useState } from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Calendar, Eye, MapPin, Ticket, User as UserIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Event, EventStatus, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { CATEGORY_LABELS, formatEventDate, formatMoney } from '@/lib/format';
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

  const [detailTarget, setDetailTarget] = useState<Event | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Event | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  useEffect(() => {
    if (!detailTarget && !rejectTarget) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (rejectTarget) {
          setRejectTarget(null);
        } else if (detailTarget) {
          setDetailTarget(null);
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailTarget, rejectTarget]);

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
      setDetailTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-events'] });
      queryClient.invalidateQueries({
        queryKey: ['admin-overview-pending-events'],
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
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
      setDetailTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not delete event.');
      setDeleteTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-rust">
          Event Moderation
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
          Events approval & review
        </h1>
        <p className="mt-1 text-sm text-muted">
          Click any event card to inspect full details, then approve or reject
          with a reason.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[4px] border border-border bg-surface p-4 sm:grid-cols-2">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search title, venue, or city"
          aria-label="Search admin events"
          className="min-h-[42px] rounded-[4px] border border-border bg-surface px-3 text-base text-ink placeholder:text-outline focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter events by status"
          className="min-h-[42px] rounded-[4px] border border-border bg-surface px-3 text-base text-ink focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                className="flex flex-col justify-between gap-4 rounded-[4px] border border-border bg-surface p-4 transition-colors duration-100 hover:border-outline sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => setDetailTarget(event)}
                  className="flex-1 space-y-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    <span className="rounded-[2px] border border-border bg-surface-alt px-2 py-0.5 text-[11px] font-medium text-muted">
                      {CATEGORY_LABELS[event.category]}
                    </span>
                    <span className="text-xs text-muted">
                      by {event.organizer.name || 'Organizer'}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-ink hover:text-accent">
                    {event.title}
                  </h2>
                  <p className="text-sm text-muted">
                    {formatEventDate(event.startsAt)} · {event.venue},{' '}
                    {event.city} ·{' '}
                    <span className="font-mono font-bold text-ink tabular-nums">
                      {formatMoney(event.priceMinor, event.currency)}
                    </span>{' '}
                    ·{' '}
                    <span className="font-mono text-xs tabular-nums">
                      {event.availableSeats}/{event.totalSeats} seats
                    </span>
                  </p>
                  {event.rejectionReason ? (
                    <p className="text-xs text-danger">
                      Reason: {event.rejectionReason}
                    </p>
                  ) : null}
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setDetailTarget(event)}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Details</span>
                  </Button>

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

      {detailTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-dialog-title"
          onClick={() => setDetailTarget(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border border-border bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={STATUS_BADGE[detailTarget.status].tone}>
                    {STATUS_BADGE[detailTarget.status].label}
                  </Badge>
                  <span className="rounded-[2px] border border-border bg-surface-alt px-2 py-0.5 text-xs font-medium text-muted">
                    {CATEGORY_LABELS[detailTarget.category]}
                  </span>
                </div>
                <h2
                  id="detail-dialog-title"
                  className="font-display text-2xl font-bold text-ink"
                >
                  {detailTarget.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                aria-label="Close event details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-border text-ink hover:bg-surface-alt"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {detailTarget.imageUrl ? (
              <div className="mt-4 aspect-video overflow-hidden rounded-[4px] border border-border bg-surface-alt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={detailTarget.imageUrl}
                  alt={detailTarget.title}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}

            <div className="mt-5 grid grid-cols-1 gap-3 rounded-[4px] border border-border bg-surface-alt p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2 text-sm">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-muted">Start time</p>
                  <p className="font-mono text-xs font-bold text-ink">
                    {formatEventDate(detailTarget.startsAt, true)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-muted">Venue & City</p>
                  <p className="font-semibold text-ink">
                    {detailTarget.venue}, {detailTarget.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <UserIcon
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-muted">Organizer</p>
                  <p className="font-semibold text-ink">
                    {detailTarget.organizer.name || 'Organizer'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <Ticket
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-muted">
                    Price & Capacity
                  </p>
                  <p className="font-mono text-xs font-bold text-ink tabular-nums">
                    {formatMoney(detailTarget.priceMinor, detailTarget.currency)}{' '}
                    · {detailTarget.availableSeats}/{detailTarget.totalSeats}{' '}
                    seats · max {detailTarget.maxPerOrder}/order
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-ink">Description</h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">
                {detailTarget.description}
              </p>
            </div>

            {detailTarget.rejectionReason ? (
              <div className="mt-4 rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger">
                Rejection reason: {detailTarget.rejectionReason}
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="outline"
                onClick={() => setDetailTarget(null)}
              >
                Close
              </Button>

              {detailTarget.status === 'pending' ? (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setRejectTarget(detailTarget);
                      setRejectReason('');
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    loading={statusMutation.isPending}
                    onClick={() =>
                      statusMutation.mutate({
                        id: detailTarget.id,
                        status: 'approved',
                      })
                    }
                  >
                    Approve event
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-dialog-title"
        >
          <div className="w-full max-w-md rounded-[8px] border border-border bg-surface p-6 shadow-xl">
            <h2
              id="reject-dialog-title"
              className="font-display text-lg font-bold text-ink"
            >
              Reject event
            </h2>
            <p className="mt-1 text-sm text-muted">
              Provide a short reason for rejecting &ldquo;{rejectTarget.title}
              &rdquo;.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. Missing venue details or past start time."
              className="mt-4 w-full rounded-[4px] border border-border bg-surface p-3 text-base text-ink focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setRejectTarget(null)}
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
