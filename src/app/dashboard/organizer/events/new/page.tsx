'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { EventForm } from '@/components/events/EventForm';

export default function NewOrganizerEventPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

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
          Create event
        </h1>
        <p className="mt-1 text-sm text-muted">
          New events are sent to an admin for approval before going on sale.
        </p>
      </div>

      <EventForm
        submitLabel="Create event"
        onSubmitPayload={async (payload) => {
          await api.post('/events', payload);
          toast.success('Event created and sent for approval.');
          queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
          queryClient.invalidateQueries({
            queryKey: ['organizer-overview-events'],
          });
          router.push('/dashboard/organizer/events');
        }}
      />
    </div>
  );
}
