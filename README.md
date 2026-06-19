# Enterprise Engineering Showcase

A professional mono-repository demonstrating enterprise-grade frontend and fullstack SaaS architecture patterns reconstructed from real commercial engineering experience.

## Repository Structure

| Project | Description |
|---------|-------------|
| [`frontend-architecture-showcase-germany`](./frontend-architecture-showcase-germany/) | Multi-tenant frontend architecture with config engine, feature flags, i18n, and RBAC |
| [`fullstack-saas-showcase-uk`](./fullstack-saas-showcase-uk/) | Production-grade NestJS SaaS with auth, organizations, datasets, caching, and background jobs |

## IMPORTANT DISCLAIMER

This repository is a **reconstructed engineering showcase** based on real production systems worked on in commercial environments.

Due to NDA restrictions, original client code cannot be shared.

All code in this repository is written from scratch to demonstrate:

- System design thinking
- Architectural decisions
- Scalability patterns
- Frontend and backend engineering practices

## Getting Started

Each project is self-contained with its own README and setup instructions.

```bash
# Frontend architecture showcase
cd frontend-architecture-showcase-germany
npm install && npm run dev

# Fullstack SaaS (Docker)
cd fullstack-saas-showcase-uk
docker compose up --build
```

## Engineering Principles

- Clean architecture with strict separation of concerns
- Multi-tenant isolation at every layer
- RBAC-driven access control
- Performance-conscious caching and query optimization
- Observable, testable, and maintainable codebases
