# Architecture

```mermaid
flowchart LR
  Browser --> Web[Next.js App Router]
  Web -->|same-origin REST| API[NestJS with Fastify]
  API --> Redis[(Redis rate limits)]
  API --> Repo[Prelaunch repository]
  Repo --> Prisma[Prisma Client]
  Prisma --> DB[(MySQL 8)]
```

The web app renders trusted repository-owned prototype markup as a temporary bridge. The API follows controller, validation and repository boundaries. The legacy inline browser behavior is tracked for incremental React migration.

## Approved stack and adoption

| Area | Approved technologies | Current state |
| --- | --- | --- |
| Workspace and quality | Strict TypeScript, pnpm, Turborepo, ESLint, Prettier, Husky, lint-staged, GitHub Actions, Dependabot | Workspace, formatting, linting, optional local hooks and CI definitions established. |
| Web | Next.js App Router, React, Tailwind CSS, shadcn/ui, Motion, Lucide React, Zustand, TanStack Query, React Hook Form, Zod | App Router and React bridge established. Native component and state migration is scheduled. |
| API and persistence | Node.js LTS, NestJS, Fastify, REST, Swagger/OpenAPI, MySQL 8, Prisma, Redis, BullMQ | Prelaunch API and migration implemented. Redis backs prelaunch write throttling. BullMQ remains scheduled with jobs. |
| Ticketing and security | Node.js Crypto, qrcode, ZXing, RSA-2048, JWT, rotated refresh tokens in HttpOnly cookies, RBAC and NestJS Guards, Argon2id, Helmet, CSRF, strict CORS, CSP, Throttler with Redis, webhook verification, idempotency, MySQL locking and transactional outbox | Helmet applied to prelaunch API. Remaining controls follow the ticketing, identity and launch tasks. Confirm the RSA key purpose before implementation. |
| Delivery and operations | Nginx, Brotli/Gzip, local file storage, Next.js rendering and asset APIs, Pino, Sentry, OpenTelemetry, Prometheus, Grafana | Fastify request logging uses Pino. Production delivery and telemetry are scheduled. |
| Verification | Vitest, Supertest, Testcontainers, Playwright, k6, ZAP, Trivy, pnpm audit, OWASP Top 10/ASVS, applicable PCI DSS, WCAG 2.2 AA | Contract tests exist. See [Testing](TESTING.md) for outstanding gates. |
