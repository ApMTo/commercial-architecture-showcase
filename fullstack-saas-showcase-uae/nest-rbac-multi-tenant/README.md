# Vaultline Access Control

Multi-tenant, scope-based RBAC with decorator-driven route guards and a domain authorization service.

## Problem It Solves

Enterprise B2B platforms serve multiple tenant personas (platform admins, partner firms, account holders, individual users) with overlapping but distinct permissions. Authentication (identity) must be separated from authorization (what they can access). Route-level guards need to compose with resource-level checks.

## Original Engineering Idea

A **two-layer model**:

1. **Identity layer**: JWT/session establishes who the user is
2. **Authorization layer**: `@RequireScope()` decorator + guard evaluates role × scope matrix
3. **Domain service**: `AuthorizationService` asserts access to specific resources (accounts, projects)

Each tenant scope has dedicated activation logic; admin roles inherit user capabilities within their scope.

## Why This Architecture

| Decision | Rationale |
|----------|-----------|
| Reflector-based metadata | Declarative route protection; no inline role checks in controllers |
| Scope + Role matrix | Fine-grained without combinatorial explosion of roles |
| PermissionService extraction | Resource checks reusable in guards, use cases, and query builders |
| Public route bypass | Health checks and webhooks skip authorization cleanly |

## Folder Structure

```
access-control/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   ├── member.types.ts
│   │   └── authorization.types.ts
│   ├── decorators/
│   │   └── requireScope.decorator.ts
│   ├── guards/
│   │   └── scopeGuard.ts
│   ├── services/
│   │   ├── authorization.service.ts
│   │   └── memberRole.service.ts
│   └── __tests__/
│       └── scopeGuard.spec.ts
```

## Possible Improvements

- Attribute-based access control (ABAC) for field-level permissions
- Policy engine (OPA/Cedar) for complex rules
- OpenTelemetry span enrichment with authorization decision metadata

## Running Tests

```bash
npm install && npm test
```
