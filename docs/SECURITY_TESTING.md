# Security testing and release evidence

NR-005. Track the ASVS version and requirement IDs, test environment, artifact revision, reviewer, results, open findings and retests for each release. Record unavailable controls and evidence as pending. Run payment security and load checks only in an authorized sandbox or controlled simulation with synthetic data.

| Scope | Required verification |
| --- | --- |
| Web, API and infrastructure | Check malformed and oversized inputs, unsafe rendering, proxy and redirect configuration, unrestricted outbound access, CORS, CSRF, cache controls, TLS, CSP, public source maps and debug exposure. Verify request and connection limits, edge protections and restrictive service networking. |
| Identity and access | Verify recovery, enumeration resistance, throttling, MFA, cookie flags, session fixation protection, rotation and revocation. Check unauthenticated, wrong-role, cross-account and cross-event access on each protected endpoint. |
| Booking and offers | Simulate simultaneous reservations, repeated submissions, expiry racing with payment and promotion misuse. Assert capacity, quantity, discount and booking-state invariants from persisted data. Exercise bot defenses and measure effects on legitimate buyers. |
| Payments and refunds | Assert client totals and browser callbacks cannot confirm payment. Cover invalid signatures and mismatched merchant, order, amount or currency using test fixtures. Exercise duplicate and reordered events, delayed settlement, retry ambiguity, chargebacks, refund authorization and pending-to-confirmed recovery. Assert one financial effect and one issuance. |
| Ticket admission | Verify buyer and staff scope, wrong event, unpaid, revoked and invalid tickets, duplicated QR codes and concurrent redemption. Assert a single successful admission and a usable audit trail. |
| Operations | Verify alert delivery, redaction and access boundaries, rollout rollback and encrypted restore. Reconcile restored state with gateway settlement and scan history before reopening. |

## Pipeline gates

- CI checks locked installation, build, lint, formatting, types, tests and high/critical dependency advisories. Require the verification, dependency audit and secret scan jobs in repository settings before relying on merge enforcement. ESLint checks API code for direct use of unsafe Prisma raw-query methods. Trivy checks the current checkout for secrets and fails without printing findings. Git history and external secret stores require separate checks.
- Pending under NR-005. Expand static security analysis and automated regressions. Add staging dynamic checks, infrastructure and applicable container scanning, and continuous advisory alerts. Validate the scanners and record scope. Keep privileged staging or release credentials away from untrusted pull requests.
- The deployment workflow must require successful checks for the release artifact, reviewed findings, staging security and integrity evidence, recovery evidence, and owner approval. Independent assessment and penetration-test remediation are required before payment and ticketing launch. Record the approver and block release on missing mandatory evidence.

Existing local prelaunch evidence is listed in [Testing](TESTING.md). Staging security checks, payment verification, concurrency and admission tests, infrastructure scanning and independent assessment remain pending.

### NR-005 verification scope

- Local HTTP regressions use the real NestJS/Fastify stack with persistence stubbed. They exercise headers, JSON validation, cross-site write denial, production Swagger exclusion and generic failures. They run in the existing CI test job.
- Staging must verify Next.js and edge header propagation, CSP compatibility with the legacy web bridge, TLS/HSTS, proxy trust, timeout and connection behavior, Redis throttling under deployment topology and load, bot and DDoS protections, redacted operational diagnostics, alerting, recovery and release enforcement.
- Gateway confirmation is required for signature and callback semantics, server-side verification, refund and reconciliation behavior, and PCI scope. Use authorized sandbox or controlled simulations for payment and ticketing regression and load scenarios. Independent assessment remains a launch gate.
- Local Trivy v0.77.0 verification passed on the repository snapshot and returned the configured failure code for a synthetic token fixture. The GitHub runner and required-check enforcement remain unverified.

### NR-005 Redis rate limits

To run the Redis integration tests locally, provision isolated Redis and run `TEST_RATE_LIMIT_REDIS_URL=redis://127.0.0.1:36379/0 pnpm test` using its actual port. The tests use random HMAC keys and expiring counters. Without the environment variable, the live Redis cases are skipped. CI configures a digest-pinned Redis service and exports the test URL through Turbo.

Locally on Redis 8.6.1, tests covered atomic cross-client quotas, route and IP isolation, expiry, closed client behavior and trusted proxy handling at the HTTP boundary. A separate smoke test ran two built API replicas against ACL-restricted Redis and isolated MySQL 8.4. Twenty concurrent signups with varying untrusted forwarding headers produced ten successes, ten 429s and ten rows. Stopping Redis produced a 503 with `Retry-After`, preserved the row count and kept health reachable. Restarting Redis restored signup without restarting either API.

The GitHub runner service and the [staging gate](DEPLOYMENT.md#nr-005-rate-limit-staging-gate) are pending.
