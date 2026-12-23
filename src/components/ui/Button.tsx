'use client';

import type { ReactNode } from 'react';
import { Button as HeroButton, type ButtonProps as HeroButtonProps } from '@heroui/react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps
  extends Omit<HeroButtonProps, 'variant' | 'isDisabled' | 'isPending'> {
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

const HERO_VARIANT_MAP: Record<ButtonVariant, HeroButtonProps['variant']> = {
  primary: 'primary',
  secondary: 'secondary',
  danger: 'danger',
  ghost: 'ghost',
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-strong',
  secondary:
    'bg-black text-white hover:bg-neutral-800',
  danger:
    'bg-danger text-white hover:opacity-90',
  ghost:
    'bg-transparent text-ink hover:bg-surface-alt',
};

export function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <HeroButton
      type={type}
      variant={HERO_VARIANT_MAP[variant]}
      isDisabled={disabled || loading}
      isPending={loading}
      className={`min-h-[44px] rounded-[8px] px-4 text-sm font-medium ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </HeroButton>
  );
}
