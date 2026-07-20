# Engineering Portfolio

I use this repository to show how I build production software. Each folder contains a standalone code sample extracted from a real commercial product I worked on. Business names and data are fake; the engineering patterns are real.

---

## The Project I Worked On

I was part of a **team of about 10 engineers** building a **multi-tenant B2B SaaS platform** on **NestJS + Next.js**: a web application where companies manage complex regulated workflows, portfolios, multi-step wizards, jurisdiction-specific forms, subscriptions, payments, and real-time notifications.

Different user types (platform operators, partners, account admins, end users) see different parts of the product with different permissions. The system handles long-running background processes, external API integrations, and operational tooling at production scale.

This is a full **TypeScript monorepo** shipped to production: NestJS API, Next.js frontend, shared types, PostgreSQL, Redis, BullMQ, Keycloak, Docker, Kubernetes, CI/CD.

| Layer | What I worked on |
|-------|------------------|
| **Backend (NestJS)** | API, database, RBAC, payments, background jobs, notifications, caching |
| **Frontend (Next.js)** | Dashboard, data tables, complex forms, role-based routing, performance |
| **Infrastructure** | Docker Compose, Traefik, Azure/Kubernetes, GitHub Actions |

---

## What This Repository Is

I recreated selected modules from that platform **from scratch** for public review:

- Same architectural ideas and behavior
- Fake entities and mock APIs (no confidential data)
- Each example runs independently with its own README and tests

This is not a tutorial or a todo app. These are fragments of a system I helped ship to production.

---

## Tech Stack

### Core Application

| Layer | Stack |
|-------|-------|
| **API** | NestJS 11, TypeScript, TypeORM, PostgreSQL |
| **Frontend** | Next.js 15, React 18, Mantine 7, TanStack Query & Table |
| **Shared** | TypeScript DTOs, OpenAPI-generated clients |

### Backend (NestJS)

- **Authentication**: Keycloak (OIDC/JWT), custom RBAC guards, service-to-service API keys
- **Persistence**: PostgreSQL 16, TypeORM entities and migrations
- **Caching**: Redis 7 via `@nestjs/cache-manager`
- **Background jobs**: BullMQ with reconciliation crons and idempotent handlers
- **Real-time**: Socket.IO for in-app notifications
- **Email**: NestJS Mailer, Handlebars templates
- **Payments**: Paddle, PayPal; configurable multi-jurisdiction pricing pipeline
- **Observability**: OpenTelemetry, Pino, Jaeger
- **Testing**: Vitest, full-stack integration test harness

### Frontend (Next.js)

- **Routing**: App Router with route groups per user role
- **State**: React Query; Context providers for tables and wizards
- **Forms**: React Hook Form + Zod
- **Design system**: `@core` component library with Storybook
- **Performance**: Virtualized selects, debounced filters, anti-flicker tables, URL-synced pagination

### Infrastructure

- **Local dev**: Docker Compose, Traefik, TLS
- **Production**: Kubernetes (Helm), Azure AKS, Terraform
- **CI/CD**: GitHub Actions

```mermaid
flowchart LR
    subgraph Client
        FE[Next.js Frontend]
    end

    subgraph Gateway
        TR[Traefik]
        KC[Keycloak]
    end

    subgraph Backend
        API[NestJS API]
        PG[(PostgreSQL)]
        RD[(Redis)]
        BQ[BullMQ Workers]
    end

    subgraph External
        PAY[Payment Provider]
        EXT[External APIs]
    end

    FE --> TR
    TR --> KC
    TR --> API
    API --> PG
    API --> RD
    API --> BQ
    API --> PAY
    API --> EXT
```

---

## Examples

| Example | From the real project | Patterns |
|---------|----------------------|----------|
| [nest-notifications-multi-channel](./nest-notifications-multi-channel/) | Notification module | Category SSOT, sparse preferences, delivery gating |
| [nest-pricing-rules-engine](./nest-pricing-rules-engine/) | Payment engine | Strategy + Registry, two-phase pipeline |
| [nest-rbac-multi-tenant](./nest-rbac-multi-tenant/) | RBAC layer | Decorator guards, multi-tenant scopes |
| [nest-background-jobs-reconciliation](./nest-background-jobs-reconciliation/) | BullMQ processing | Idempotency, reconciliation, poison-message caps |
| [nest-api-error-handling](./nest-api-error-handling/) | API error boundary | Domain exceptions, HTTP mapping |
| [nest-read-model-use-cases](./nest-read-model-use-cases/) | Application use cases | Context-specific loading, access-aware queries |
| [next-enterprise-data-table](./next-enterprise-data-table/) | `@core` DataTable | TanStack Table, skeleton loading |
| [next-notification-settings](./next-notification-settings/) | Settings screen | Layered hooks, React Query |
| [next-forms-server-validation](./next-forms-server-validation/) | Shared form hook | RHF + Zod, server validation bridge |
| [next-page-access-guards](./next-page-access-guards/) | Route guards | Multi-gate access, subscription checks |
| [next-table-state-provider](./next-table-state-provider/) | Table providers | Context-owned filters and pagination |
| [next-debounced-search-filters](./next-debounced-search-filters/) | Search filters | Debounced search, pagination reset |

---

## How I Approach These Samples

1. **Behavior preserved**: same architectural idea as in production
2. **No confidential data**: fake entities, mock stores, sanitized names
3. **Production realism**: edge cases, graceful degradation, operational concerns
4. **Runnable**: backend examples have Vitest tests; frontend examples have demos

---

## Running Examples

```bash
# Backend: run tests
cd nest-notifications-multi-channel && npm install && npm test

# Frontend: run demo
cd next-enterprise-data-table && npm install && npm run dev
```

Each folder has its own `README.md` with details.

```mermaid
flowchart TB
    subgraph SourcePlatform["Production monorepo (NestJS + Next.js)"]
        API2[NestJS API]
        FE2[Next.js App]
        SH[Shared TypeScript]
    end

    subgraph Showcase["showcase folders"]
        NS[nest-notifications-multi-channel]
        BP[nest-pricing-rules-engine]
        GT[next-enterprise-data-table]
    end

    API2 -.->|patterns I extracted| NS
    API2 -.-> BP
    FE2 -.-> GT
    SH -.-> API2
    SH -.-> FE2
```

In production, all these patterns live together in one monorepo with real databases, Keycloak, Redis, and Kubernetes deployment. Here they are split into independent folders so each skill area is easy to review on its own.
