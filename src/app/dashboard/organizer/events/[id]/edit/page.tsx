'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { Event } from '@/types/api';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-keys';
import { EventForm } from '@/components/events/EventForm';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

export default function EditOrganizerEventPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: event, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.event(params.id),
    queryFn: async () => {
      const res = await api.get<Event>(`/events/${params.id}`);
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/organizer/events"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to my events</span>
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
          Edit event
        </h1>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 max-w-2xl" />
      ) : isError || !event ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load event.'
          }
          onRetry={() => refetch()}
        />
      ) : (
        <EventForm
          initialEvent={event}
          submitLabel="Save changes"
          onSubmitPayload={async (payload) => {
            await api.patch(`/events/${event.id}`, payload);
            toast.success('Event updated.');
            queryClient.invalidateQueries({ queryKey: queryKeys.event(event.id) });
            queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
            queryClient.invalidateQueries({ queryKey: ['events'] });
            router.push('/dashboard/organizer/events');
          }}
        />
      )}
    </div>
  );
}
