# Development activity

## 2026-12-29

- NR-001 replaced the Python/SQLite implementation with the approved Node.js LTS and MySQL architecture. Added `apps/web`, `apps/api`, the Prisma migration, pnpm lockfile and Turbo task configuration. The root prototype remains the design reference.
- Preserved closed ticket sales. Prelaunch endpoints validate consent and campaign source, deduplicate signups and record attribution atomically. Organizer reporting and export will return behind the approved JWT/RBAC flow under NR-003.
- Added review templates, CI definitions and project documentation. See [Testing](TESTING.md) and [Tasks](TASKS.md) for evidence and outstanding work.
- NR-001 verification on Node.js 24.22.2 passed for both workspace builds and strict type checks. Three Vitest contract tests passed. The built Next.js site opened in headless Chrome and displayed the selected artist with production ticket sales closed.
- An isolated local MySQL 8.4 instance accepted the versioned migration. The Fastify API returned health and OpenAPI responses, rejected signup without consent and client-supplied order events, and stored one signup and one attribution count across concurrent duplicates.
- NR-006 added application linting, formatting and a Husky/lint-staged hook. Remaining React tooling follows the component migration in NR-002.
- Dependency audit initially flagged two high-severity transitive advisories in Prisma's config tooling. Scoped pnpm overrides keep the existing Prisma connector and select patched deepmerge-ts and Effect versions. The audit, build, strict type checks and Vitest passed after the lockfile update.
