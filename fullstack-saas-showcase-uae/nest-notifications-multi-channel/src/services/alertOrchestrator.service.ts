import { DispatchAlertPayload, DispatchResult } from '../domain/alert.types';
import { AlertPreferenceService } from './alertPreference.service';

export interface EmailDeliveryPort {
  send(params: {
    memberId: string;
    subject: string;
    body: string;
  }): Promise<boolean>;
}

export interface InAppNotificationPort {
  create(params: {
    memberId: string;
    title: string;
    body: string;
    metadata?: Record<string, unknown>;
  }): Promise<void>;
}

export interface FeatureFlagPort {
  isEmailChannelEnabled(): boolean;
}

/** Orchestrates multi-channel delivery with preference gating and graceful degradation. */
export class AlertOrchestratorService {
  constructor(
    private readonly preferenceService: AlertPreferenceService,
    private readonly inAppPort: InAppNotificationPort,
    private readonly emailPort: EmailDeliveryPort,
    private readonly featureFlags: FeatureFlagPort,
  ) {}

  async dispatch(payload: DispatchAlertPayload): Promise<DispatchResult> {
    const result: DispatchResult = {
      inAppDelivered: [],
      emailDelivered: [],
      emailSkipped: [],
      inAppSkipped: [],
    };

    const inAppRecipients = await this.preferenceService.filterInAppEnabledMemberIds(
      payload.recipientIds,
      payload.type,
    );
    const inAppSet = new Set(inAppRecipients);

    for (const memberId of payload.recipientIds) {
      if (inAppSet.has(memberId)) {
        await this.inAppPort.create({
          memberId,
          title: payload.title,
          body: payload.body,
          metadata: payload.metadata,
        });
        result.inAppDelivered.push(memberId);
      } else {
        result.inAppSkipped.push(memberId);
      }
    }

    if (!this.featureFlags.isEmailChannelEnabled()) {
      result.emailSkipped.push(...payload.recipientIds);
      return result;
    }

    for (const memberId of payload.recipientIds) {
      const emailEnabled = await this.preferenceService.isEmailEnabled(
        memberId,
        payload.type,
      );

      if (!emailEnabled) {
        result.emailSkipped.push(memberId);
        continue;
      }

      const sent = await this.emailPort.send({
        memberId,
        subject: payload.title,
        body: payload.body,
      });

      if (sent) {
        result.emailDelivered.push(memberId);
      } else {
        result.emailSkipped.push(memberId);
      }
    }

    return result;
  }
}
