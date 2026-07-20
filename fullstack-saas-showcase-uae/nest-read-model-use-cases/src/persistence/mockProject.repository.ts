import {
  ProjectCheckoutView,
  ProjectDetailView,
  ProjectEntity,
  ProjectIncludeProfile,
} from '../domain/project.types';

export interface ProjectRepository {
  findById(id: string, profile: ProjectIncludeProfile): Promise<ProjectEntity | null>;
}

/** Mock repository simulates relation depth via include profiles. */
export class MockProjectRepository implements ProjectRepository {
  private projects = new Map<string, ProjectEntity>();

  seed(project: ProjectEntity): void {
    this.projects.set(project.id, project);
  }

  async findById(
    id: string,
    profile: ProjectIncludeProfile,
  ): Promise<ProjectEntity | null> {
    const full = this.projects.get(id);
    if (!full) return null;

    switch (profile) {
      case 'checkout':
        return {
          id: full.id,
          name: full.name,
          budgetCents: full.budgetCents,
          accountId: full.accountId,
          status: full.status,
        };
      case 'detail':
        return {
          id: full.id,
          name: full.name,
          status: full.status,
          description: full.description,
          accountId: full.accountId,
          budgetCents: full.budgetCents,
          milestones: full.milestones ?? [],
          teamMembers: full.teamMembers ?? [],
        };
      case 'admin':
        return { ...full };
      default:
        return full;
    }
  }
}

export function toCheckoutView(entity: ProjectEntity): ProjectCheckoutView {
  return {
    id: entity.id,
    name: entity.name,
    budgetCents: entity.budgetCents,
    accountId: entity.accountId,
  };
}

export function toDetailView(entity: ProjectEntity): ProjectDetailView {
  return {
    id: entity.id,
    name: entity.name,
    status: entity.status,
    description: entity.description,
    milestones: entity.milestones ?? [],
    teamMembers: entity.teamMembers ?? [],
  };
}
