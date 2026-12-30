export type AdminRole = 'ADMIN';

export interface AuthUser {
  username: string;
  role: string;
  email?: string;
  fullName?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponseDto {
  accessToken: string;
  tokenType?: string;
  expiresIn?: number;
  user: AuthUser;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresAt: number;
  user: AuthUser;
}

export function sanitizeReturnUrl(
  rawUrl: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (!rawUrl) {
    return fallback;
  }

  const trimmed = rawUrl.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed === '/login' ||
    trimmed.startsWith('/login?') ||
    trimmed.startsWith('/login#')
  ) {
    return fallback;
  }

  return trimmed;
}
