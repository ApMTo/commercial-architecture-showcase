import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SortingState } from '@tanstack/react-table';
import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { fetchProjects } from '../api/projectTable.api';
import { usePaginationWithFilterReset } from '../hooks/usePaginationWithFilterReset';
import {
  ProjectRow,
  ProjectTableFilter,
  QueryKeys,
} from '../types/projectTable.types';

interface ProjectTableContextValue {
  rows: ProjectRow[];
  totalCount: number;
  isLoading: boolean;
  filter: ProjectTableFilter;
  setFilter: React.Dispatch<React.SetStateAction<ProjectTableFilter>>;
  paginationState: { pageIndex: number; pageSize: number };
  setPaginationState: (updater: unknown) => void;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  archiveProject: (id: string) => Promise<void>;
}

const ProjectTableContext = createContext<ProjectTableContextValue | null>(null);

export function useProjectTable() {
  const ctx = useContext(ProjectTableContext);
  if (!ctx) throw new Error('useProjectTable must be used within ProjectTableProvider');
  return ctx;
}

export function ProjectTableProvider({ children }: PropsWithChildren) {
  const [filter, setFilter] = useState<ProjectTableFilter>({ search: '', status: null });
  const [sorting, setSorting] = useState<SortingState>([]);
  const queryClient = useQueryClient();

  const { paginationState, setPaginationState } = usePaginationWithFilterReset({
    filter,
    urlPath: '/projects',
  });

  const query = useQuery({
    queryKey: [
      QueryKeys.PROJECTS,
      paginationState.pageIndex,
      paginationState.pageSize,
      filter,
    ],
    queryFn: () =>
      fetchProjects({
        page: paginationState.pageIndex,
        pageSize: paginationState.pageSize,
        filter,
      }),
  });

  const archiveProject = useCallback(
    async (id: string) => {
      await new Promise((r) => setTimeout(r, 300));
      void queryClient.invalidateQueries({ queryKey: [QueryKeys.PROJECTS] });
      console.info(`Archived project ${id}`);
    },
    [queryClient],
  );

  const value = useMemo<ProjectTableContextValue>(
    () => ({
      rows: query.data?.data ?? [],
      totalCount: query.data?.totalCount ?? 0,
      isLoading: query.isLoading,
      filter,
      setFilter,
      paginationState,
      setPaginationState,
      sorting,
      setSorting,
      archiveProject,
    }),
    [query, filter, paginationState, setPaginationState, sorting, archiveProject],
  );

  return (
    <ProjectTableContext.Provider value={value}>
      {children}
    </ProjectTableContext.Provider>
  );
}
