import { environment } from '../../../environments/environment';

export interface ApiErrorPayload {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export function extractErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (typeof err === 'string' && err.trim().length > 0) {
    return err;
  }

  if (err && typeof err === 'object') {
    const anyErr = err as {
      message?: string;
      status?: number;
      error?: ApiErrorPayload | string;
    };

    if (anyErr.status === 0) {
      return environment.production
        ? 'Cannot reach the backend API right now. Please wait a few seconds and retry if the server is waking up.'
        : `Cannot reach the backend API at ${environment.apiBaseUrl}. Confirm Spring Boot is running or switch to Demo Mock Mode.`;
    }

    if (anyErr.status === 401) {
      if (anyErr.error && typeof anyErr.error === 'object' && anyErr.error.message) {
        return anyErr.error.message;
      }
      if (typeof anyErr.error === 'string' && anyErr.error.trim().length > 0) {
        return anyErr.error;
      }
      return 'Invalid credentials or expired administrator session.';
    }

    if (anyErr.status === 403) {
      if (anyErr.error && typeof anyErr.error === 'object' && anyErr.error.message) {
        return anyErr.error.message;
      }
      return 'You do not have administrator permission to perform this action.';
    }

    if (anyErr.error && typeof anyErr.error === 'object') {
      const payload = anyErr.error;
      if (payload.fieldErrors) {
        const firstFieldError = Object.values(payload.fieldErrors)[0];
        if (firstFieldError) {
          return payload.message ? `${payload.message}: ${firstFieldError}` : firstFieldError;
        }
      }
      if (payload.message) {
        return payload.message;
      }
    }

    if (typeof anyErr.error === 'string' && anyErr.error.trim().length > 0) {
      return anyErr.error;
    }

    if (anyErr.message) {
      return anyErr.message;
    }
  }

  return fallback;
}
