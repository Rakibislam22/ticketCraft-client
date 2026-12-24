'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import type { Role } from '@/types/api';
import { useAuth } from '@/lib/auth-context';

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const MENU_BY_ROLE: Record<Role, NavItem[]> = {
  attendee: [
    { label: 'Overview', href: '/dashboard/attendee', icon: LayoutDashboard },
    {
      label: 'Order History',
      href: '/dashboard/attendee/orders',
      icon: ShoppingBag,
    },
    { label: 'Browse Events', href: '/events', icon: Calendar },
  ],
  organizer: [
    { label: 'Overview', href: '/dashboard/organizer', icon: LayoutDashboard },
    { label: 'My Events', href: '/dashboard/organizer/events', icon: Calendar },
    {
      label: 'Create Event',
      href: '/dashboard/organizer/events/new',
      icon: PlusCircle,
    },
  ],
  admin: [
    {
      label: 'Platform Overview',
      href: '/dashboard/admin',
      icon: LayoutDashboard,
    },
    { label: 'Users & Roles', href: '/dashboard/admin/users', icon: Users },
    { label: 'Events', href: '/dashboard/admin/events', icon: Calendar },
    {
      label: 'All Payments',
      href: '/dashboard/admin/payments',
      icon: CreditCard,
    },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  attendee: 'Attendee',
  organizer: 'Organizer Studio',
  admin: 'System Admin',
};

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!user) {
    return null;
  }

  const menu = MENU_BY_ROLE[user.role];

  const activeHref = menu.reduce<string | null>((best, item) => {
    const isExact = pathname === item.href;
    const isOverview =
      item.href === '/dashboard/attendee' ||
      item.href === '/dashboard/organizer' ||
      item.href === '/dashboard/admin';
    const isPrefix = !isOverview && pathname.startsWith(`${item.href}/`);
    if (!isExact && !isPrefix) {
      return best;
    }
    if (!best || item.href.length > best.length) {
      return item.href;
    }
    return best;
  }, null);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <nav className="space-y-1" aria-label="Dashboard">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[40px] items-center gap-2.5 rounded-[4px] px-3 text-sm font-medium transition-colors duration-100 ${
                  active
                    ? 'bg-accent font-semibold text-white'
                    : 'text-muted hover:bg-surface-alt hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-muted">{ROLE_LABEL[user.role]}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            logout();
          }}
          aria-label="Log out"
          title="Log out"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-surface text-muted transition-colors hover:border-outline hover:text-ink"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex items-center justify-between px-4 pt-4 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open dashboard menu"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-border bg-surface px-3.5 text-sm font-semibold text-ink hover:bg-surface-alt"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-60 flex-col border-r border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="font-display text-sm font-bold text-ink">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close dashboard menu"
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[4px] text-ink hover:bg-surface-alt"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex flex-col lg:flex-row lg:items-start">
        <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:sticky lg:top-[65px] lg:block lg:h-[calc(100dvh-65px)]">
          {sidebarContent}
        </aside>

        <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
