import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/layout/RoleGuard';

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allow={['organizer']}>{children}</RoleGuard>;
}
