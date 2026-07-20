import { describe, expect, it, beforeEach } from 'vitest';

import { MockProjectRepository } from '../persistence/mockProject.repository';
import { ResourceAuthorizationService } from '../services/authorization.service';
import { GetProjectForCheckoutUsecase } from '../usecases/getProjectForCheckout.usecase';
import { GetProjectForDetailUsecase } from '../usecases/getProjectForDetail.usecase';
import { ProjectUsecases } from '../usecases/project.usecases';

describe('ProjectUsecases', () => {
  let usecases: ProjectUsecases;
  let repo: MockProjectRepository;

  beforeEach(() => {
    repo = new MockProjectRepository();
    const auth = new ResourceAuthorizationService();

    repo.seed({
      id: 'proj-1',
      name: 'Atlas Migration',
      status: 'active',
      accountId: 'acct-1',
      budgetCents: 50000,
      description: 'Cloud migration initiative',
      milestones: [{ id: 'm1', title: 'Phase 1', dueDate: '2026-09-01' }],
      teamMembers: [{ id: 't1', name: 'Alex', role: 'lead' }],
      auditLog: [{ id: 'a1', action: 'created', actorId: 'u1', createdAt: '2026-01-01' }],
    });

    usecases = new ProjectUsecases(
      new GetProjectForCheckoutUsecase(repo, auth),
      new GetProjectForDetailUsecase(repo, auth),
    );
  });

  it('returns minimal checkout view without heavy relations', async () => {
    const view = await usecases.getForCheckout('proj-1', {
      id: 'user-1',
      accountOrgId: 'acct-1',
      isPlatformUser: false,
    });

    expect(view).toEqual({
      id: 'proj-1',
      name: 'Atlas Migration',
      budgetCents: 50000,
      accountId: 'acct-1',
    });
  });

  it('returns detail view with milestones and team', async () => {
    const view = await usecases.getForDetail('proj-1', {
      id: 'user-1',
      accountOrgId: 'acct-1',
      isPlatformUser: false,
    });

    expect(view?.milestones).toHaveLength(1);
    expect(view?.teamMembers).toHaveLength(1);
    expect(view).not.toHaveProperty('auditLog');
  });

  it('denies access for unauthorized members', async () => {
    await expect(
      usecases.getForDetail('proj-1', {
        id: 'user-2',
        accountOrgId: 'acct-other',
        isPlatformUser: false,
      }),
    ).rejects.toThrow('Access denied');
  });
});
