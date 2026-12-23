import { Suspense, type ReactNode } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <PrivateRoute>
        <DashboardShell>{children}</DashboardShell>
      </PrivateRoute>
    </Suspense>
  );
}
