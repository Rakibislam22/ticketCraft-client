'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { User } from '@/types/api';
import { api, ApiError } from './api';
import { clearToken, getToken, setToken } from './auth-storage';
import { safeNext } from './safe-next';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthResponse {
  token: string;
  user: User;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'attendee' | 'organizer';
}

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  blockedNotice: boolean;
  bootstrapError: string | null;
  login: (email: string, password: string, next?: string | null) => Promise<void>;
  register: (input: RegisterInput, next?: string | null) => Promise<void>;
  loginWithGoogle: (
    payload: { idToken?: string; accessToken?: string },
    role?: 'attendee' | 'organizer',
    next?: string | null,
  ) => Promise<void>;
  logout: () => void;
  retry: () => void;
  clearBlockedNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [blockedNotice, setBlockedNotice] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function handleOAuthHashOrBootstrap() {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hashParams = new URLSearchParams(
          window.location.hash.replace(/^#/, ''),
        );
        const accessToken = hashParams.get('access_token');
        if (accessToken) {
          window.history.replaceState(
            null,
            '',
            window.location.pathname + window.location.search,
          );
          let savedState: {
            role?: 'attendee' | 'organizer';
            next?: string | null;
          } = {};
          try {
            const raw = window.sessionStorage.getItem(
              'ticketcraft_google_oauth_state',
            );
            if (raw) {
              savedState = JSON.parse(raw) as typeof savedState;
              window.sessionStorage.removeItem(
                'ticketcraft_google_oauth_state',
              );
            }
          } catch {
            // Ignore storage errors.
          }

          setStatus('loading');
          try {
            const { data } = await api.post<AuthResponse>('/auth/google', {
              accessToken,
              role: savedState.role,
            });
            if (!cancelled) {
              setToken(data.token);
              setUser(data.user);
              setBlockedNotice(false);
              setStatus('authenticated');
              toast.success('Signed in with Google.');
              router.replace(safeNext(savedState.next, data.user.role));
            }
            return;
          } catch (err) {
            if (!cancelled) {
              clearToken();
              setUser(null);
              if (err instanceof ApiError && err.code === 'USER_BLOCKED') {
                setBlockedNotice(true);
                router.replace('/login');
              } else {
                toast.error(
                  err instanceof Error
                    ? err.message
                    : 'Google sign-in failed.',
                );
              }
              setStatus('unauthenticated');
            }
            return;
          }
        }
      }

      const token = getToken();
      if (!token) {
        if (!cancelled) {
          setUser(null);
          setStatus('unauthenticated');
          setBootstrapError(null);
        }
        return;
      }

      setStatus('loading');
      setBootstrapError(null);

      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const { data } = await api.get<User>('/auth/me');
          if (!cancelled) {
            setUser(data);
            setStatus('authenticated');
            setBlockedNotice(false);
          }
          return;
        } catch (err) {
          if (cancelled) {
            return;
          }

          if (err instanceof ApiError) {
            if (err.status === 401) {
              clearToken();
              setUser(null);
              setStatus('unauthenticated');
              return;
            }
            if (err.status === 403 && err.code === 'USER_BLOCKED') {
              clearToken();
              setUser(null);
              setBlockedNotice(true);
              setStatus('unauthenticated');
              return;
            }
          }

          if (attempt < 2) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          } else {
            setBootstrapError(
              'The server is waking up or unreachable. Try again.',
            );
          }
        }
      }
    }

    handleOAuthHashOrBootstrap();
    return () => {
      cancelled = true;
    };
  }, [bootstrapAttempt, router]);

  const login = useCallback(
    async (email: string, password: string, next?: string | null) => {
      const { data } = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      });
      setToken(data.token);
      setUser(data.user);
      setBlockedNotice(false);
      setStatus('authenticated');
      router.replace(safeNext(next, data.user.role));
    },
    [router],
  );

  const register = useCallback(
    async (input: RegisterInput, next?: string | null) => {
      const { data } = await api.post<AuthResponse>('/auth/register', input);
      setToken(data.token);
      setUser(data.user);
      setBlockedNotice(false);
      setStatus('authenticated');
      router.replace(safeNext(next, data.user.role));
    },
    [router],
  );

  const loginWithGoogle = useCallback(
    async (
      payload: { idToken?: string; accessToken?: string },
      role?: 'attendee' | 'organizer',
      next?: string | null,
    ) => {
      const { data } = await api.post<AuthResponse>('/auth/google', {
        ...payload,
        role,
      });
      setToken(data.token);
      setUser(data.user);
      setBlockedNotice(false);
      setStatus('authenticated');
      router.replace(safeNext(next, data.user.role));
    },
    [router],
  );

  const logout = useCallback(() => {
    clearToken();
    queryClient.clear();
    setUser(null);
    setStatus('unauthenticated');
    router.replace('/');
  }, [queryClient, router]);

  const retry = useCallback(() => {
    setBootstrapAttempt((prev) => prev + 1);
  }, []);

  const clearBlockedNotice = useCallback(() => {
    setBlockedNotice(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        status,
        user,
        blockedNotice,
        bootstrapError,
        login,
        register,
        loginWithGoogle,
        logout,
        retry,
        clearBlockedNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return ctx;
}
