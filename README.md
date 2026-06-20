# Enterprise Engineering Showcase

This mono-repository contains two engineering projects demonstrating frontend and fullstack SaaS architecture patterns I worked with in commercial development.

The code is fully reconstructed for portfolio purposes due to NDA restrictions on client systems.

## Projects

| Project | Description |
|---------|-------------|
| frontend-architecture-showcase-germany | Multi-tenant frontend system with config inheritance, feature flags, i18n overrides, and RBAC-based UI |
| fullstack-saas-showcase-uk | NestJS-based SaaS backend with auth, organizations, datasets, caching, and background processing |

## Disclaimer

This repository is not a production system.

It is a reconstruction of architectural patterns from real commercial projects. No proprietary or client-specific code is included.

## Scope and intentional limitations

**For reviewers:** treat this mono-repo as an architectural showcase - patterns I worked with in commercial systems, rewritten from scratch for portfolio use. It is not a deployed product and should not be evaluated as one.

| Area | What this repo is | What it is not |
|------|-------------------|----------------|
| **Purpose** | Demonstrates system design, module boundaries, and engineering decisions | A live SaaS product with real users or SLAs |
| **Germany frontend** | Multi-tenant UI architecture (config, flags, i18n, RBAC) with demo pages | A full product UI wired to a backend; data is mocked |
| **UK backend** | Working API with auth, tenant isolation, cache, jobs, tests, Docker, CI | Production ops stack (monitoring, alerting, on-call, load-tested scale) |
| **Cross-project** | Two independent showcases in one repo | A single integrated frontend ↔ backend application |
| **Tests** | UK: unit + integration tests; Germany: focused tests on `config-engine` | Broad e2e coverage or frontend test suite across all modules |
| **CI** | GitHub Actions for the UK backend | CI for the Germany frontend (not included yet) |
| **Code style** | Deliberately modular and consistent — easier to review | Messy legacy code with years of incremental patches |
| **Production signals** | Docker Compose, migrations, seed data, background worker | OpenAPI/Swagger, rate limiting, observability (metrics/tracing), deployment pipelines |


## What this demonstrates

- Multi-tenant system design (frontend + backend)
- Configuration inheritance and override hierarchy
- Role-based access control (RBAC)
- Scalable dataset handling patterns
- Caching strategies (Redis)
- Background processing (queues/jobs)
- Clean architecture principles used in real systems

## Getting started

```bash
# Frontend project
cd frontend-architecture-showcase-germany
npm install
npm run dev

# Backend project
cd fullstack-saas-showcase-uk
docker compose up --build