import type { ReactNode } from 'react';
import { Skeleton } from './Skeleton';

interface StatTileProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: 'default' | 'danger';
}

export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = 'default',
}: StatTileProps) {
  return (
    <div className="rounded-[4px] border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted">{label}</p>
        {icon ? <span className="text-accent">{icon}</span> : null}
      </div>
      <p
        className={`mt-3 font-display text-3xl font-bold tracking-tight tabular-nums ${
          tone === 'danger' ? 'text-danger' : 'text-ink'
        }`}
      >
        {value}
      </p>
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function StatTileSkeleton() {
  return (
    <div className="rounded-[4px] border border-border bg-surface p-5">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-8 w-20" />
      <Skeleton className="mt-2 h-3 w-32" />
    </div>
  );
}
