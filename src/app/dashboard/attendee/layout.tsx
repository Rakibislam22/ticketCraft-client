import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/layout/RoleGuard';

export default function AttendeeLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allow={['attendee']}>{children}</RoleGuard>;
}
