import { useCallback, useState } from 'react';
import {
  fetchDatasets,
  fetchOrganizations,
  login,
  type ApiUser,
  type DatasetSummary,
} from './api';

export function useAuth() {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await login(email, password);
      setUser(result.user);
      return result.user;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { user, error, loading, signIn, setUser };
}

export function useDatasets(organizationId: string | null) {
  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    if (!organizationId) return;
    const orgs = await fetchOrganizations() as { id: string }[];
    const org = orgs.find((o) => o.id === organizationId) ?? orgs[0];
    if (!org) return;

    const result = await fetchDatasets(org.id);
    setDatasets(result.items);
    setTotal(result.total);
  }, [organizationId]);

  return { datasets, total, load };
}
