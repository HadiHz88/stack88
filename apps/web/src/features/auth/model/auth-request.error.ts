import type { AuthErrorPayload } from './auth.types';

export class AuthRequestError extends Error {
  readonly code: string | undefined;
  readonly status: number | undefined;
  readonly statusText: string | undefined;
  readonly serverMessage: string | undefined;
  readonly requestId: string | undefined;

  constructor(payload: AuthErrorPayload) {
    super(payload.message ?? payload.statusText ?? 'Auth request failed');
    this.name = 'AuthRequestError';
    this.code = payload.code;
    this.status = payload.status;
    this.statusText = payload.statusText;
    this.serverMessage = payload.message;
    this.requestId = payload.requestId;
  }
}
