'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { Role } from '@/types/api';
import { useAuth } from '@/lib/auth-context';
import { getDashboardPath } from '@/lib/safe-next';

interface RoleGuardProps {
  allow: Role[];
  children: ReactNode;
}

export function RoleGuard({ allow, children }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  if (!allow.includes(user.role)) {
    const dashboardHref = getDashboardPath(user.role);
    return (
      <div className="flex flex-col items-center justify-center rounded-[8px] border border-border bg-surface px-6 py-14 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-danger">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold text-ink">Access denied</h1>
        <p className="mt-1 max-w-md text-sm text-muted">
          Your account ({user.role}) does not have permission to view this page.
        </p>
        <Link
          href={dashboardHref}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
        >
          Go to your dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
