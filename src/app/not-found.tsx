import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-rust">
        404 · Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted">
        The event or page you are looking for does not exist or is no longer
        available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[42px] items-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          Go home
        </Link>
        <Link
          href="/events"
          className="inline-flex min-h-[42px] items-center rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink hover:border-outline"
        >
          Browse events
        </Link>
      </div>
    </div>
  );
}
