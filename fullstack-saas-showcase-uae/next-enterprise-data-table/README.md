# Enterprise DataTable

Production-grade generic table built on TanStack Table with skeleton loading, manual pagination, and anti-flicker data stability.

## Problem It Solves

Every feature page needs server-paginated, sortable tables with consistent loading UX. Naive implementations cause row flicker during refetch, duplicate pagination logic, and inconsistent empty states.

## Original Engineering Idea

A generic `<DataTable<T>>` component encapsulates:

- **Stable data reference**: don't swap rows while loading (prevents layout jump)
- **Skeleton rows**: first load shows structured placeholders, not spinners
- **Manual pagination**: server-driven page state via props
- **Optional URL sync**: opt-in to avoid tab/modal conflicts
- **Composable filter row**: slot for feature-specific filters above table

## Folder Structure

```
generic-table/
├── README.md
├── package.json
├── src/
│   ├── components/
│   │   ├── DataTable.tsx
│   │   ├── DataTablePagination.tsx
│   │   ├── DataTableHeaderCell.tsx
│   │   └── DataTableEmptyState.tsx
│   ├── hooks/
│   │   └── useStableTableData.ts
│   └── demo/
│       └── ProjectTableDemo.tsx
```

## Running Demo

```bash
npm install && npm run dev
```
