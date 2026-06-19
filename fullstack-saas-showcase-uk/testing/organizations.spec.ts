import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '../common/enums';
import { OrganizationsService } from '../organizations/organizations.service';

describe('OrganizationsService — tenant isolation', () => {
  let service: OrganizationsService;

  beforeEach(() => {
    service = new OrganizationsService({} as never);
  });

  it('allows super admin cross-tenant access', () => {
    expect(() =>
      service.assertTenantAccess('org-other', {
        id: '1',
        email: 'super@showcase.uk',
        role: UserRole.SUPER_ADMIN,
        organizationId: null,
      }),
    ).not.toThrow();
  });

  it('denies cross-tenant access for org members', () => {
    expect(() =>
      service.assertTenantAccess('org-other', {
        id: '2',
        email: 'admin@acme.uk',
        role: UserRole.ORG_ADMIN,
        organizationId: 'org-acme',
      }),
    ).toThrow(ForbiddenException);
  });

  it('allows access to own organization', () => {
    expect(() =>
      service.assertTenantAccess('org-acme', {
        id: '2',
        email: 'admin@acme.uk',
        role: UserRole.ORG_ADMIN,
        organizationId: 'org-acme',
      }),
    ).not.toThrow();
  });
});
