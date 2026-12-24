'use client';

import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { clientEnv } from '@/lib/env';

interface GoogleSignInButtonProps {
  role?: 'attendee' | 'organizer';
  next?: string | null;
  onErrorMessage?: (message: string) => void;
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  role,
  next,
  onErrorMessage,
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);

  const startGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setPending(true);
      try {
        await loginWithGoogle({ accessToken: tokenResponse.access_token }, role, next);
        toast.success('Signed in with Google.');
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.code === 'USER_BLOCKED') {
            onErrorMessage?.('Your account is blocked.');
            return;
          }
          onErrorMessage?.(err.message);
          return;
        }
        onErrorMessage?.('Google sign-in failed. Try again.');
      } finally {
        setPending(false);
      }
    },
    onError: () => {
      onErrorMessage?.(
        'Google sign-in popup was blocked or closed. Allow popups for this site and try again.',
      );
    },
  });

  if (!clientEnv.googleClientId) {
    return (
      <button
        type="button"
        onClick={() =>
          toast.info(
            'Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable Google Sign-In.',
          )
        }
        className="flex min-h-[42px] w-full items-center justify-center gap-2.5 rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-outline hover:bg-surface-alt"
      >
        <GoogleMark />
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startGoogleLogin()}
      className="flex min-h-[42px] w-full items-center justify-center gap-2.5 rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors duration-100 hover:border-outline hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-60"
    >
      <GoogleMark />
      <span>{pending ? 'Signing in...' : 'Continue with Google'}</span>
    </button>
  );
}
