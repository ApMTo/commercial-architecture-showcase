# Atlas Read Models

Context-specific application use cases with access-aware, performance-optimized data loading.

## Problem It Solves

Loading full entity relation graphs causes query timeouts and N+1 problems. Different API consumers need different data shapes: payment checkout needs minimal fields; detail pages need rich relations; admin views need audit metadata. Authorization must be co-located with data access.

## Original Engineering Idea

**Use case facade** exposes specialized read methods:

- `getForCheckout()`: 2 relations, explicit column select
- `getForDetailView()`: full graph with controlled depth
- `getWithAccessCheck()`: asserts authorization before fetch

Each method documents its relation set and sync requirements.

## Folder Structure

```
read-models/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   └── project.types.ts
│   ├── persistence/
│   │   └── mockProject.repository.ts
│   ├── services/
│   │   └── authorization.service.ts
│   ├── usecases/
│   │   ├── getProjectForCheckout.usecase.ts
│   │   ├── getProjectForDetail.usecase.ts
│   │   └── project.usecases.ts
│   └── __tests__/
│       └── project.usecases.spec.ts
```

## Running Tests

```bash
npm install && npm test
```
