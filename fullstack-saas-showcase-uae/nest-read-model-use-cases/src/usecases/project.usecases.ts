import { AuthenticatedMember } from '../domain/project.types';
import { GetProjectForCheckoutUsecase } from './getProjectForCheckout.usecase';
import { GetProjectForDetailUsecase } from './getProjectForDetail.usecase';

/** Facade — controllers depend on one entry point, not individual use cases. */
export class ProjectUsecases {
  constructor(
    private readonly checkout: GetProjectForCheckoutUsecase,
    private readonly detail: GetProjectForDetailUsecase,
  ) {}

  getForCheckout(projectId: string, member: AuthenticatedMember) {
    return this.checkout.execute(projectId, member);
  }

  getForDetail(projectId: string, member: AuthenticatedMember) {
    return this.detail.execute(projectId, member);
  }
}
