# Meridian Billing Rules Pipeline

Configurable, multi-jurisdiction fee calculation engine using a two-phase rules pipeline with strategy registration and DB-driven rule ordering.

## Problem It Solves

SaaS platforms selling regulated services across countries need pricing that varies by jurisdiction, service type, item count, client overrides, and product traits (priority claims, legal entity type). Hard-coded fee logic becomes unmaintainable. Product teams need to reorder and configure rules without redeploying application code.

## Original Engineering Idea

A **two-phase pipeline** separates concerns:

1. **Modifier rules** adjust base fees and establish pricing tiers (traits)
2. **Line-item rules** emit additional billable rows (extra classes, flat fees)
3. A **registry** maps rule names to implementations; **payment config** (ordered rows) drives execution

Client fee exclusions and custom overrides apply once at the parent aggregate level.

## Why This Architecture

| Decision | Rationale |
|----------|-----------|
| Trait vs LineItem rule types | Prevents rules from both mutating context and emitting items: single responsibility |
| Registry pattern | Open/closed principle: add rules without modifying pipeline |
| DB-driven `ruleOrder` | Operations can tune per-country pricing |
| Parent/child line items | Checkout UI shows breakdown; parent holds authoritative totals |
| Fee context resolved once | Avoids N DB calls per child line item |

## Folder Structure

```
billing-rules-pipeline/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   ├── pricing.types.ts
│   │   └── rule.interface.ts
│   ├── registry/
│   │   └── ruleRegistry.ts
│   ├── rules/
│   │   ├── tierModifier.rule.ts
│   │   ├── additionalUnits.rule.ts
│   │   └── flatSurcharge.rule.ts
│   ├── services/
│   │   └── pricingPipeline.service.ts
│   ├── config/
│   │   └── mockPricingConfig.store.ts
│   └── __tests__/
│       └── pricingPipeline.service.spec.ts
```

## Performance Considerations

- Client fee context loaded once per calculation
- Rules are stateless: safe for concurrent execution
- Pipeline short-circuits on missing config early

## Scalability Considerations

- New countries = new config rows + optional new rule class
- Rule registry bootstraps via DI factory in NestJS production deployment
- Parent totals are authoritative: downstream payment providers read one aggregate

## Possible Improvements

- Rule dependency graph validation at config save time
- Memoization cache keyed by `(region, service, traitHash)`
- Async rule execution for rules requiring external API lookups

## Running Tests

```bash
npm install && npm test
```
