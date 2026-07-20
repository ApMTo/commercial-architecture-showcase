# RelayQueue Background Jobs

Resilient async job processing with idempotent handlers, poison-message caps, and reconciliation sweeps.

## Problem It Solves

Webhook-driven systems (payment providers, external APIs) can lose events between DB insert and queue enqueue, leave jobs stuck in "processing" after worker crashes, or retry poison messages indefinitely. Operations need visibility and automatic recovery without manual intervention.

## Original Engineering Idea

1. **Persist event first**: DB row tracks processing state machine
2. **Enqueue job**: BullMQ worker routes by job name to injectable handlers
3. **Reconciliation cron**: periodically re-enqueues stuck/failed events with grace periods and max retry cap
4. **Idempotent handlers**: already-processed events short-circuit

## Why This Architecture

| Decision | Rationale |
|----------|-----------|
| State machine on entity | Source of truth survives queue message loss |
| Grace periods | Avoid racing in-flight retries |
| MAX_REPROCESS cap | Poison messages surface for human inspection |
| Thin processor, fat job classes | Testable business logic separate from queue wiring |
| Fire-and-forget cron schedule | Redis outage at boot doesn't abort app startup |

## Folder Structure

```
background-jobs/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   └── webhookEvent.types.ts
│   ├── queue/
│   │   ├── mockJobQueue.ts
│   │   └── jobProcessor.ts
│   ├── jobs/
│   │   └── processWebhookEvent.job.ts
│   ├── persistence/
│   │   └── mockWebhookEvent.store.ts
│   └── __tests__/
│       └── webhookReconciliation.spec.ts
```

## Running Tests

```bash
npm install && npm test
```
