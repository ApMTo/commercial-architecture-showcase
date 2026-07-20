import { AuthenticatedMember, ProjectCheckoutView } from '../domain/project.types';
import {
  MockProjectRepository,
  toCheckoutView,
} from '../persistence/mockProject.repository';
import { ResourceAuthorizationService } from '../services/authorization.service';

/** Minimal relation set for payment/checkout flows — avoids join explosion. */
export class GetProjectForCheckoutUsecase {
  constructor(
    private readonly repo: MockProjectRepository,
    private readonly auth: ResourceAuthorizationService,
  ) {}

  async execute(
    projectId: string,
    member: AuthenticatedMember,
  ): Promise<ProjectCheckoutView | null> {
    const entity = await this.repo.findById(projectId, 'checkout');
    if (!entity) return null;

    this.auth.assertCanAccessProject(member, entity);
    return toCheckoutView(entity);
  }
}
