import {
  ModifierRule,
  ModifierRuleResult,
  PriceTier,
  PricingContext,
  RuleKind,
} from '../domain/pricing.types';

interface TierModifierConfig {
  tiers: PriceTier[];
}

/** Establishes tier structure and optionally adjusts base fees. */
export class TierModifierRule implements ModifierRule<TierModifierConfig> {
  readonly name = 'TierModifierRule';
  readonly kind = RuleKind.Modifier as const;

  async apply(
    ctx: PricingContext,
    config: TierModifierConfig,
  ): Promise<ModifierRuleResult> {
    return {
      feeDelta: { platformFee: 0, processingFee: 0 },
      tiers: config.tiers,
    };
  }
}

interface ExpeditedModifierConfig {
  processingFeeDelta: number;
  traitLabel: string;
}

/** Adds expedited processing surcharge to base fees. */
export class ExpeditedModifierRule implements ModifierRule<ExpeditedModifierConfig> {
  readonly name = 'ExpeditedModifierRule';
  readonly kind = RuleKind.Modifier as const;

  async apply(
    ctx: PricingContext,
    config: ExpeditedModifierConfig,
  ): Promise<ModifierRuleResult> {
    if (!ctx.isExpedited) {
      return { feeDelta: { platformFee: 0, processingFee: 0 } };
    }

    return {
      feeDelta: { platformFee: 0, processingFee: config.processingFeeDelta },
      traitLabel: config.traitLabel,
    };
  }
}
