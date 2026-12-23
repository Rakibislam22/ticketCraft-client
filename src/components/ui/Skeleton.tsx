'use client';

import { Skeleton as HeroSkeleton } from '@heroui/react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <HeroSkeleton
      aria-hidden="true"
      className={`rounded-[8px] bg-surface-alt ${className}`}
    />
  );
}
