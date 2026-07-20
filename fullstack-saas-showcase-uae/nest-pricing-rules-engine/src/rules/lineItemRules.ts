import {
  LineItemRule,
  LineItemRuleResult,
  PricingContext,
  RuleKind,
} from '../domain/pricing.types';

interface AdditionalUnitsConfig {
  tiers: { unitRange: [number, number]; platformFee: number; processingFee: number }[];
}

/** Emits line items for units beyond the first tier. */
export class AdditionalUnitsRule implements LineItemRule<AdditionalUnitsConfig> {
  readonly name = 'AdditionalUnitsRule';
  readonly kind = RuleKind.LineItem as const;

  async apply(
    ctx: PricingContext,
    config: AdditionalUnitsConfig,
  ): Promise<LineItemRuleResult> {
    const tiers = ctx.tiers.length > 0 ? ctx.tiers : config.tiers;
    const lineItems: LineItemRuleResult['lineItems'] = [];

    let remaining = ctx.unitCount;
    for (const tier of tiers) {
      const [, max] = tier.unitRange;
      const unitsInTier = Math.min(remaining, max - tier.unitRange[0] + 1);
      if (unitsInTier <= 0) continue;

      if (tier.unitRange[0] > 1) {
        lineItems.push({
          description: `Additional units (${tier.unitRange[0]}–${max})`,
          platformFee: tier.platformFee * unitsInTier,
          processingFee: tier.processingFee * unitsInTier,
        });
      }

      remaining -= unitsInTier;
      if (remaining <= 0) break;
    }

    return { lineItems };
  }
}

interface FlatSurchargeConfig {
  description: string;
  platformFee: number;
  processingFee: number;
  traitLabel?: string;
}

/** Emits a flat surcharge line item (e.g., compliance fee). */
export class FlatSurchargeRule implements LineItemRule<FlatSurchargeConfig> {
  readonly name = 'FlatSurchargeRule';
  readonly kind = RuleKind.LineItem as const;

  async apply(
    _ctx: PricingContext,
    config: FlatSurchargeConfig,
  ): Promise<LineItemRuleResult> {
    return {
      lineItems: [
        {
          description: config.description,
          platformFee: config.platformFee,
          processingFee: config.processingFee,
        },
      ],
      traitLabel: config.traitLabel,
    };
  }
}
