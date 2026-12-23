'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getDashboardPath } from '@/lib/safe-next';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { status, user } = useAuth();

  useEffect(() => {
    if (status === 'authenticated' && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [status, user, router]);

  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
