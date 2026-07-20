import { LineItemRule, ModifierRule, PricingRule } from '../domain/pricing.types';

export class RuleRegistry {
  private readonly rules = new Map<string, PricingRule>();

  register(rule: ModifierRule | LineItemRule): void {
    if (this.rules.has(rule.name)) {
      console.warn(`Rule "${rule.name}" already registered — overwriting.`);
    }
    this.rules.set(rule.name, rule);
  }

  get(name: string): PricingRule | undefined {
    return this.rules.get(name);
  }

  has(name: string): boolean {
    return this.rules.has(name);
  }

  getRegisteredNames(): string[] {
    return [...this.rules.keys()];
  }
}
