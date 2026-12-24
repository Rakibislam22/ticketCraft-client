'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Ticket, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getDashboardPath } from '@/lib/safe-next';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { status, user, logout } = useAuth();

  const dashboardHref = user ? getDashboardPath(user.role) : '/dashboard';

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[42px] items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-accent text-white">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>TicketCraft</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          <Link
            href="/events"
            className={`text-sm font-medium transition-colors duration-100 ${
              pathname.startsWith('/events')
                ? 'font-semibold text-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            Events
          </Link>
          {status === 'authenticated' && user ? (
            <>
              <Link
                href={dashboardHref}
                className={`text-sm font-medium transition-colors duration-100 ${
                  pathname.startsWith('/dashboard')
                    ? 'font-semibold text-accent'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {user.role === 'attendee'
                  ? 'My Tickets'
                  : user.role === 'organizer'
                    ? 'Organizer'
                    : 'Admin'}
              </Link>
            </>
          ) : (
            <Link
              href="/register?role=organizer"
              className="text-sm font-medium text-muted transition-colors duration-100 hover:text-ink"
            >
              Sell Tickets
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {status === 'authenticated' && user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex min-h-[38px] items-center rounded-[4px] border border-border bg-surface px-3.5 text-sm font-semibold text-ink transition-colors duration-100 hover:border-outline hover:bg-surface-alt"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex min-h-[38px] items-center rounded-[4px] border border-border bg-surface px-3.5 text-sm font-semibold text-muted transition-colors duration-100 hover:border-outline hover:text-ink"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[38px] items-center rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors duration-100 hover:border-outline hover:bg-surface-alt"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[38px] items-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-100 hover:bg-accent-strong"
              >
                Sign Up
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
          className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-[4px] border border-border text-ink hover:bg-surface-alt md:hidden"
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
          <div className="flex flex-col gap-1.5">
            <Link
              href="/events"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-[42px] items-center rounded-[4px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
            >
              Events
            </Link>

            {status === 'authenticated' && user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[42px] items-center rounded-[4px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-[4px] px-3 text-left text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[42px] items-center rounded-[4px] px-3 text-sm font-medium text-ink hover:bg-surface-alt"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 inline-flex min-h-[42px] items-center justify-center rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
