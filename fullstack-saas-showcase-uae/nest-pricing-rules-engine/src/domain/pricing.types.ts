export enum ServiceKind {
  StandardFulfillment = 'standardFulfillment',
  ExpressFulfillment = 'expressFulfillment',
  PremiumSupport = 'premiumSupport',
}

export enum RuleKind {
  Modifier = 'modifier',
  LineItem = 'lineItem',
}

export interface PriceTier {
  unitRange: [number, number];
  platformFee: number;
  processingFee: number;
  displayLabel?: string;
}

export interface PricingContext {
  regionCode: string;
  serviceKind: ServiceKind;
  unitCount: number;
  accountId?: string;
  resourceId?: string;
  isExpedited?: boolean;
  baseFees: { platformFee: number; processingFee: number };
  tiers: PriceTier[];
  traitLabels: string[];
}

export interface ModifierRuleResult {
  feeDelta: { platformFee: number; processingFee: number };
  tiers?: PriceTier[];
  traitLabel?: string;
}

export interface LineItemResult {
  description: string;
  platformFee: number;
  processingFee: number;
}

export interface LineItemRuleResult {
  lineItems: LineItemResult[];
  traitLabel?: string;
}

export interface ModifierRule<TConfig = unknown> {
  readonly name: string;
  readonly kind: RuleKind.Modifier;
  apply(ctx: PricingContext, config: TConfig): Promise<ModifierRuleResult>;
}

export interface LineItemRule<TConfig = unknown> {
  readonly name: string;
  readonly kind: RuleKind.LineItem;
  apply(ctx: PricingContext, config: TConfig): Promise<LineItemRuleResult>;
}

export type PricingRule = ModifierRule | LineItemRule;

export interface PricingConfigRow {
  regionCode: string;
  serviceKind: ServiceKind;
  ruleName: string;
  ruleOrder: number;
  ruleConfig: Record<string, unknown>;
}

export interface ChildLineItem {
  name: string;
  platformFee: number;
  processingFee: number;
  sequence: number;
}

export interface ParentLineItem {
  name: string;
  platformFee: number;
  processingFee: number;
  serviceFee: number;
  totalAmount: number;
  childLineItems: ChildLineItem[];
}

export interface AccountFeeContext {
  excludePlatformFees: boolean;
  excludeProcessingFees: boolean;
  platformFeeOverride?: number;
  processingFeeOverride?: number;
}
