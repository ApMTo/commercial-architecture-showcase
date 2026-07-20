export enum MemberRole {
  Admin = 'admin',
  User = 'user',
}

export enum TenantScope {
  Platform = 'platform',
  Partner = 'partner',
  Account = 'account',
  Individual = 'individual',
}

export interface AuthenticatedMember {
  id: string;
  email: string;
  isPlatformAdmin: boolean;
  isPlatformUser: boolean;
  isPartnerAdmin: boolean;
  isPartnerUser: boolean;
  isAccountAdmin: boolean;
  isAccountUser: boolean;
  isIndividual: boolean;
  partnerOrgId?: string;
  accountOrgId?: string;
}

export interface ScopeRequirement {
  scopes: TenantScope[];
  roles: MemberRole[];
}

export interface ResourceAccessContext {
  resourceOwnerAccountId?: string;
  resourcePartnerOrgId?: string;
}

export interface HttpRequestContext {
  member?: AuthenticatedMember;
  isPublic?: boolean;
}

export const REQUIRE_SCOPE_KEY = 'requireScope';
export const PUBLIC_ROUTE_KEY = 'publicRoute';
