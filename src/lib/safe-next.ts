import type { Role } from '@/types/api';

export function getDashboardPath(role: Role): string {
  switch (role) {
    case 'admin':
      return '/dashboard/admin';
    case 'organizer':
      return '/dashboard/organizer';
    case 'attendee':
    default:
      return '/dashboard/attendee';
  }
}

export function safeNext(next: string | null | undefined, role: Role): string {
  if (!next) {
    return getDashboardPath(role);
  }

  const trimmed = next.trim();
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.includes('://') &&
    !trimmed.startsWith('/\\')
  ) {
    return trimmed;
  }

  return getDashboardPath(role);
}
