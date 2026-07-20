import {
  PaginatedResponse,
  ProjectRow,
  ProjectTableFilter,
} from '../types/projectTable.types';

const MOCK_PROJECTS: ProjectRow[] = Array.from({ length: 47 }, (_, i) => ({
  id: `proj-${i + 1}`,
  name: `Project ${i + 1}`,
  status: (['active', 'archived', 'draft'] as const)[i % 3],
  ownerName: `Owner ${(i % 5) + 1}`,
  updatedAt: new Date(Date.now() - i * 86400000).toISOString(),
}));

export async function fetchProjects(params: {
  page: number;
  pageSize: number;
  filter: ProjectTableFilter;
}): Promise<PaginatedResponse<ProjectRow>> {
  await delay(250);

  let filtered = MOCK_PROJECTS;

  if (params.filter.search) {
    const q = params.filter.search.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(q));
  }

  if (params.filter.status) {
    filtered = filtered.filter((p) => p.status === params.filter.status);
  }

  const start = params.page * params.pageSize;
  const data = filtered.slice(start, start + params.pageSize);

  return { data, totalCount: filtered.length };
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
