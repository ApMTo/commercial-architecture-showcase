# FormBridge: Server-Aware Form Hook

React Hook Form + Zod integration with server validation error bridging and PATCH-aware dirty field filtering.

## Problem It Solves

Forms need client-side validation (Zod) and server-side validation (API returns field-level errors). Partial PATCH updates should only send changed fields. Error handling must map backend JSON into RHF field errors consistently.

## Original Engineering Idea

`useServerAwareForm<T>` wraps RHF with:

- Zod resolver by default (custom resolver override supported)
- `handleFormError`: parses server validation JSON into `setError` calls
- `filterOptionalValues`: strips empty unchanged fields for PATCH semantics
- `handleFormSuccess`: standardized success notification hook point

## Folder Structure

```
server-aware-form/
├── README.md
├── package.json
├── src/
│   ├── hooks/
│   │   └── useServerAwareForm.ts
│   ├── schemas/
│   │   └── workspace.schema.ts
│   └── components/
│       └── WorkspaceForm.tsx
```

## Running Demo

```bash
npm install && npm run dev
```
