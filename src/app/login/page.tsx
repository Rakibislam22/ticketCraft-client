'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { loginSchema, type LoginValues } from '@/lib/schemas';
import { getDashboardPath } from '@/lib/safe-next';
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
      <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Log in
        </h1>
        <p className="mt-1 text-sm text-muted">
          Use your TicketCraft account to buy tickets or manage events.
        </p>

        {blockedNotice ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
          >
            Your account is blocked.
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-4"
          noValidate
        >
          <Input
            label="Email"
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

          <Button
            type="submit"
            loading={isSubmitting}
            className="w-full"
          >
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          No account yet?{' '}
          <Link
            href={
              nextParam
                ? `/register?next=${encodeURIComponent(nextParam)}`
                : '/register'
            }
            className="font-medium text-accent hover:text-accent-strong"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12">
          <div className="h-80 animate-pulse rounded-[8px] border border-border bg-surface" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
