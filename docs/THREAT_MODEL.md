# Threat model

NR-003, NR-004 and NR-005. Initial design review. Update before each security-sensitive implementation, after material changes and after incidents. Classify risk by likelihood and impact. High risks include plausible unauthorized access, operational interruption or financial loss. Critical risks include systemic fraud, data compromise or loss of booking integrity. The risks below are design priorities and remain open pending evidence.

## Assets and trust boundaries

- Public browser → edge → Next.js → private API → MySQL. Prelaunch writes contact, consent and campaign counts. Future authenticated writes include customer orders, organizer actions and staff scans. Browser inputs and public attribution remain untrusted.
- Private API and workers → Redis, MySQL, notification provider and hosted payment gateway. Gateway notifications cross a public inbound boundary. Provider outages and retries must preserve data and financial integrity.
- Buyer → ticket delivery channel → authorized event scanner → admission API. QR tokens are bearer secrets. Staff identity, event scope and ticket state are separate checks.
- Developer and CI → build artifact → deployment → production services. Secret store, backup storage, audit sink and telemetry each require scoped access. Keep production data and credentials out of CI and sandbox.

## Risk register

| Surface and failure | Risk | Required control and evidence | Owner |
| --- | --- | --- | --- |
| Public signups and attribution abuse, privacy exposure | High | Strict contracts, rate limits, consent and retention, restricted exports. Verify logs, duplicate submissions and abuse limits. Existing parameterized writes, body limit and deduplication reduce the surface. Redis throttling is implemented locally. Proxy trust, load tuning and privacy controls remain open. | NR-005 |
| Web bridge and proxy injection, redirect abuse, request framing, cross-origin requests | High | Review trusted markup and browser DOM sinks, CSP and headers, proxy framing and limits, fixed outbound origins and production debug exposure. Check edge and origin from staging. | NR-002, NR-005 |
| Account takeover, fixation, session theft, resource ID substitution and role escalation | Critical | MFA, rate limits, safe recovery and rotation, immediate revocation, CSRF controls and per-resource policies. Verify cross-user and cross-event denial. | NR-003 |
| Inventory monopolization, promo abuse, concurrent checkout and expiry | Critical | Server pricing, atomic locks and constraints, scoped limits, expiry and reconciliation. Prove stock and discount invariants with concurrent tests. | NR-004 |
| Forged or replayed notifications, duplicate charges and refunds, late payment | Critical | Official verification, authoritative amount/currency and reference checks, persistent idempotency, state transitions and reconciliation. Prove failed and repeated deliveries preserve money and inventory. | NR-004 |
| Stolen or reused QR codes and scan privilege abuse | High | Opaque tokens, hash storage, ownership and event policy, revocation, atomic admission and auditable staff access. Verify one admission under parallel scans. | NR-004 |
| Secret exposure, compromised dependency, telemetry leakage, backup loss, denial of service | Critical | Locked dependencies, security checks, secrets isolation, redaction, least privilege, alerting, recovery tests and edge controls. | NR-005 |

Before closing a risk, record implementation, tests, residual risk and a reviewer. Confirm internet-facing routes, payment provider and callback semantics, data processors, and operations ownership as the design evolves.

## NR-005 prelaunch implementation review

- Anonymous browser writes cross the public edge into the contact and attribution tables. Require JSON, reject unknown fields and reject browser requests marked cross-site. Preserve same-origin requests and non-browser integrations. Browser metadata is an extra signal and does not authenticate callers or stop scripted abuse. Distributed throttling now runs in the API. Edge capacity and verification of deployed limits remain staging risks.
- Access logs can copy raw URLs and headers into telemetry. Log a matched route template, method, generated request ID, response status and duration. Exclude query strings, request and response payloads, and headers. Return generic messages for unexpected failures. Verify responses and log output with synthetic markers.
- API responses can be retained by shared caches or leak URL information via referrers. Apply no-store and no-referrer at the API, preserve Helmet and confirm header propagation through Next.js and the edge. Validate timeout and size limits independently at the edge.
- API documentation exposes the contract outside production. Verify its production routes are absent. CI must scan the tracked checkout for committed secrets without printing findings that might contain credentials. Current-tree scanning leaves history and external secret stores outside its coverage.

## NR-005 distributed prelaunch throttling design review

- Signup floods can grow contact records and attribution floods can distort reporting. Apply an atomic, expiring Redis counter by route and client IP before reading JSON or writing to MySQL. Keep separate limits for alerts and attribution. Count eligible JSON attempts even when body validation later fails. Test cross-instance contention, window expiry, distinct clients and route isolation.
- The API must derive identity from the socket unless explicitly configured to trust exact proxy addresses. A directly connected, untrusted client cannot choose its identity using forwarding headers. The production edge must overwrite client-supplied forwarding headers, private ingress must prevent proxy bypass, and each hop used for client attribution must be verified in staging.
- IP addresses can identify people. Use a shared environment-specific HMAC key to pseudonymize Redis counter keys. Store no raw IP, contact, body or forwarding data in Redis or logs. Short TTLs bound retention. Shared NATs may cause false positives. Address rotation, botnets, boundary bursts and high-cardinality traffic still require edge controls, capacity testing and review of usability thresholds.
- Redis adds an availability and integrity dependency. Bound client command time and queues. If Redis cannot confirm quota, return a retryable 503 from protected routes without writing to MySQL. Keep health probes independent. Require private Redis, scoped ACLs, suitable eviction policy and monitored 429/503 rates. Verify recovery and replica behavior during stage failover.

## NR-004 transactional integrity design review

- Distinguish a booking reference from authorization. Require scoped buyer ownership or a verified recovery grant, bind mutations to that subject, and prevent reference enumeration and token disclosure. Provider notifications, worker leases and scanner authorization are separate trust boundaries.
- A lost response can conceal a committed reservation or an external charge. Reuse the original scoped operation and attempt references. Retain durable webhook receipts and outbox intent, and reconcile unknown provider results before allowing another financial operation.
- Misordered release and settlement can assign the same entitlement twice. Serialize both against authoritative rows and evaluate expiry using MySQL time after acquiring locks. Route money received without assignable inventory to auditable exception handling.
- A restored database can predate provider effects or accepted admissions. Isolate a restored stack and fence writes and consumers until the provider, inventory and admission cutoffs reconcile. Require an operational approval gate before resuming.
- Worker replay, claims, and manual corrections can duplicate external effects. Fence leases, use durable business keys, reconcile provider results, and audit each privileged resolution. Inventory and ledger adjustments require explicit authorization and evidence. Production risks remain open.
