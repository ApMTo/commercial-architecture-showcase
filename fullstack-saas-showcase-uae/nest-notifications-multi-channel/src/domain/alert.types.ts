/** Raw system event types emitted by the platform. */
export enum SystemAlertType {
  OrderPlaced = 'orderPlaced',
  OrderShipped = 'orderShipped',
  OrderDelivered = 'orderDelivered',
  PaymentFailed = 'paymentFailed',
  SubscriptionRenewed = 'subscriptionRenewed',
  SecurityIncident = 'securityIncident',
  TeamInvite = 'teamInvite',
  ChatMessage = 'chatMessage',
  ChatEscalation = 'chatEscalation',
  AiFallback = 'aiFallback',
}

/** User-facing preference categories (collapsed from raw types). */
export enum AlertCategory {
  OrderUpdates = 'orderUpdates',
  DeliveryUpdates = 'deliveryUpdates',
  BillingEvents = 'billingEvents',
  SecurityAlerts = 'securityAlerts',
  TeamCollaboration = 'teamCollaboration',
  ChatNotifications = 'chatNotifications',
  AiAssistant = 'aiAssistant',
}

export enum AlertGroup {
  Commerce = 'commerce',
  Security = 'security',
  Collaboration = 'collaboration',
  Assistant = 'assistant',
}

export enum AlertAudience {
  Member = 'member',
  Manager = 'manager',
  Admin = 'admin',
}

export interface AlertCategoryDefinition {
  category: AlertCategory;
  label: string;
  group: AlertGroup;
  eventTypes: SystemAlertType[];
  inAppDefault: boolean;
  emailDefault: boolean;
  /** When false, category is critical/SLA — always delivers, shown locked in UI. */
  configurable: boolean;
  audiences: AlertAudience[];
}

export interface ResolvedAlertPreference {
  category: AlertCategory;
  label: string;
  group: AlertGroup;
  configurable: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
}

export interface AlertPreferenceUpdate {
  category: AlertCategory;
  inAppEnabled: boolean;
  emailEnabled: boolean;
}

export interface StoredAlertPreference {
  memberId: string;
  category: AlertCategory;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  updatedAt: Date;
}

export interface DispatchAlertPayload {
  type: SystemAlertType;
  recipientIds: string[];
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
}

export interface DispatchResult {
  inAppDelivered: string[];
  emailDelivered: string[];
  emailSkipped: string[];
  inAppSkipped: string[];
}
