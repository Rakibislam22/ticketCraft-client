'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, PlusCircle } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatTile, StatTileSkeleton } from '@/components/ui/StatTile';

export default function OrganizerOverviewPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['organizer-overview-events'],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Event>>(
        '/organizer/events?limit=50',
      );
      return res.data;
    },
  });

  const events = data?.data ?? [];
  const totalEvents = data?.meta.total ?? 0;
  const pendingCount = events.filter((e) => e.status === 'pending').length;
  const approvedCount = events.filter((e) => e.status === 'approved').length;
  const seatsLeft = events
    .filter((e) => e.status === 'approved')
    .reduce((sum, e) => sum + e.availableSeats, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Organizer overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create events, track approval status, and monitor seat capacity.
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

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
      ) : isError ? (
        <ErrorState
          message="Could not load your events."
          onRetry={() => refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Total events" value={totalEvents} />
          <StatTile label="Pending approval" value={pendingCount} />
          <StatTile label="On sale" value={approvedCount} />
          <StatTile label="Seats left" value={seatsLeft} />
        </div>
      )}

      <Link
        href="/dashboard/organizer/events"
        className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-5 transition-colors hover:border-ink/25"
      >
        <div>
          <p className="text-base font-semibold text-ink">Manage my events</p>
          <p className="mt-1 text-sm text-muted">
            Edit details, mark events completed, or view approval feedback.
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
      </Link>
    </div>
  );
}
