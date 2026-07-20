import {
  AlertAudience,
  AlertCategory,
  AlertCategoryDefinition,
  AlertGroup,
  SystemAlertType,
} from '../domain/alert.types';

/**
 * Single source of truth for alert settings UI and delivery gating.
 * Defaults and `configurable` encode product policy in code.
 */
export const ALERT_CATEGORY_DEFINITIONS: AlertCategoryDefinition[] = [
  {
    category: AlertCategory.OrderUpdates,
    label: 'Order updates',
    group: AlertGroup.Commerce,
    eventTypes: [SystemAlertType.OrderPlaced],
    inAppDefault: true,
    emailDefault: true,
    configurable: true,
    audiences: [AlertAudience.Member, AlertAudience.Manager],
  },
  {
    category: AlertCategory.DeliveryUpdates,
    label: 'Delivery updates',
    group: AlertGroup.Commerce,
    eventTypes: [SystemAlertType.OrderShipped, SystemAlertType.OrderDelivered],
    inAppDefault: true,
    emailDefault: true,
    configurable: true,
    audiences: [AlertAudience.Member, AlertAudience.Manager],
  },
  {
    category: AlertCategory.BillingEvents,
    label: 'Billing events',
    group: AlertGroup.Commerce,
    eventTypes: [SystemAlertType.PaymentFailed, SystemAlertType.SubscriptionRenewed],
    inAppDefault: true,
    emailDefault: true,
    configurable: true,
    audiences: [AlertAudience.Member, AlertAudience.Admin],
  },
  {
    category: AlertCategory.SecurityAlerts,
    label: 'Security alerts',
    group: AlertGroup.Security,
    eventTypes: [SystemAlertType.SecurityIncident],
    inAppDefault: true,
    emailDefault: true,
    configurable: false,
    audiences: [AlertAudience.Admin],
  },
  {
    category: AlertCategory.TeamCollaboration,
    label: 'Team invitations',
    group: AlertGroup.Collaboration,
    eventTypes: [SystemAlertType.TeamInvite],
    inAppDefault: true,
    emailDefault: true,
    configurable: true,
    audiences: [AlertAudience.Member, AlertAudience.Manager],
  },
  {
    category: AlertCategory.ChatNotifications,
    label: 'Chat & escalations',
    group: AlertGroup.Collaboration,
    eventTypes: [SystemAlertType.ChatMessage, SystemAlertType.ChatEscalation],
    inAppDefault: true,
    emailDefault: false,
    configurable: true,
    audiences: [AlertAudience.Manager, AlertAudience.Admin],
  },
  {
    category: AlertCategory.AiAssistant,
    label: 'AI assistant fallback',
    group: AlertGroup.Assistant,
    eventTypes: [SystemAlertType.AiFallback],
    inAppDefault: true,
    emailDefault: false,
    configurable: true,
    audiences: [AlertAudience.Admin],
  },
];

export const ALERT_CATEGORY_BY_KEY: Record<AlertCategory, AlertCategoryDefinition> =
  ALERT_CATEGORY_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.category] = def;
      return acc;
    },
    {} as Record<AlertCategory, AlertCategoryDefinition>,
  );

export const EVENT_TYPE_TO_CATEGORY: Partial<Record<SystemAlertType, AlertCategory>> =
  ALERT_CATEGORY_DEFINITIONS.reduce(
    (acc, def) => {
      for (const eventType of def.eventTypes) {
        acc[eventType] = def.category;
      }
      return acc;
    },
    {} as Partial<Record<SystemAlertType, AlertCategory>>,
  );

export const getCategoryForEventType = (
  eventType: SystemAlertType,
): AlertCategory | undefined => EVENT_TYPE_TO_CATEGORY[eventType];

export const getCategoriesForAudience = (
  audience: AlertAudience,
): AlertCategoryDefinition[] =>
  ALERT_CATEGORY_DEFINITIONS.filter((def) => def.audiences.includes(audience));
