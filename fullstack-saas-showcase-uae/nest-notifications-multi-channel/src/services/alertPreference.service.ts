import {
  ALERT_CATEGORY_BY_KEY,
  ALERT_CATEGORY_DEFINITIONS,
  getCategoryForEventType,
} from '../config/alertCategory.config';
import {
  AlertCategory,
  AlertPreferenceUpdate,
  ResolvedAlertPreference,
  SystemAlertType,
} from '../domain/alert.types';
import { AlertPreferenceStore } from '../persistence/mockAlertPreference.store';

export class AlertPreferenceService {
  constructor(private readonly store: AlertPreferenceStore) {}

  /** Full resolved preference list — stored override or code default. */
  async getResolvedPreferences(memberId: string): Promise<ResolvedAlertPreference[]> {
    const stored = await this.store.findByMemberId(memberId);
    const storedByCategory = new Map(stored.map((row) => [row.category, row]));

    return ALERT_CATEGORY_DEFINITIONS.map((def) => {
      const override = def.configurable ? storedByCategory.get(def.category) : undefined;
      return {
        category: def.category,
        label: def.label,
        group: def.group,
        configurable: def.configurable,
        inAppEnabled: override?.inAppEnabled ?? def.inAppDefault,
        emailEnabled: override?.emailEnabled ?? def.emailDefault,
      };
    });
  }

  /** Persist user changes. Non-configurable categories are silently ignored. */
  async savePreferences(memberId: string, updates: AlertPreferenceUpdate[]): Promise<void> {
    const rows = updates
      .filter((u) => ALERT_CATEGORY_BY_KEY[u.category]?.configurable)
      .map((u) => ({
        memberId,
        category: u.category,
        inAppEnabled: u.inAppEnabled,
        emailEnabled: u.emailEnabled,
      }));

    if (rows.length === 0) return;
    await this.store.upsert(rows);
  }

  async isInAppEnabled(memberId: string, eventType: SystemAlertType): Promise<boolean> {
    const category = getCategoryForEventType(eventType);
    if (!category) return true;
    return (await this.resolveCategory(memberId, category)).inAppEnabled;
  }

  async isEmailEnabled(memberId: string, eventType: SystemAlertType): Promise<boolean> {
    const category = getCategoryForEventType(eventType);
    if (!category) return false;
    return (await this.resolveCategory(memberId, category)).emailEnabled;
  }

  /**
   * Bulk filter for broadcast notifications.
   * Returns subset of memberIds that should receive in-app delivery.
   */
  async filterInAppEnabledMemberIds(
    memberIds: string[],
    eventType: SystemAlertType,
  ): Promise<string[]> {
    const category = getCategoryForEventType(eventType);
    if (!category || memberIds.length === 0) return memberIds;

    const def = ALERT_CATEGORY_BY_KEY[category];
    if (!def.configurable) return memberIds;

    const overrides = await this.store.findByMemberIdsAndCategory(memberIds, category);
    const overrideByMember = new Map(overrides.map((o) => [o.memberId, o]));

    return memberIds.filter(
      (id) => overrideByMember.get(id)?.inAppEnabled ?? def.inAppDefault,
    );
  }

  private async resolveCategory(
    memberId: string,
    category: AlertCategory,
  ): Promise<{ inAppEnabled: boolean; emailEnabled: boolean }> {
    const def = ALERT_CATEGORY_BY_KEY[category];
    if (!def.configurable) {
      return { inAppEnabled: def.inAppDefault, emailEnabled: def.emailDefault };
    }

    const override = await this.store.findOne(memberId, category);
    return {
      inAppEnabled: override?.inAppEnabled ?? def.inAppDefault,
      emailEnabled: override?.emailEnabled ?? def.emailDefault,
    };
  }
}
