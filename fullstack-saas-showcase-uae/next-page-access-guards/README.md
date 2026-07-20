# Gatekeeper Route Protection

Multi-gate access control provider combining role checks, subscription validation, and setup completion guards.

## Problem It Solves

Protected pages need layered access control: authentication, role authorization, subscription status, profile setup completion, and optional custom checks. Middleware alone cannot handle async user data or modal flows (e.g., credit card verification).

## Original Engineering Idea

`ProtectedRouteProvider` composes gates sequentially:

1. Wait for user session to load (prevent flash of unauthorized content)
2. Check allowed roles
3. Run optional `additionalCheck()` predicate
4. Validate subscription/trial status (with billing period grace)
5. Redirect or render loading shell until all gates pass

## Folder Structure

```
route-protection/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   └── access.types.ts
│   ├── hooks/
│   │   └── useMemberSession.ts
│   ├── providers/
│   │   └── ProtectedRouteProvider.tsx
│   └── utils/
│       └── subscription.utils.ts
```

## Running Demo

```bash
npm install && npm run dev
```
