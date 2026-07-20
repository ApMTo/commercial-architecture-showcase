export interface ProjectRow {
  id: string;
  name: string;
  status: 'active' | 'archived' | 'draft';
  ownerName: string;
  updatedAt: string;
}

export interface ProjectTableFilter {
  search: string;
  status: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
}

export const QueryKeys = {
  PROJECTS: 'projects',
} as const;
