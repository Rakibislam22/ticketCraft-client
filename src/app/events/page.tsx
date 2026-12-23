import { Suspense } from 'react';
import { EventsCatalogue } from '@/components/events/EventsCatalogue';
import { Skeleton } from '@/components/ui/Skeleton';

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Skeleton className="mb-6 h-24 w-full" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-72 w-full" />
            ))}
          </div>
        </div>
      }
    >
      <EventsCatalogue />
    </Suspense>
  );
}
