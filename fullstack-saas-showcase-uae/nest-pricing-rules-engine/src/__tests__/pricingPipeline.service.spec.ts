import { describe, expect, it, beforeEach } from 'vitest';

import { RuleRegistry } from '../registry/ruleRegistry';
import { AdditionalUnitsRule, FlatSurchargeRule } from '../rules/lineItemRules';
import { ExpeditedModifierRule, TierModifierRule } from '../rules/modifierRules';
import {
  MockAccountFeeStore,
  MockBasePricingStore,
  MockPricingConfigStore,
} from '../config/mockPricingConfig.store';
import { PricingPipelineService } from '../services/pricingPipeline.service';
import { ServiceKind } from '../domain/pricing.types';

describe('PricingPipelineService', () => {
  let pipeline: PricingPipelineService;

  beforeEach(() => {
    const registry = new RuleRegistry();
    registry.register(new TierModifierRule());
    registry.register(new ExpeditedModifierRule());
    registry.register(new AdditionalUnitsRule());
    registry.register(new FlatSurchargeRule());

    pipeline = new PricingPipelineService(
      registry,
      new MockPricingConfigStore(),
      new MockBasePricingStore(),
      new MockAccountFeeStore(),
    );
  });

  it('calculates base pricing for a single unit', async () => {
    const result = await pipeline.calculate({
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      unitCount: 1,
    });

    expect(result.childLineItems).toHaveLength(1);
    expect(result.totalAmount).toBeGreaterThan(0);
  });

  it('emits additional line items for multi-unit orders', async () => {
    const result = await pipeline.calculate({
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      unitCount: 3,
    });

    expect(result.childLineItems.length).toBeGreaterThan(1);
  });

  it('applies expedited trait modifier to parent name', async () => {
    const result = await pipeline.calculate({
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      unitCount: 1,
      isExpedited: true,
    });

    expect(result.name).toContain('Expedited');
    expect(result.processingFee).toBeGreaterThan(25);
  });

  it('respects account fee exclusions', async () => {
    const accountStore = new MockAccountFeeStore();
    accountStore.setContext('acct-vip', {
      excludePlatformFees: true,
      excludeProcessingFees: false,
    });

    const registry = new RuleRegistry();
    registry.register(new TierModifierRule());
    registry.register(new ExpeditedModifierRule());
    registry.register(new AdditionalUnitsRule());

    const vipPipeline = new PricingPipelineService(
      registry,
      new MockPricingConfigStore(),
      new MockBasePricingStore(),
      accountStore,
    );

    const result = await vipPipeline.calculate({
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      unitCount: 1,
      accountId: 'acct-vip',
    });

    expect(result.platformFee).toBe(0);
    expect(result.processingFee).toBeGreaterThan(0);
  });
});
