# Verification

NR-005 local prelaunch load evidence is recorded in the [29 December 2026 k6 report](testing/load/2026-12-29-prelaunch-report.md) and [homepage before/after comparison](testing/load/2026-12-29-homepage-optimization.md). Production-equivalent staging load, browser network performance and checkout capacity remain open.

Run `pnpm build`, `pnpm typecheck` and `pnpm test`. Vitest covers public validation and campaign-source normalization. MySQL 8 integration, Supertest, Testcontainers, Playwright visual and accessibility tests, k6 load tests, ZAP and Trivy release checks are tracked under NR-001, NR-002 and NR-005. See the development log for observed results.

Observed locally on Node.js 24.22.2: builds and strict type checks passed, three Vitest contracts passed, and Chrome loaded the built App Router site with an artist deep link. An isolated MySQL 8.4 smoke run applied the migration and verified health, Swagger JSON, consent validation and concurrent duplicate suppression. The database smoke is not yet automated in CI.

ESLint and Prettier checks were run locally. The dependency audit reported no known vulnerabilities after applying and verifying the scoped Prisma configuration overrides.

NR-007 verified two prerendered Next.js builds. The indexable build emitted the canonical URL, Open Graph image, WebSite JSON-LD and non-empty sitemap. The review build emitted `noindex, nofollow` and an empty sitemap. Strict type checks, lint and current Vitest contracts passed.
