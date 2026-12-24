'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-danger">
        Unexpected Error
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-muted">
        An unexpected error occurred while loading this page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link
          href="/"
          className="inline-flex min-h-[42px] items-center rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink hover:border-outline"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
