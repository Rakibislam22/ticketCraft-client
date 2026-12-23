'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, Ticket, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getDashboardPath } from '@/lib/safe-next';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { status, user, logout } = useAuth();

  const dashboardHref = user ? getDashboardPath(user.role) : '/dashboard';

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold tracking-tight text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Ticket className="h-5 w-5 text-accent" aria-hidden="true" />
            <span>TicketCraft</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            <Link
              href="/events"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-alt hover:text-ink"
            >
              Events
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {status === 'authenticated' && user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex min-h-[44px] items-center rounded-[8px] px-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-alt"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-alt"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-[8px] px-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-alt"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-ink hover:bg-surface-alt md:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-border bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/events"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
            >
              Events
            </Link>

            {status === 'authenticated' && user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-left text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
