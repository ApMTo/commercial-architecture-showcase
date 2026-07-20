# GridState Table Provider

Context-owned table state orchestrating pagination, sorting, filters, and derived view models.

## Problem It Solves

Feature pages with complex tables scatter state across components: pagination in URL, filters in local state, sorting in table props, mutations in random hooks. Provider pattern co-locates orchestration and keeps page components declarative.

## Original Engineering Idea

`EntityTableProvider` owns:

- Pagination + sorting state (with filter-reset integration)
- Filter object (serialized for API queries)
- Query hook consumption (React Query)
- Derived view model (rows, totalCount, isLoading)
- CRUD action handlers with cache invalidation

Page renders `<EntityTable />` inside provider: zero prop drilling.

## Folder Structure

```
table-state-provider/
├── README.md
├── package.json
├── src/
│   ├── types/
│   │   └── projectTable.types.ts
│   ├── api/
│   │   └── projectTable.api.ts
│   ├── hooks/
│   │   └── usePaginationWithFilterReset.ts
│   ├── providers/
│   │   └── ProjectTableProvider.tsx
│   └── components/
│       └── ProjectTableView.tsx
```

## Running Demo

```bash
npm install && npm run dev
```
