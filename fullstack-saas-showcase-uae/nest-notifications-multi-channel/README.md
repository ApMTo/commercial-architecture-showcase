# SignalBridge Notification Service

Multi-channel notification orchestration with category-based user preferences, sparse storage, and audience-aware delivery gating.

## Problem It Solves

Enterprise platforms emit dozens of raw notification event types. Users cannot reasonably configure each one individually. Operations teams need **critical alerts** that always deliver regardless of user settings. The system must support in-app, email, and real-time channels without duplicating preference logic.

## Original Engineering Idea

Map many low-level event types into fewer user-facing **categories**. Store only **overrides** (sparse model): absence of a row means "use code default." Non-configurable categories (SLA/critical) are locked on in the UI and always deliver. Bulk filtering optimizes multi-recipient broadcasts.

## Why This Architecture

| Decision | Rationale |
|----------|-----------|
| Category SSOT in code | Product spec lives in one config array; new event types map without schema changes |
| Sparse preference rows | No migration seeding; defaults apply automatically |
| Separate in-app vs email gates | Channels have different defaults and kill-switches |
| Bulk `filterEnabledUserIds` | Single DB query for N recipients instead of N lookups |
| Audience metadata on categories | Settings screen shows only relevant toggles per persona |

## Folder Structure

```
notification-service/
├── README.md
├── package.json
├── src/
│   ├── config/
│   │   └── alertCategory.config.ts      # Single source of truth
│   ├── domain/
│   │   ├── alert.types.ts               # Domain enums & interfaces
│   │   └── alertPreference.entity.ts    # Persistence shape
│   ├── persistence/
│   │   └── mockAlertPreference.store.ts # In-memory mock DB
│   ├── services/
│   │   ├── alertPreference.service.ts   # Resolve, save, filter
│   │   ├── alertOrchestrator.service.ts # Multi-channel dispatch
│   │   └── emailDelivery.service.ts     # Email channel adapter
│   └── __tests__/
│       └── alertPreference.service.spec.ts
```

## Main Engineering Decisions

1. **Category collapse**: `ShipmentDispatched`, `ShipmentDelayed` → `DeliveryUpdates` toggle
2. **Configurable flag**: `SecurityBreachAlert` has `configurable: false`; always on
3. **Legacy fallback**: unmapped event types keep prior behavior (in-app yes, email no)
4. **Upsert on composite key**: `(memberId, category)` unique constraint pattern

## Performance Considerations

- Bulk filter uses one `IN` query + in-memory Map lookup: O(n) over recipients
- `resolveCategory` available for single-user hot path without loading full preference set
- Category config is static; lookups are Map-based O(1)

## Scalability Considerations

- Preference table grows with `(users × categories they changed)` not `(users × all categories)`
- Category config can move to feature flags later without changing service interface
- Email delivery failures are isolated: in-app delivery proceeds independently

## Possible Improvements

- Redis cache for resolved preferences with TTL invalidation on save
- Feature-flag integration for email channel kill-switch per environment
- WebSocket gateway for real-time push (see `LivePulse Gateway` pattern)
- Audit log for preference changes

## Running Tests

```bash
npm install
npm test
```
