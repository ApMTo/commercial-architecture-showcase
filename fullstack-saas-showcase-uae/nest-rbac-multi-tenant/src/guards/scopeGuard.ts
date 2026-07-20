import { HttpRequestContext } from '../domain/member.types';
import {
  getScopeRequirement,
  isPublicRoute,
} from '../decorators/requireScope.decorator';
import { AuthorizationService } from '../services/authorization.service';

export interface RouteHandler {
  handler: object;
}

/** NestJS-style guard — evaluates scope requirements against authenticated member. */
export class ScopeGuard {
  constructor(private readonly authService: AuthorizationService) {}

  canActivate(ctx: HttpRequestContext, route: RouteHandler): boolean {
    if (ctx.isPublic || isPublicRoute(route.handler)) {
      return true;
    }

    const requirement = getScopeRequirement(route.handler);
    if (!requirement) return false;

    const member = ctx.member;
    if (!member) return false;

    return this.authService.canActivateForScope(
      member,
      requirement.scopes,
      requirement.roles,
    );
  }
}
