'use client';

import type { ReactNode } from 'react';
import { Chip } from '@heroui/react';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-alt text-muted border-border',
  accent: 'bg-accent-tint text-accent-strong border-accent/20',
  success: 'bg-emerald-50 text-success border-emerald-200',
  warning: 'bg-amber-50 text-warning border-amber-200',
  danger: 'bg-red-50 text-danger border-red-200',
  info: 'bg-blue-50 text-info border-blue-200',
};

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <Chip
      size="sm"
      variant="soft"
      className={`rounded-[6px] border px-2 py-0.5 text-xs font-medium leading-5 ${TONE_CLASSES[tone]} ${className}`}
    >
      <Chip.Label>{children}</Chip.Label>
    </Chip>
  );
}
