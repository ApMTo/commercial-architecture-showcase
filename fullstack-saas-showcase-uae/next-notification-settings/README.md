# Alert Settings UI

Layered React Query module for notification preference management with separated API, types, and hook layers.

## Problem It Solves

Settings screens need server-synchronized toggles with optimistic UX, cache invalidation, and type-safe payloads. Mixing fetch logic into components creates untestable, duplicated code.

## Original Engineering Idea

Three-layer module:

1. **`*.types.ts`**: DTOs and domain types
2. **`*.api.ts`**: transport layer (mock or real HTTP)
3. **`use*.ts`**: React Query hooks consuming API layer

Mutations invalidate query keys on success; queries are gated on authenticated user.

## Folder Structure

```
notification-preferences-ui/
├── README.md
├── package.json
├── src/
│   ├── types/
│   │   └── alertPreferences.types.ts
│   ├── api/
│   │   └── alertPreferences.api.ts
│   ├── hooks/
│   │   └── useAlertPreferences.ts
│   └── components/
│       └── AlertSettingsPanel.tsx
```

## Running Demo

```bash
npm install && npm run dev
```
