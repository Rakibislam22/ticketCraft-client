'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import type { Event, PaginatedResponse, User } from '@/types/api';
import { api } from '@/lib/api';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatTile, StatTileSkeleton } from '@/components/ui/StatTile';

export default function AdminOverviewPage() {
  const usersQuery = useQuery({
    queryKey: ['admin-overview-users'],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<User>>('/admin/users?limit=1');
      return res.data;
    },
  });

  const eventsQuery = useQuery({
    queryKey: ['admin-overview-events'],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Event>>('/admin/events?limit=1');
      return res.data;
    },
  });

  const pendingQuery = useQuery({
    queryKey: ['admin-overview-pending-events'],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Event>>(
        '/admin/events?status=pending&limit=1',
      );
      return res.data;
    },
  });

  const isLoading =
    usersQuery.isLoading || eventsQuery.isLoading || pendingQuery.isLoading;
  const isError =
    usersQuery.isError || eventsQuery.isError || pendingQuery.isError;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Admin overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage users, review pending events, and monitor platform activity.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTileSkeleton />
          <StatTileSkeleton />
          <StatTileSkeleton />
        </div>
      ) : isError ? (
        <ErrorState
          message="Could not load admin overview."
          onRetry={() => {
            usersQuery.refetch();
            eventsQuery.refetch();
            pendingQuery.refetch();
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTile
            label="Total users"
            value={usersQuery.data?.meta.total ?? 0}
          />
          <StatTile
            label="Total events"
            value={eventsQuery.data?.meta.total ?? 0}
          />
          <StatTile
            label="Pending approvals"
            value={pendingQuery.data?.meta.total ?? 0}
            hint="Events waiting for review"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/admin/events"
          className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-5 transition-colors hover:border-ink/25"
        >
          <div>
            <p className="text-base font-semibold text-ink">Review events</p>
            <p className="mt-1 text-sm text-muted">
              Approve or reject pending organizer submissions.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>

        <Link
          href="/dashboard/admin/users"
          className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-5 transition-colors hover:border-ink/25"
        >
          <div>
            <p className="text-base font-semibold text-ink">Manage users</p>
            <p className="mt-1 text-sm text-muted">
              Update roles or block and unblock accounts.
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
