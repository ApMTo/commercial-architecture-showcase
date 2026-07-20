import {
  AccountFeeContext,
  ChildLineItem,
  ParentLineItem,
  PricingConfigRow,
  PricingContext,
  RuleKind,
  ServiceKind,
} from '../domain/pricing.types';
import { RuleRegistry } from '../registry/ruleRegistry';
import { LineItemRule, ModifierRule } from '../domain/pricing.types';

const PLATFORM_SERVICE_FEE_RATE = 0.05;

export interface PricingConfigStore {
  getConfigRows(regionCode: string, serviceKind: ServiceKind): Promise<PricingConfigRow[]>;
}

export interface AccountFeeStore {
  getFeeContext(accountId?: string): Promise<AccountFeeContext>;
}

export interface BasePricingStore {
  getBaseFees(regionCode: string, serviceKind: ServiceKind): Promise<{
    platformFee: number;
    processingFee: number;
    serviceName: string;
  }>;
}

/**
 * Two-phase pricing pipeline:
 * Phase 1 — Modifier rules adjust base fees and set tiers
 * Phase 2 — Line-item rules emit additional rows
 * Final   — Aggregate parent with service fee
 */
export class PricingPipelineService {
  constructor(
    private readonly registry: RuleRegistry,
    private readonly configStore: PricingConfigStore,
    private readonly basePricingStore: BasePricingStore,
    private readonly accountFeeStore: AccountFeeStore,
  ) {}

  async calculate(params: {
    regionCode: string;
    serviceKind: ServiceKind;
    unitCount: number;
    accountId?: string;
    resourceId?: string;
    isExpedited?: boolean;
  }): Promise<ParentLineItem> {
    const { regionCode, serviceKind, unitCount, accountId, resourceId, isExpedited } =
      params;

    const [configRows, basePricing, feeContext] = await Promise.all([
      this.configStore.getConfigRows(regionCode, serviceKind),
      this.basePricingStore.getBaseFees(regionCode, serviceKind),
      this.accountFeeStore.getFeeContext(accountId),
    ]);

    if (configRows.length === 0) {
      throw new Error(`No pricing config for ${regionCode}/${serviceKind}`);
    }

    const ctx: PricingContext = {
      regionCode,
      serviceKind,
      unitCount,
      accountId,
      resourceId,
      isExpedited,
      baseFees: {
        platformFee: basePricing.platformFee,
        processingFee: basePricing.processingFee,
      },
      tiers: [],
      traitLabels: [],
    };

    const sorted = [...configRows].sort((a, b) => a.ruleOrder - b.ruleOrder);

    for (const row of sorted) {
      const rule = this.registry.get(row.ruleName);
      if (!rule || rule.kind !== RuleKind.Modifier) continue;

      const result = await (rule as ModifierRule).apply(ctx, row.ruleConfig);
      ctx.baseFees.platformFee += result.feeDelta.platformFee;
      ctx.baseFees.processingFee += result.feeDelta.processingFee;
      if (result.tiers) ctx.tiers = result.tiers;
      if (result.traitLabel) ctx.traitLabels.push(result.traitLabel);
    }

    const basePlatform = applyFeeExclusion(
      ctx.baseFees.platformFee,
      feeContext.excludePlatformFees,
    );
    const baseProcessing = applyFeeExclusion(
      ctx.baseFees.processingFee,
      feeContext.excludeProcessingFees,
    );

    const childLineItems: ChildLineItem[] = [
      {
        name: 'Base unit',
        platformFee: basePlatform,
        processingFee: baseProcessing,
        sequence: 0,
      },
    ];

    for (const row of sorted) {
      const rule = this.registry.get(row.ruleName);
      if (!rule || rule.kind !== RuleKind.LineItem) continue;

      const result = await (rule as LineItemRule).apply(ctx, row.ruleConfig);
      if (result.traitLabel) ctx.traitLabels.push(result.traitLabel);

      for (const item of result.lineItems) {
        childLineItems.push({
          name: item.description,
          platformFee: applyFeeExclusion(item.platformFee, feeContext.excludePlatformFees),
          processingFee: applyFeeExclusion(
            item.processingFee,
            feeContext.excludeProcessingFees,
          ),
          sequence: childLineItems.length,
        });
      }
    }

    const rawPlatform = childLineItems.reduce((s, c) => s + c.platformFee, 0);
    const rawProcessing = childLineItems.reduce((s, c) => s + c.processingFee, 0);

    const totalPlatform = applyFeeOverride(
      rawPlatform,
      feeContext.platformFeeOverride,
      feeContext.excludePlatformFees,
    );
    const totalProcessing = applyFeeOverride(
      rawProcessing,
      feeContext.processingFeeOverride,
      feeContext.excludeProcessingFees,
    );

    const subtotal = round2(totalPlatform + totalProcessing);
    const serviceFee = round2(subtotal * PLATFORM_SERVICE_FEE_RATE);
    const traitSuffix =
      ctx.traitLabels.length > 0 ? ` (${ctx.traitLabels.join(', ')})` : '';

    return {
      name: `${basePricing.serviceName} – ${unitCount} units${traitSuffix}`,
      platformFee: totalPlatform,
      processingFee: totalProcessing,
      serviceFee,
      totalAmount: round2(subtotal + serviceFee),
      childLineItems,
    };
  }
}

function applyFeeExclusion(amount: number, excluded: boolean): number {
  return excluded ? 0 : amount;
}

function applyFeeOverride(
  amount: number,
  override: number | undefined,
  excluded: boolean,
): number {
  if (excluded) return 0;
  if (override !== undefined) return override;
  return round2(amount);
}

function round2(n: number): number {
  return Number.parseFloat(n.toFixed(2));
}
