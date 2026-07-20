import { describe, expect, it, beforeEach } from 'vitest';

import { AlertCategory, SystemAlertType } from '../domain/alert.types';
import { MockAlertPreferenceStore } from '../persistence/mockAlertPreference.store';
import { AlertPreferenceService } from '../services/alertPreference.service';

describe('AlertPreferenceService', () => {
  let service: AlertPreferenceService;
  let store: MockAlertPreferenceStore;

  beforeEach(() => {
    store = new MockAlertPreferenceStore();
    service = new AlertPreferenceService(store);
  });

  it('returns code defaults when no stored overrides exist', async () => {
    const prefs = await service.getResolvedPreferences('member-1');
    const chat = prefs.find((p) => p.category === AlertCategory.ChatNotifications);

    expect(chat?.inAppEnabled).toBe(true);
    expect(chat?.emailEnabled).toBe(false);
  });

  it('ignores updates to non-configurable security categories', async () => {
    await service.savePreferences('member-1', [
      {
        category: AlertCategory.SecurityAlerts,
        inAppEnabled: false,
        emailEnabled: false,
      },
    ]);

    const enabled = await service.isInAppEnabled(
      'member-1',
      SystemAlertType.SecurityIncident,
    );
    expect(enabled).toBe(true);
  });

  it('persists and resolves configurable category overrides', async () => {
    await service.savePreferences('member-1', [
      {
        category: AlertCategory.DeliveryUpdates,
        inAppEnabled: false,
        emailEnabled: true,
      },
    ]);

    const inApp = await service.isInAppEnabled(
      'member-1',
      SystemAlertType.OrderShipped,
    );
    const email = await service.isEmailEnabled(
      'member-1',
      SystemAlertType.OrderDelivered,
    );

    expect(inApp).toBe(false);
    expect(email).toBe(true);
  });

  it('bulk-filters in-app recipients using sparse defaults', async () => {
    await service.savePreferences('member-2', [
      {
        category: AlertCategory.DeliveryUpdates,
        inAppEnabled: false,
        emailEnabled: true,
      },
    ]);

    const filtered = await service.filterInAppEnabledMemberIds(
      ['member-1', 'member-2', 'member-3'],
      SystemAlertType.OrderShipped,
    );

    expect(filtered).toEqual(['member-1', 'member-3']);
  });

  it('delivers unmapped event types in-app by legacy default', async () => {
    const enabled = await service.isInAppEnabled(
      'member-1',
      'unknownType' as SystemAlertType,
    );
    expect(enabled).toBe(true);
  });
});
