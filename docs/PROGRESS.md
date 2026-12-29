# Progress

NR-002 added a CSS-only concert intro with the Sinhala wordmark. Local Chrome verified the intro on desktop and mobile, its automatic exit, and that reduced-motion mode skips it.

NR-004 added an internal MySQL single-pool hold repository with persistent request replay, 15-minute database-timed holds and concurrency-safe expiry release. It passed the local integration tests in [Reliability testing](RELIABILITY_TESTING.md). Commercial Bank merchant onboarding, approved inventory/prices, ownership, payment and public ticketing remain open.

NR-002 and NR-005 externalized eight homepage images with pixel-equivalent, immutable assets. Gzip HTML fell from 3.97 MB to 316 KB. The repeated mixed workload at 50 visits/s for one minute completed without failures or drops. See the [before/after report](testing/load/2026-12-29-homepage-optimization.md) for higher-rate limits and the staging gate.

NR-005 local k6 testing found homepage timeouts at 20 requests/s during a sustained run and widespread failures at 50 visits/s in the mixed workload. Direct API and MySQL accepted all started requests at the 2,400 events/s test target with 18 dropped k6 iterations. The [load report](testing/load/2026-12-29-prelaunch-report.md) records the homepage payload, API and database results and staging gaps.

NR-002 footer visibility passed first-scroll checks in local Chrome at desktop and mobile viewport sizes. The organizer copyright and linked developer credit are present in the local homepage HTML. The native React migration remains pending.

NR-001 introduced the approved workspace, web bridge, API and migration. Verification and launch gates are recorded in [Testing](TESTING.md). No deployment has been authorized.

- MySQL 8.4 migration and REST smoke passed against an isolated database.
- The approved UI loaded from the built Next.js app. Headless Chrome verified the artist deep link and closed ticket sales.
- Organizer exports require NR-003. Full native React component migration and production controls remain in the backlog.

NR-007 added search and share metadata, crawl controls, a homepage sitemap and WebSite structured data. Indexing requires the approved HTTPS origin and explicit build opt-in. NR-008 tracks confirmed event details and publication.

NR-008 now has the confirmed date and venue in the site and public-build structured data. Show time, production-domain approval and Search Console publication remain pending.

NR-005 security requirements, initial threat model, payment and admission acceptance, audit logging and incident response are documented. CI defines a dedicated high/critical dependency audit job. Repository check enforcement, staging verification, remaining scanners and independent assessment are pending.

NR-005 is in progress. The prelaunch API now enforces strict JSON contracts, rejects cross-site browser writes, limits request receipt and socket inactivity, and restricts caching and request logs. HTTP regressions run in CI, ESLint flags the unsafe Prisma raw-query methods, and CI defines a Trivy checkout secret scan. Build, types, formatting, lint, 10 tests and isolated MySQL smoke passed locally. Staging proxy and Redis controls, monitoring, gateway confirmation, and production release evidence remain open.

NR-005 Redis-backed prelaunch limits passed local integration and a two-replica MySQL/Redis smoke test, including outage and recovery. Staging still needs trusted-ingress verification, protected Redis provisioning, tuning for shared networks, failover, alerts and load verification.
