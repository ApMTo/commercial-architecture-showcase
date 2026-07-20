# BoundaryGuard Exception Handling

Domain exception taxonomy with HTTP translation, structured error payloads, and input validation boundaries.

## Problem It Solves

Services should throw domain-meaningful errors without coupling to HTTP. Controllers and filters translate exceptions to correct status codes. Some errors carry structured metadata (quota limits, retry hints) that clients need to render appropriately.

## Original Engineering Idea

1. **`DomainException`**: typed error with `ExceptionKind` enum
2. **Global exception filter**: maps kinds → HTTP status codes
3. **Specialized exceptions**: extend base with payload (e.g., quota exceeded)
4. **Validation pipe**: class-validator DTOs + custom validators at API boundary

## Folder Structure

```
exception-handling/
├── README.md
├── package.json
├── src/
│   ├── domain/
│   │   └── exception.types.ts
│   ├── exceptions/
│   │   ├── domain.exception.ts
│   │   └── quotaExceeded.exception.ts
│   ├── filters/
│   │   └── domainException.filter.ts
│   └── __tests__/
│       └── domainException.filter.spec.ts
```

## Running Tests

```bash
npm install && npm test
```
