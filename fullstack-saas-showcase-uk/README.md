# Fullstack SaaS Showcase — UK

Enterprise-style fullstack SaaS architecture demonstrating patterns for multi-tenant data management platforms.

## IMPORTANT DISCLAIMER

This repository is a **reconstructed engineering showcase** based on real production systems worked with in commercial environments.

Due to NDA restrictions, original client code cannot be shared.

All code in this repository is written from scratch to demonstrate:

- System design thinking
- Architectural decisions
- Scalability patterns
- Fullstack engineering practices

### What this project deliberately omits

- **No production operations layer** — no OpenAPI/Swagger docs, rate limiting, metrics, tracing, or deployment pipeline
- **Illustrative scale** — integration tests prove key flows; this is not load-tested or stress-tested
- **Standalone backend** — not wired to `frontend-architecture-showcase-germany` (that project is a separate frontend showcase)

See the [root README](../README.md#scope-and-intentional-limitations) for the full reviewer scope table.

---

## System Overview

**DataVault SaaS** simulates a B2B dataset management platform used by UK enterprise clients. Organizations manage datasets with strict tenant isolation, role-based access control, cached query layers, and asynchronous background processing.

| Layer | Technology |
|-------|-----------|
| API | NestJS 10 · TypeScript |
| ORM | Prisma 5 · PostgreSQL |
| Cache | Redis / in-memory fallback |
| Jobs | BullMQ-compatible queue architecture |
| Auth | JWT + refresh tokens · bcrypt |
| Frontend | React 18 · Vite |
| Tests | Jest |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     API Gateway (NestJS)                      │
├──────────┬──────────────┬─────────────┬──────────┬───────────┤
│   auth   │ organizations│  datasets   │  cache   │   jobs    │
├──────────┴──────────────┴─────────────┴──────────┴───────────┤
│                    common (filters, guards, RBAC)             │
├──────────────────────────────────────────────────────────────┤
│                    database (Prisma ORM)                      │
└──────────────────────────────────────────────────────────────┘
```

### Module Layout

| Directory | Responsibility |
|-----------|---------------|
| `backend/` | Application bootstrap, health checks, module composition |
| `auth/` | JWT authentication, refresh tokens, Passport strategy |
| `organizations/` | Multi-tenant org management with isolation guards |
| `datasets/` | Core dataset CRUD, filtering, pagination, ownership |
| `cache/` | Redis-backed query caching with invalidation |
| `jobs/` | Background processing: indexing, reports, validation, imports |
| `database/` | Prisma schema, migrations, seed data |
| `common/` | Exception filters, interceptors, RBAC decorators |
| `testing/` | Jest configuration and test suites |
| `frontend/` | React dashboard consuming the API |

---

## Multi-Tenant Design

Every data operation is scoped to an `organizationId`:

1. **Database level** — foreign keys enforce org membership
2. **Service level** — `assertTenantAccess()` blocks cross-tenant reads
3. **API level** — routes nest resources under `/organizations/:id/`
4. **Super admin bypass** — platform operators access all tenants

Cross-tenant access attempts return `403 Forbidden`.

---

## Security Model

### Authentication

- Access tokens (JWT, 15-minute expiry)
- Refresh tokens (UUID, 7-day expiry, stored in DB, revocable)
- bcrypt password hashing (cost factor 12 in seed)

### RBAC Roles

| Role | Scope |
|------|-------|
| `SUPER_ADMIN` | Platform-wide access, org creation |
| `ORG_ADMIN` | Full org management, user admin |
| `DATA_MANAGER` | Dataset CRUD, imports, job triggers |
| `VIEWER` | Read-only dataset access |

### Guards

- `JwtAuthGuard` — validates bearer tokens (skips `@Public()` routes)
- `RbacGuard` — enforces `@RequirePermissions()` and `@RequireRoles()`

---

## Dataset System

Enterprise dataset queries support:

- **Pagination** — `page`, `limit` (max 100)
- **Search** — name, slug, description full-text
- **Filtering** — status, tag
- **Sorting** — name, createdAt, recordCount, updatedAt
- **Ownership checks** — non-admins can only modify owned datasets
- **Cache layer** — query results cached with SHA-256 keyed invalidation

---

## Caching Strategy

```
Read path:  Request → Cache lookup → DB (on miss) → Cache write
Write path: Mutation → DB update → Invalidate org list cache + detail key
```

Set `REDIS_ENABLED=true` for Redis; defaults to in-memory for local development.

TTL configurable via `CACHE_TTL_SECONDS` (default: 300s).

---

## Background Jobs

Four isolated queues with exponential backoff retry (3 attempts):

| Queue | Purpose |
|-------|---------|
| `dataset-indexing` | Build search indexes after dataset creation |
| `report-generation` | PDF/CSV report exports |
| `data-validation` | Schema validation on status transitions |
| `async-imports` | Large file imports with audit logging |

Jobs persist to `BackgroundJob` table for observability.

---

## Performance Considerations

- Prisma `$transaction` for consistent pagination counts
- Selective field projection on list endpoints
- Composite indexes on `(organizationId, status)` and `(organizationId, slug)`
- Cache key hashing prevents unbounded key growth
- Async job processing avoids blocking API responses

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| PostgreSQL | Production-default relational store with Prisma migrations |
| Redis + BullMQ | Separate worker process, retries persisted in DB |
| Sibling module folders | Mirrors microservice boundaries for future extraction |
| Transform interceptor | Consistent `{ data, timestamp }` API envelope |
| Global validation pipe | Rejects unknown DTO fields at the edge |

---

## Scalability Strategy

- **Horizontal API scaling** — stateless JWT auth, external Redis
- **Database** — PostgreSQL with connection pooling (PgBouncer) at scale
- **Job workers** — separate BullMQ worker processes per queue
- **Cache partitioning** — org-scoped key namespaces
- **Read replicas** — dataset list queries can target replicas

---

## Getting Started

### Docker (recommended)

```bash
cd fullstack-saas-showcase-uk
docker compose up --build
```

Services: `api` (port 3000), `worker`, `postgres`, `redis`. Seed runs on first API start.

### Local development

Prerequisites: Node.js 20+, PostgreSQL, Redis

```bash
cd fullstack-saas-showcase-uk
cp .env.example .env
npm install
npx prisma generate --schema database/prisma/schema.prisma
npx prisma migrate deploy --schema database/prisma/schema.prisma
npm run prisma:seed
npm run start:dev
```

Worker (separate terminal):

```bash
npm run start:worker
```

API: `http://localhost:3000/api/v1`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5174`

### Tests

```bash
npm test
npm run test:integration
```

CI runs unit tests, integration tests, and build on every PR (`.github/workflows/uk-saas-ci.yml`).

### Seed Credentials

| Email | Password | Role |
|-------|----------|------|
| super@showcase.uk | Password123! | Super Admin |
| admin@acme.uk | Password123! | Org Admin |
| data@acme.uk | Password123! | Data Manager |
| viewer@acme.uk | Password123! | Viewer |

---

## API Examples

```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@acme.uk","password":"Password123!"}'

# List datasets (replace TOKEN and ORG_ID)
curl http://localhost:3000/api/v1/organizations/ORG_ID/datasets \
  -H "Authorization: Bearer TOKEN"
```
