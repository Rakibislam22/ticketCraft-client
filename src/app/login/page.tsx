'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { loginSchema, type LoginValues } from '@/lib/schemas';
import { getDashboardPath } from '@/lib/safe-next';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');

  const { status, user, blockedNotice, clearBlockedNotice, login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  useEffect(() => {
    if (status === 'authenticated' && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [status, user, router]);

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    clearBlockedNotice();

    try {
      await login(values.email, values.password, nextParam);
      toast.success('Signed in.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          for (const [field, message] of Object.entries(err.fields)) {
            if (field === 'email' || field === 'password') {
              setError(field, { message });
            }
          }
        }
        if (err.code === 'USER_BLOCKED') {
          setFormError('Your account is blocked.');
        } else if (err.code === 'UNAUTHENTICATED') {
          setFormError('Invalid email or password.');
        } else {
          setFormError(err.message);
        }
        return;
      }
      setFormError('Could not sign in. Try again.');
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-[4px] bg-accent text-white">
          <Ticket className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Welcome to TicketCraft
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Sign in to manage tickets, host events, or moderate the platform.
        </p>
      </div>

      <div className="rounded-[4px] border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6 grid grid-cols-2 rounded-[4px] border border-border bg-surface-alt p-1">
          <span className="flex min-h-[36px] items-center justify-center rounded-[2px] bg-surface text-xs font-semibold text-ink">
            Sign In
          </span>
          <Link
            href={
              nextParam
                ? `/register?next=${encodeURIComponent(nextParam)}`
                : '/register'
            }
            className="flex min-h-[36px] items-center justify-center rounded-[2px] text-xs font-medium text-muted hover:text-ink"
          >
            Create Account
          </Link>
        </div>

        {blockedNotice ? (
          <div
            role="alert"
            className="mb-4 rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
          >
            Your account is blocked.
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mb-4 rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <GoogleSignInButton
          next={nextParam}
          onErrorMessage={(msg) => setFormError(msg)}
        />

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
            or email
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" loading={isSubmitting} className="w-full">
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12">
          <div className="h-80 animate-pulse rounded-[4px] border border-border bg-surface" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
