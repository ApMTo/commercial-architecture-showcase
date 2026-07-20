export interface ProjectEntity {
  id: string;
  name: string;
  status: string;
  accountId: string;
  partnerOrgId?: string;
  budgetCents: number;
  description?: string;
  milestones?: MilestoneEntity[];
  teamMembers?: TeamMemberEntity[];
  auditLog?: AuditEntryEntity[];
}

export interface MilestoneEntity {
  id: string;
  title: string;
  dueDate: string;
}

export interface TeamMemberEntity {
  id: string;
  name: string;
  role: string;
}

export interface AuditEntryEntity {
  id: string;
  action: string;
  actorId: string;
  createdAt: string;
}

export type ProjectIncludeProfile =
  | 'checkout'
  | 'detail'
  | 'admin';

export interface ProjectCheckoutView {
  id: string;
  name: string;
  budgetCents: number;
  accountId: string;
}

export interface ProjectDetailView {
  id: string;
  name: string;
  status: string;
  description?: string;
  milestones: MilestoneEntity[];
  teamMembers: TeamMemberEntity[];
}

export interface AuthenticatedMember {
  id: string;
  accountOrgId?: string;
  partnerOrgId?: string;
  isPlatformUser: boolean;
}
