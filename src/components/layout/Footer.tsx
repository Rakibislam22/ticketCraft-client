'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/dashboard')) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-mono text-xs text-muted">
          © 2026 TicketCraft Box Office. Stripe Test Mode.
        </p>

        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted"
          aria-label="Footer"
        >
          <Link href="/events" className="hover:text-ink">
            Events
          </Link>
          <Link href="/dashboard/attendee/orders" className="hover:text-ink">
            My Tickets
          </Link>
          <Link href="/register?role=organizer" className="hover:text-ink">
            Organizer Portal
          </Link>
          <Link href="/login" className="hover:text-ink">
            Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}
