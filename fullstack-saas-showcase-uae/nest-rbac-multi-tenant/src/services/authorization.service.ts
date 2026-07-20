import {
  AuthenticatedMember,
  MemberRole,
  ResourceAccessContext,
  TenantScope,
} from '../domain/member.types';

export interface MemberRoleInfo {
  isPlatformAdmin: boolean;
  isPlatformUser: boolean;
  isPartnerAdmin: boolean;
  isPartnerUser: boolean;
  isAccountAdmin: boolean;
  isAccountUser: boolean;
  isIndividual: boolean;
}

export class MemberRoleService {
  getRoleInfo(member: AuthenticatedMember): MemberRoleInfo {
    return {
      isPlatformAdmin: member.isPlatformAdmin,
      isPlatformUser: member.isPlatformUser || member.isPlatformAdmin,
      isPartnerAdmin: member.isPartnerAdmin,
      isPartnerUser: member.isPartnerUser || member.isPartnerAdmin,
      isAccountAdmin: member.isAccountAdmin,
      isAccountUser: member.isAccountUser || member.isAccountAdmin,
      isIndividual: member.isIndividual,
    };
  }
}

export class AuthorizationService {
  constructor(private readonly roleService: MemberRoleService) {}

  canActivateForScope(
    member: AuthenticatedMember,
    scopes: TenantScope[],
    roles: MemberRole[],
  ): boolean {
    const info = this.roleService.getRoleInfo(member);

    return (
      this.checkPlatform(scopes, roles, info) ||
      this.checkPartner(scopes, roles, info) ||
      this.checkAccount(scopes, roles, info) ||
      this.checkIndividual(scopes, info)
    );
  }

  assertCanAccessResource(
    member: AuthenticatedMember,
    context: ResourceAccessContext,
  ): void {
    const info = this.roleService.getRoleInfo(member);

    if (info.isPlatformAdmin || info.isPlatformUser) return;

    if (info.isPartnerAdmin || info.isPartnerUser) {
      if (context.resourcePartnerOrgId === member.partnerOrgId) return;
    }

    if (info.isAccountAdmin || info.isAccountUser) {
      if (context.resourceOwnerAccountId === member.accountOrgId) return;
    }

    if (info.isIndividual && context.resourceOwnerAccountId === member.id) return;

    throw new AccessDeniedError('Insufficient permissions for this resource');
  }

  private checkPlatform(
    scopes: TenantScope[],
    roles: MemberRole[],
    info: MemberRoleInfo,
  ): boolean {
    if (!scopes.includes(TenantScope.Platform)) return false;
    const adminOk = roles.includes(MemberRole.Admin) && info.isPlatformAdmin;
    const userOk = roles.includes(MemberRole.User) && info.isPlatformUser;
    return adminOk || userOk;
  }

  private checkPartner(
    scopes: TenantScope[],
    roles: MemberRole[],
    info: MemberRoleInfo,
  ): boolean {
    if (!scopes.includes(TenantScope.Partner)) return false;
    const adminOk = roles.includes(MemberRole.Admin) && info.isPartnerAdmin;
    const userOk = roles.includes(MemberRole.User) && info.isPartnerUser;
    return adminOk || userOk;
  }

  private checkAccount(
    scopes: TenantScope[],
    roles: MemberRole[],
    info: MemberRoleInfo,
  ): boolean {
    if (!scopes.includes(TenantScope.Account)) return false;
    const adminOk = roles.includes(MemberRole.Admin) && info.isAccountAdmin;
    const userOk = roles.includes(MemberRole.User) && info.isAccountUser;
    return adminOk || userOk;
  }

  private checkIndividual(scopes: TenantScope[], info: MemberRoleInfo): boolean {
    return scopes.includes(TenantScope.Individual) && info.isIndividual;
  }
}

export class AccessDeniedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AccessDeniedError';
  }
}
