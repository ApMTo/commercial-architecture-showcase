import { AuthenticatedMember } from '../domain/project.types';

export class ResourceAuthorizationService {
  assertCanAccessProject(
    member: AuthenticatedMember,
    project: { accountId: string; partnerOrgId?: string },
  ): void {
    if (member.isPlatformUser) return;

    if (member.partnerOrgId && member.partnerOrgId === project.partnerOrgId) {
      return;
    }

    if (member.accountOrgId && member.accountOrgId === project.accountId) {
      return;
    }

    throw new Error('Access denied');
  }
}
