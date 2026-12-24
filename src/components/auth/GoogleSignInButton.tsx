'use client';

import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { clientEnv } from '@/lib/env';

interface GoogleSignInButtonProps {
  role?: 'attendee' | 'organizer';
  next?: string | null;
  onErrorMessage?: (message: string) => void;
}

export function GoogleSignInButton({
  role,
  next,
  onErrorMessage,
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();

  if (!clientEnv.googleClientId) {
    return (
      <button
        type="button"
        onClick={() =>
          toast.info(
            'Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable Google Sign-In.',
          )
        }
        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[4px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-outline hover:bg-surface-alt"
      >
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <div className="flex w-full justify-center">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          if (!credentialResponse.credential) {
            onErrorMessage?.('Google did not return a credential.');
            return;
          }
          try {
            await loginWithGoogle(credentialResponse.credential, role, next);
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
          }
        }}
        onError={() => {
          onErrorMessage?.(
            'Google sign-in popup was blocked or closed. Allow popups for this site and try again.',
          );
        }}
        width="360"
      />
    </div>
  );
}
