import { useEffect, useState } from 'react';

/**
 * Keeps table data stable during loading to prevent row flicker.
 * Only updates when isLoading becomes false.
 */
export function useStableTableData<T>(incoming: T[], isLoading?: boolean): T[] {
  const [stable, setStable] = useState<T[]>([]);

  useEffect(() => {
    if (!isLoading) {
      setStable([...incoming]);
    }
  }, [incoming, isLoading]);

  return stable;
}
