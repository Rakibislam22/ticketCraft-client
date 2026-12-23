import type { ReactNode } from 'react';
import { CalendarX2 } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ message, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[8px] border border-border bg-surface px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-alt text-muted">
        {icon ?? <CalendarX2 className="h-5 w-5" aria-hidden="true" />}
      </div>
      <p className="max-w-md text-sm text-muted">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
