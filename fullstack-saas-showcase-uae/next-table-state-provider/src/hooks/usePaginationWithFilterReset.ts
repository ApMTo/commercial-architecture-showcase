import { OnChangeFn, PaginationState } from '@tanstack/react-table';
import { useEffect, useState } from 'react';

interface UsePaginationWithFilterResetProps {
  filter: Record<string, unknown>;
  initialPageSize?: number;
  urlPath?: string;
}

interface UsePaginationWithFilterResetReturn {
  paginationState: PaginationState;
  setPaginationState: OnChangeFn<PaginationState>;
}

/**
 * Resets page index when filters change.
 * Guards URL sync to prevent embedded modal tables from hijacking browser URL.
 */
export function usePaginationWithFilterReset({
  filter,
  initialPageSize = 10,
  urlPath,
}: UsePaginationWithFilterResetProps): UsePaginationWithFilterResetReturn {
  const [paginationState, setPaginationState] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  useEffect(() => {
    setPaginationState((prev) => ({ ...prev, pageIndex: 0 }));

    const isOnTargetPath =
      typeof window !== 'undefined' &&
      (!urlPath || window.location.pathname.startsWith(urlPath));

    if (isOnTargetPath && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('page', '1');
      const target = urlPath ?? window.location.pathname;
      window.history.replaceState(null, '', `${target}?${params.toString()}`);
    }
  }, [filter, urlPath]);

  return { paginationState, setPaginationState };
}
