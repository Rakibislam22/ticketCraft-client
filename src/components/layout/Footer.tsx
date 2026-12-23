import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">TicketCraft</p>
          <p className="mt-1 text-xs text-muted">
            Event tickets across Bangladesh. Prices in USD test mode.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted" aria-label="Footer">
          <Link href="/events" className="hover:text-ink">
            Events
          </Link>
          <Link href="/register?role=organizer" className="hover:text-ink">
            Sell tickets
          </Link>
          <Link href="/login" className="hover:text-ink">
            Log in
          </Link>
          <Link href="/register" className="hover:text-ink">
            Sign up
          </Link>
        </nav>
      </div>
    </footer>
  );
}
