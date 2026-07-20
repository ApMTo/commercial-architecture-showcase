import {
  AccountFeeContext,
  PricingConfigRow,
  ServiceKind,
} from '../domain/pricing.types';
import {
  AccountFeeStore,
  BasePricingStore,
  PricingConfigStore,
} from '../services/pricingPipeline.service';

export class MockPricingConfigStore implements PricingConfigStore {
  private readonly rows: PricingConfigRow[] = [
    {
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      ruleName: 'TierModifierRule',
      ruleOrder: 1,
      ruleConfig: {
        tiers: [
          { unitRange: [1, 1], platformFee: 100, processingFee: 25 },
          { unitRange: [2, 5], platformFee: 75, processingFee: 20 },
        ],
      },
    },
    {
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      ruleName: 'ExpeditedModifierRule',
      ruleOrder: 2,
      ruleConfig: { processingFeeDelta: 50, traitLabel: 'Expedited' },
    },
    {
      regionCode: 'NA',
      serviceKind: ServiceKind.StandardFulfillment,
      ruleName: 'AdditionalUnitsRule',
      ruleOrder: 3,
      ruleConfig: {
        tiers: [
          { unitRange: [1, 1], platformFee: 100, processingFee: 25 },
          { unitRange: [2, 5], platformFee: 75, processingFee: 20 },
        ],
      },
    },
  ];

  async getConfigRows(
    regionCode: string,
    serviceKind: ServiceKind,
  ): Promise<PricingConfigRow[]> {
    return this.rows.filter(
      (r) => r.regionCode === regionCode && r.serviceKind === serviceKind,
    );
  }
}

export class MockBasePricingStore implements BasePricingStore {
  async getBaseFees(regionCode: string, serviceKind: ServiceKind) {
    return {
      platformFee: 100,
      processingFee: 25,
      serviceName: `${regionCode} ${serviceKind}`,
    };
  }
}

export class MockAccountFeeStore implements AccountFeeStore {
  private contexts = new Map<string, AccountFeeContext>();

  setContext(accountId: string, ctx: AccountFeeContext): void {
    this.contexts.set(accountId, ctx);
  }

  async getFeeContext(accountId?: string): Promise<AccountFeeContext> {
    if (accountId && this.contexts.has(accountId)) {
      return this.contexts.get(accountId)!;
    }
    return {
      excludePlatformFees: false,
      excludeProcessingFees: false,
    };
  }
}
