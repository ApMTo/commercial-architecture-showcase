import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAlertPreferences,
  updateAlertPreferences,
} from '../api/alertPreferences.api';
import {
  QueryKeys,
  UpdateAlertPreferencesPayload,
} from '../types/alertPreferences.types';

export function useGetAlertPreferences(memberId?: string) {
  return useQuery({
    queryKey: [QueryKeys.ALERT_PREFERENCES, memberId],
    queryFn: fetchAlertPreferences,
    enabled: !!memberId,
  });
}

export function useUpdateAlertPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateAlertPreferencesPayload) =>
      updateAlertPreferences(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [QueryKeys.ALERT_PREFERENCES],
      });
    },
  });
}
