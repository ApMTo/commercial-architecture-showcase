import { describe, expect, it, beforeEach } from 'vitest';

import {
  REQUIRE_SCOPE_KEY,
  getScopeRequirement,
} from '../decorators/requireScope.decorator';
import { ScopeGuard } from '../guards/scopeGuard';
import {
  AccessDeniedError,
  AuthorizationService,
  MemberRoleService,
} from '../services/authorization.service';
import {
  AuthenticatedMember,
  MemberRole,
  TenantScope,
} from '../domain/member.types';

function createHandler(requirement: {
  scopes: TenantScope[];
  roles: MemberRole[];
}): object {
  const handler = function handler() {
    return [];
  };
  Reflect.defineMetadata(REQUIRE_SCOPE_KEY, requirement, handler);
  return handler;
}

describe('ScopeGuard', () => {
  let guard: ScopeGuard;
  let authService: AuthorizationService;

  const listAllProjectsHandler = createHandler({
    scopes: [TenantScope.Platform],
    roles: [MemberRole.Admin],
  });

  const listAccountProjectsHandler = createHandler({
    scopes: [TenantScope.Account],
    roles: [MemberRole.User],
  });

  beforeEach(() => {
    authService = new AuthorizationService(new MemberRoleService());
    guard = new ScopeGuard(authService);
  });

  const platformAdmin: AuthenticatedMember = {
    id: '1',
    email: 'admin@platform.io',
    isPlatformAdmin: true,
    isPlatformUser: false,
    isPartnerAdmin: false,
    isPartnerUser: false,
    isAccountAdmin: false,
    isAccountUser: false,
    isIndividual: false,
  };

  const accountUser: AuthenticatedMember = {
    id: '2',
    email: 'user@acme.io',
    isPlatformAdmin: false,
    isPlatformUser: false,
    isPartnerAdmin: false,
    isPartnerUser: false,
    isAccountAdmin: false,
    isAccountUser: true,
    isIndividual: false,
    accountOrgId: 'acct-1',
  };

  it('allows platform admin on platform-scoped routes', () => {
    expect(getScopeRequirement(listAllProjectsHandler)).toBeDefined();
    const allowed = guard.canActivate(
      { member: platformAdmin },
      { handler: listAllProjectsHandler },
    );
    expect(allowed).toBe(true);
  });

  it('denies account user on platform admin routes', () => {
    const allowed = guard.canActivate(
      { member: accountUser },
      { handler: listAllProjectsHandler },
    );
    expect(allowed).toBe(false);
  });

  it('allows account user on account-scoped routes', () => {
    const allowed = guard.canActivate(
      { member: accountUser },
      { handler: listAccountProjectsHandler },
    );
    expect(allowed).toBe(true);
  });

  it('asserts resource-level access for partner org', () => {
    const partnerUser: AuthenticatedMember = {
      ...accountUser,
      isAccountUser: false,
      isPartnerUser: true,
      partnerOrgId: 'partner-9',
    };

    expect(() =>
      authService.assertCanAccessResource(partnerUser, {
        resourcePartnerOrgId: 'partner-9',
      }),
    ).not.toThrow();

    expect(() =>
      authService.assertCanAccessResource(partnerUser, {
        resourcePartnerOrgId: 'partner-other',
      }),
    ).toThrow(AccessDeniedError);
  });
});
