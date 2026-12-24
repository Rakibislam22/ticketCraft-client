'use client';

import { useEffect, useState } from 'react';
import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { registerSchema, type RegisterValues } from '@/lib/schemas';
import { getDashboardPath } from '@/lib/safe-next';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const roleParam = searchParams.get('role');
  const initialRole = roleParam === 'organizer' ? 'organizer' : 'attendee';

  const [selectedRole, setSelectedRole] = useState<'attendee' | 'organizer'>(
    initialRole,
  );
  const { status, user, register: registerAccount } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      role: initialRole,
    },
  });

  useEffect(() => {
    if (status === 'authenticated' && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [status, user, router]);

  async function onSubmit(values: RegisterValues) {
    setFormError(null);

    try {
      await registerAccount(values, nextParam);
      toast.success('Account created.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          for (const [field, message] of Object.entries(err.fields)) {
            if (
              field === 'name' ||
              field === 'email' ||
              field === 'password' ||
              field === 'role'
            ) {
              setError(field, { message });
            }
          }
        }
        if (err.code === 'CONFLICT') {
          setFormError('This email is already registered.');
        } else {
          setFormError(err.message);
        }
        return;
      }
      setFormError('Could not create account. Try again.');
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-[4px] bg-accent text-white">
          <Ticket className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Create an account
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Choose whether you are buying tickets or hosting events.
        </p>
      </div>

      <div className="rounded-[4px] border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6 grid grid-cols-2 rounded-[4px] border border-border bg-surface-alt p-1">
          <Link
            href={
              nextParam
                ? `/login?next=${encodeURIComponent(nextParam)}`
                : '/login'
            }
            className="flex min-h-[36px] items-center justify-center rounded-[2px] text-xs font-medium text-muted hover:text-ink"
          >
            Sign In
          </Link>
          <span className="flex min-h-[36px] items-center justify-center rounded-[2px] bg-surface text-xs font-semibold text-ink">
            Create Account
          </span>
        </div>

        {formError ? (
          <div
            role="alert"
            className="mb-4 rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <GoogleSignInButton
          role={selectedRole}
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
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">
              Account type
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center rounded-[4px] border border-border bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-alt has-[:checked]:border-accent has-[:checked]:bg-accent-tint has-[:checked]:font-semibold has-[:checked]:text-accent">
                <input
                  type="radio"
                  value="attendee"
                  className="sr-only"
                  {...register('role', {
                    onChange: () => setSelectedRole('attendee'),
                  })}
                />
                Attendee
              </label>
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center rounded-[4px] border border-border bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-alt has-[:checked]:border-accent has-[:checked]:bg-accent-tint has-[:checked]:font-semibold has-[:checked]:text-accent">
                <input
                  type="radio"
                  value="organizer"
                  className="sr-only"
                  {...register('role', {
                    onChange: () => setSelectedRole('organizer'),
                  })}
                />
                Organizer
              </label>
            </div>
            {errors.role ? (
              <p role="alert" className="text-xs text-danger">
                {errors.role.message}
              </p>
            ) : null}
          </fieldset>

          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            error={errors.name?.message}
            {...register('name')}
          />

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
            autoComplete="new-password"
            hint="Use at least 8 characters."
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" loading={isSubmitting} className="w-full">
            Create Account
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12">
          <div className="h-96 animate-pulse rounded-[4px] border border-border bg-surface" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
