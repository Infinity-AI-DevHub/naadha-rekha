# Prioritized backlog

| ID | Priority | Status | Scope and acceptance |
| --- | --- | --- | --- |
| NR-001 | P0 | Completed (foundation) | Replace the Python prototype backend with Node LTS, NestJS/Fastify, Prisma/MySQL and Next.js. Build, type-check, verify prelaunch contracts and exercise the app against MySQL 8. |
| NR-002 | P0 | Pending | Port the approved prototype incrementally to native React, Tailwind, shadcn/ui and Motion. Verify visual parity, accessibility and responsive interactions with Playwright. |
| NR-003 | P0 | Pending | Implement organizer login, rotated sessions, RBAC, protected reporting and CSV export. Prove permissions and revocation. |
| NR-004 | P0 | Blocked | Implement bookings, agreed payment gateway, webhook verification, idempotency, outbox, QR tickets and gate scanning. Requires confirmed event, inventory and merchant provider. |
| NR-005 | P0 | Pending | Add Redis throttling, BullMQ jobs, observability, security checks, regression and load tests, Nginx and operational runbooks. Complete staging, restore and deployment gates. |
| NR-006 | P1 | In progress | ESLint, Prettier, Husky and lint-staged are configured. Adopt React Hook Form, TanStack Query, Zustand and Lucide when migrating the corresponding UI. |
| NR-007 | P1 | Completed (SEO foundation) | Metadata, social preview, canonical URLs, sitemap, robots and WebSite JSON-LD. Check prerendered HTML in indexable and review builds. |
| NR-008 | P1 | Blocked | Add validated Event structured data and confirm Search Console publication after the date, venue and production domain are approved. |
