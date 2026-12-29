# Development activity

- NR-002 added the 1.45-second CSS-only concert intro using the existing Sinhala wordmark. The intro lets pointer input pass through and skips display when reduced motion is requested. Headless Chrome validated 1154 × 954 and 390 × 844 layouts, automatic dismissal and reduced-motion behavior.

## 2026-12-29

- NR-004 recorded the approved hold and late-payment defaults, added the three-table MySQL foundation and internal reservation repository, and verified final-ticket, duplicate replay and expiry races against MySQL 8.4.11. Added eight integrity and reliability documents and a separate isolated SQL proof. Checkout, worker wiring, production migrations and payment integration remain pending. See [Reliability testing](RELIABILITY_TESTING.md).

- NR-002 and NR-005 extracted the eight embedded concert images into content-versioned static files with immutable caching. Verified exact pixel and dimension parity, unchanged rendered markup and styles apart from asset URLs, and production responses. Repeated the 19-stage local k6 suite. The optimized 50 visits/s mixed run completed 6,153 HTTP requests with zero failures or drops. The 300 requests/s homepage stage still overloaded. See the [comparison report](testing/load/2026-12-29-homepage-optimization.md).

- NR-005 ran a production-mode k6 benchmark with isolated MySQL 8.4.11 and Redis 8.6.1. Verified direct event and signup persistence, duplicate suppression, the same-IP quota, and post-stress recovery. The homepage saturated during higher-load runs. Recorded request counts, latency, errors, dropped iterations and database reconciliation in the [prelaunch performance report](testing/load/2026-12-29-prelaunch-report.md). Production-equivalent peak load and checkout capacity remain unverified.

- NR-005 reviewed the prelaunch queries against local MySQL 8.4.11. Synthetic rows in session-scoped copies of the migrated tables confirmed single-row primary-key plans for both composite keys. The current health query used a covering primary-key scan and stopped after one row. No schema or query changes resulted. Shared counter-row contention and organizer reporting query plans still need measurement under representative workloads.

- NR-002 added the VkV Design & Construction (Pvt) Ltd copyright and Infinity AI (Pvt) Ltd developer credit to the footer. Verified both credits and the new-tab link in the local homepage HTML.

- NR-002 removed the scroll-triggered reveal from the concert footer so its branding, organizer details and share controls are visible as soon as they enter the viewport. Local headless Chrome verified all three groups at 1154 × 954 and 390 × 844 on the first scroll with motion enabled.

- NR-001 replaced the Python/SQLite implementation with the approved Node.js LTS and MySQL architecture. Added `apps/web`, `apps/api`, the Prisma migration, pnpm lockfile and Turbo task configuration. The root prototype remains the design reference.
- Preserved closed ticket sales. Prelaunch endpoints validate consent and campaign source, deduplicate signups and record attribution atomically. Organizer reporting and export will return behind the approved JWT/RBAC flow under NR-003.
- Added review templates, CI definitions and project documentation. See [Testing](TESTING.md) and [Tasks](TASKS.md) for evidence and outstanding work.
- NR-001 verification on Node.js 24.22.2 passed for both workspace builds and strict type checks. Three Vitest contract tests passed. The built Next.js site opened in headless Chrome and displayed the selected artist with production ticket sales closed.
- An isolated local MySQL 8.4 instance accepted the versioned migration. The Fastify API returned health and OpenAPI responses, rejected signup without consent and client-supplied order events, and stored one signup and one attribution count across concurrent duplicates.
- NR-006 added application linting, formatting and a Husky/lint-staged hook. Remaining React tooling follows the component migration in NR-002.
- Dependency audit initially flagged two high-severity transitive advisories in Prisma's config tooling. Scoped pnpm overrides keep the existing Prisma connector and select patched deepmerge-ts and Effect versions. The audit, build, strict type checks and Vitest passed after the lockfile update.

### NR-007 Search and sharing

- Added centralized Next.js metadata configuration, canonical URLs, a stage image for social cards, sitemap and robots routes, and WebSite JSON-LD for the indexable build.
- Suppressed the proposal countdown and demo checkout controls in prerendered production output. The standalone design reference retains its demo behavior.
- Added independent review and public-build configuration. Event metadata is deferred until the organizer confirms the required details.
- Verified generated HTML and crawl files in both modes. The indexable build emitted canonical and social URLs, structured data and sitemap discovery. The review build emitted noindex and an empty sitemap. Lint, strict type checks and existing Vitest contracts passed.

### NR-008 Confirmed concert details

- Updated the approved UI source and App Router output with 26 March 2027 and Colombo Lotus Tower, including map and directions. The countdown targets the beginning of the concert date in Sri Lanka because the show time is pending.
- Added date-only MusicEvent JSON-LD to the indexable build. Confirmed the venue street address against [Colombo Lotus Tower](https://tickets.colombolotustower.lk/terms-and-conditions/). The review build remains noindex and omits MusicEvent markup.

### NR-005 Security foundation

- Added the lifecycle policy, initial risk register and trust boundaries, provider-neutral payment and admission design requirements, verification matrix, incident response runbook and audit logging requirements. Linked the security review to agent and pull request instructions and the launch gate to deployment.
- Moved the existing high/critical dependency audit to a dedicated CI job. Local `pnpm audit --audit-level high` reported no known vulnerabilities. GitHub execution and required-check enforcement are pending.
- Gateway-specific security, runtime controls, automated staging security gates and independent assessment remain pending. No production release was authorized or performed.

### NR-005 Prelaunch hardening and automated checks

- Updated the threat model before changing the API. Added strict JSON write contracts, Fetch Metadata cross-site denial, request receipt and socket timeouts, no-store and no-referrer headers, generic unexpected-error responses and allowlisted request logs. Kept production Swagger disabled and verified it through HTTP tests.
- Added a checksum-pinned Trivy checkout scan to CI and an ESLint guard against unsafe Prisma raw-query methods. Verified the lint guard rejects a synthetic unsafe call. Build, type checking, lint, formatting, 10 Vitest cases and the high-severity dependency audit passed.
- Applied the existing migration on isolated MySQL 8.4 and exercised the built production-mode API. Two identical signups left one row, a cross-site signup returned 403, and query, cookie, contact and request-ID markers were absent from access logs.
- Browser-to-edge CSP and TLS verification, distributed limits, monitoring, recovery and repository required-check enforcement remain pending. Gateway controls and financial-integrity tests require provider and merchant confirmation. No deployment was performed.
- Pinned existing CI actions to reviewed v4 commit references and disabled checkout credential persistence. Parsed the CI YAML and verified the pinned references and checkout settings.
- Verified the Trivy release checksum locally. The scanner passed a snapshot of the working tree's tracked and nonignored files and rejected a separate synthetic token fixture. Execution on the GitHub Linux runner remains pending.

### NR-005 Redis-backed prelaunch rate limits

- Updated the threat model first. Implemented atomic Redis windows with separate signup and attribution caps, pseudonymized short-lived keys, exact trusted proxy peers, 429 with Retry-After and a fail-closed 503 when quota cannot be verified.
- Configured a digest-pinned Redis integration service in CI. Local tests against Redis 8.6.1 passed. Two built API instances sharing ACL-restricted Redis and isolated MySQL 8.4 accepted exactly ten of twenty concurrent signups, returned 429 to the rest and wrote ten rows. A Redis outage returned 503 without a write. Health stayed available and Redis restart restored writes.
- Staging still requires forwarding-chain, TLS/ACL, latency, load, failover and monitoring evidence. GitHub service execution remains pending.
