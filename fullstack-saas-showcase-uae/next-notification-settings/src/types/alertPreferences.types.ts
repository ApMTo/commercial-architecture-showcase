export enum AlertCategory {
  OrderUpdates = 'orderUpdates',
  DeliveryUpdates = 'deliveryUpdates',
  SecurityAlerts = 'securityAlerts',
}

export enum AlertGroup {
  Commerce = 'commerce',
  Security = 'security',
}

export interface ResolvedAlertPreference {
  category: AlertCategory;
  label: string;
  group: AlertGroup;
  configurable: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
}

export interface UpdateAlertPreferencesPayload {
  preferences: {
    category: AlertCategory;
    inAppEnabled: boolean;
    emailEnabled: boolean;
  }[];
}

export const QueryKeys = {
  ALERT_PREFERENCES: 'alertPreferences',
} as const;
