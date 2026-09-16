import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';

import { BetterAuthService } from '../../lib/better-auth/better-auth.service.js';
import { IS_PUBLIC_KEY } from './auth.decorator.js';
import type { RequestWithSession } from './auth.types.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly betterAuth: BetterAuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithSession>();
    const session = await this.betterAuth.getSession(fromNodeHeaders(request.headers));

    if (!session) {
      throw new UnauthorizedException();
    }

    request.session = session;

    return true;
  }
}
