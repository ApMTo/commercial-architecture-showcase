# SearchPulse Debounced Filters

Consistent debounced search pattern with filter-aware pagination reset for server-driven tables.

## Problem It Solves

Filter inputs firing API calls on every keystroke overwhelm backends and degrade UX. Pagination must reset to page 1 when filters change. Embedded tables (modals) must not hijack the browser URL.

## Original Engineering Idea

1. **`useDebouncedValue`**: delays query trigger until user pauses typing
2. **`useDebouncedCallback`**: for immediate UI updates with delayed side effects
3. **`usePaginationWithFilterReset`**: resets page index + guarded URL sync on filter change
4. **Consistent filter object**: serialized into React Query key for automatic refetch

## Folder Structure

```
debounced-filters/
├── README.md
├── package.json
├── src/
│   ├── hooks/
│   │   ├── useDebouncedValue.ts
│   │   └── useDebouncedCallback.ts
│   ├── hooks/
│   │   └── useSearchFilter.ts
│   └── components/
│       └── SearchFilterBar.tsx
```

## Running Demo

```bash
npm install && npm run dev
```
