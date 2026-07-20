import { AuthenticatedMember, ProjectDetailView } from '../domain/project.types';
import {
  MockProjectRepository,
  toDetailView,
} from '../persistence/mockProject.repository';
import { ResourceAuthorizationService } from '../services/authorization.service';

/** Rich read model for detail pages — controlled relation depth. */
export class GetProjectForDetailUsecase {
  constructor(
    private readonly repo: MockProjectRepository,
    private readonly auth: ResourceAuthorizationService,
  ) {}

  async execute(
    projectId: string,
    member: AuthenticatedMember,
  ): Promise<ProjectDetailView | null> {
    const entity = await this.repo.findById(projectId, 'detail');
    if (!entity) return null;

    this.auth.assertCanAccessProject(member, entity);
    return toDetailView(entity);
  }
}
