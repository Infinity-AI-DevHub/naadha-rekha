# Prioritized backlog

| ID | Priority | Status | Scope and acceptance |
| --- | --- | --- | --- |
| NR-001 | P0 | Completed (foundation) | Replace the Python prototype backend with Node LTS, NestJS/Fastify, Prisma/MySQL and Next.js. Build, type-check, verify prelaunch contracts and exercise the app against MySQL 8. |
| NR-002 | P0 | Pending | Port the approved prototype incrementally to native React, Tailwind, shadcn/ui and Motion. Verify visual parity, accessibility and responsive interactions with Playwright. Footer first-scroll visibility was fixed in the existing UI. |
| NR-003 | P0 | Pending | Implement organizer login, rotated sessions, RBAC, protected reporting and CSV export. Prove permissions and revocation. |
| NR-004 | P0 | In progress (hold foundation) | Internal single-pool reservation and expiry primitives passed MySQL tests. Public checkout, Commercial Bank onboarding and sandbox, approved inventory and pricing, customer ownership, financial workflows, and authorized ticketing remain open. |
| NR-005 | P0 | In progress | Local k6 benchmark repeated after extracting homepage images. The 50 visits/s mixed minute completed without failures or drops. The 300 requests/s homepage stage overloaded. Verify production peak traffic, edge caching, proxy and Redis settings in staging. Complete BullMQ jobs, observability, security checks, Nginx, runbooks and restore and deployment gates. |
| NR-006 | P1 | In progress | ESLint, Prettier, Husky and lint-staged are configured. Adopt React Hook Form, TanStack Query, Zustand and Lucide when migrating the corresponding UI. |
| NR-007 | P1 | Completed (SEO foundation) | Metadata, social preview, canonical URLs, sitemap, robots and WebSite JSON-LD. Check prerendered HTML in indexable and review builds. |
| NR-008 | P1 | Blocked | Event structured data is implemented for the confirmed date and venue. Search Console publication requires approval of the public domain and authorized deployment. |

NR-005 owns CI security checks, staging control verification, monitoring and recovery exercises, and the release evidence gate. NR-003 and NR-004 own their threat-model updates and associated security regression evidence. Independent assessment and penetration testing are mandatory before payment and ticketing launch.
