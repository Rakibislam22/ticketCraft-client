import axios from 'axios';
import { clearToken, getToken } from './auth-storage';

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;
  details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code = 'INTERNAL',
    fields?: Record<string, string>,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

const baseURL = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')}/api`
  : 'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 0;
      const body = error.response?.data as
        | {
            error?: {
              code?: string;
              message?: string;
              details?: Record<string, unknown> & {
                fields?: Record<string, string>;
              };
            };
          }
        | undefined;

      if (status === 401) {
        clearToken();
      }

      if (status === 429) {
        return Promise.reject(
          new ApiError(
            'Too many attempts. Try again in a few minutes.',
            429,
            'RATE_LIMITED',
          ),
        );
      }

      if (body?.error) {
        return Promise.reject(
          new ApiError(
            body.error.message ?? 'Request failed.',
            status,
            body.error.code ?? 'INTERNAL',
            body.error.details?.fields,
            body.error.details,
          ),
        );
      }

      if (status === 0) {
        return Promise.reject(
          new ApiError(
            'Could not reach the server. Check your connection or try again.',
            0,
            'NETWORK_ERROR',
          ),
        );
      }
    }

    return Promise.reject(new ApiError('Unexpected error.', 500, 'INTERNAL'));
  },
);
