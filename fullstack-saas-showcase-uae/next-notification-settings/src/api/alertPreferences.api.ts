import {
  AlertCategory,
  AlertGroup,
  ResolvedAlertPreference,
  UpdateAlertPreferencesPayload,
} from '../types/alertPreferences.types';

/** Mock API — replace with fetch/axios in production. */
const MOCK_PREFERENCES: ResolvedAlertPreference[] = [
  {
    category: AlertCategory.OrderUpdates,
    label: 'Order updates',
    group: AlertGroup.Commerce,
    configurable: true,
    inAppEnabled: true,
    emailEnabled: true,
  },
  {
    category: AlertCategory.DeliveryUpdates,
    label: 'Delivery updates',
    group: AlertGroup.Commerce,
    configurable: true,
    inAppEnabled: true,
    emailEnabled: false,
  },
  {
    category: AlertCategory.SecurityAlerts,
    label: 'Security alerts',
    group: AlertGroup.Security,
    configurable: false,
    inAppEnabled: true,
    emailEnabled: true,
  },
];

let store = structuredClone(MOCK_PREFERENCES);

export async function fetchAlertPreferences(): Promise<ResolvedAlertPreference[]> {
  await delay(300);
  return structuredClone(store);
}

export async function updateAlertPreferences(
  payload: UpdateAlertPreferencesPayload,
): Promise<void> {
  await delay(400);

  for (const update of payload.preferences) {
    const pref = store.find((p) => p.category === update.category);
    if (pref?.configurable) {
      pref.inAppEnabled = update.inAppEnabled;
      pref.emailEnabled = update.emailEnabled;
    }
  }
}

export function resetMockStore(): void {
  store = structuredClone(MOCK_PREFERENCES);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
