# Frontend Architecture Showcase — Germany

Enterprise multi-tenant frontend architecture for a city-based municipal SaaS platform (*Stadtportal*).

## IMPORTANT DISCLAIMER

This repository is a **reconstructed engineering showcase** based on real production systems worked with in commercial environments.

Due to NDA restrictions, original client code cannot be shared.

All code in this repository is written from scratch to demonstrate:

- System design thinking
- Architectural decisions
- Scalability patterns
- Frontend engineering practices

### What this project deliberately omits

- **No backend integration** — UI uses mock data; it is not connected to `fullstack-saas-showcase-uk`
- **Limited automated tests** — coverage is focused on `config-engine`; no e2e suite
- **No CI workflow** — build and test are local only (see root README for full scope notes)

---

## System Overview

This project simulates the frontend architecture of a German municipal data platform serving multiple cities (Berlin, München, Hamburg) from a single codebase. Each tenant receives isolated configuration, branding, feature modules, and translations while sharing a unified application shell.

**Stack:** Vue 3 · TypeScript · Vite · Vue Router 4

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        App Shell (src/)                      │
├─────────────┬──────────────┬─────────────┬──────────────────┤
│ multi-tenant│ config-engine│feature-flags│       i18n       │
├─────────────┴──────────────┴─────────────┴──────────────────┤
│                     rbac-ui (guards + auth)                  │
├─────────────────────────────────────────────────────────────┤
│                    assets (tenant branding)                  │
└─────────────────────────────────────────────────────────────┘
```

### Module Responsibilities

| Module | Purpose |
|--------|---------|
| `multi-tenant/` | Tenant registry, reactive state, subdomain simulation |
| `config-engine/` | Hierarchical config resolution via `getConfig(key, tenant)` |
| `feature-flags/` | Per-tenant module availability, ordering, role gates |
| `i18n/` | Translation layers with tenant overrides |
| `rbac-ui/` | Mock Keycloak adapter, navigation guards, `<Can>` component |
| `assets/` | Tenant-specific branding assets |

---

## Multi-Tenant Design

Configuration resolves in strict precedence order:

1. **Asset overrides** (highest) — styles, hero images, translation strings
2. **Tenant config** — platform name, module toggles, upload limits
3. **Global config** — platform-wide defaults
4. **Hardcoded fallbacks** — safe defaults when keys are missing

```typescript
import { getConfig } from './config-engine';

const maxUpload = getConfig<number>('platform.maxUploadMb', 'berlin'); // 100
```

Tenant switching is simulated via URL query parameter (`?tenant=berlin`) and propagates through shared reactive state to all subsystems.

---

## Security Model

### Roles

| Role | Capabilities |
|------|-------------|
| `admin` | Full access including user management and org settings |
| `editor` | Dataset write, dashboard edit, twin simulation |
| `viewer` | Read-only access to datasets and dashboards |

### RBAC Layers

1. **Navigation guards** (`router.beforeEach`) — module availability + authentication + role
2. **Component guards** (`<Can permission="...">`) — fine-grained UI rendering
3. **Feature flags** — module-level role restrictions before route evaluation

The `MockKeycloakAdapter` simulates OIDC token parsing and role mapping from a Keycloak-like identity provider.

---

## Feature Flags

Each tenant independently configures five modules:

- Home
- Dashboards
- Data Catalog
- Digital Twin
- User Management

Each module defines: `availability`, `order`, `requiresLogin`, `allowedRoles`.

Berlin enables Digital Twin; Hamburg disables User Management — demonstrating real municipal variance.

---

## Performance Considerations

- Resolved config trees are memoized per tenant with explicit cache invalidation
- Translation dictionaries are computed once per tenant/locale change
- CSS custom properties injected at root for zero re-render theme switching
- Feature flag resolution is pure and exposed via composables

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Vue 3 composables over global stores | Lightweight shared state without extra dependencies |
| Separate packages per concern | Enables independent testing and future extraction to npm packages |
| Dot-notation config keys | Matches runtime config services (Consul, etcd) used in production |
| Mock Keycloak vs real OIDC | Demonstrates integration patterns without external dependencies |
| German-first i18n | Reflects primary market; English as secondary locale |

---

## Scalability Strategy

- **Horizontal tenant growth:** Add entries to tenant registry and config layers — no code changes
- **Module extraction:** Each folder is self-contained and could become a shared library
- **CDN asset delivery:** Asset manifest abstracts storage backend; swap for S3/CDN in production
- **Micro-frontend ready:** Shell + module boundaries map cleanly to Module Federation

---

## Getting Started

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # config-engine unit tests
npm run build
```

### Demo Scenarios

1. Switch tenant via header dropdown — observe branding, nav, and translations change
2. Login as `viewer` — Digital Twin simulation button hidden
3. Login as `admin` — User Management visible (except Hamburg tenant)
4. Set `?tenant=munich` — Digital Twin appears second in navigation

---

## Project Structure

```
frontend-architecture-showcase-germany/
├── config-engine/     # getConfig(), merge utilities, layer definitions
├── multi-tenant/      # Tenant registry and composables
├── feature-flags/     # Module registry and access control
├── i18n/              # Translation catalog and resolver
├── rbac-ui/           # Auth state, guards, Keycloak adapter, Can.vue
├── assets/            # SVG branding per city
├── src/               # Application shell, pages, layout
└── README.md
```
