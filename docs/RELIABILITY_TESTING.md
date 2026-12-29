# Reliability testing

NR-004 and NR-005. Evidence is scoped to the features and environment exercised.

## Acceptance

Require zero oversales, duplicate tickets, duplicate unauthorized financial effects, invalid transitions and unreconciled discrepancies without explicit exceptions in the tested window. Quantify workload, repetitions, fault injection point, expected durations, incident detection and recovery times. Set peak and endurance targets from the organizer forecast. Use production-equivalent MySQL and provider sandbox or controlled financial simulation. Unit tests are insufficient for lock, transaction and recovery claims.

| Stage | Required checks | Status |
| --- | --- | --- |
| Isolated MySQL proof | Final ticket contention, concurrent allocations, rollback on client disconnect, double scan prevention. | See below. |
| Booking hold schema and repository | Real MySQL, concurrent final-ticket attempts, scoped duplicate replay, conflicting reuse, database-configured expiry and concurrent release. | Passed for the internal single-pool repository. Public routes and scheduled execution are pending. |
| Production schema and API | Property-based sequences, concurrent seats/pools/quotas, idempotency, deadlocks, cancellation and expiry races, immutable history, ownership checks. | Pending implementation. |
| Provider sandbox | Capture/refund unknown outcomes, browser closure, late and duplicate events, mismatched totals, surplus payments, reconciliation after outages. | Pending provider and sandbox. |
| Worker/fault drills | Kill at effect and commit boundaries, lease recovery, retries, notification failure, Redis loss, network partitions. | Pending implementation and staging. |
| Peak and endurance | Stress, spikes, long runs and hot rows with reservation, payment, scans and expiry running concurrently. Verify complete financial and inventory reconciliation after each run. | Pending staging. |
| Disaster recovery | Point-in-time restore, external-effect replay and controlled resumption. Measure RTO/RPO and review with owners. | Pending environment and drills. |

Run the isolated SQL proof locally with `python3 docs/testing/booking/mysql-inventory-proof.py`. It provisions a temporary MySQL 8.4 Homebrew instance over a Unix socket, uses synthetic fixtures and never connects to the application database. This proves selected database primitives. The actual booking API, payment integration and operational recovery remain separate acceptance gates.

## 29 December 2026 local evidence

- MySQL 8.4.11 accepted both versioned migrations on a fresh loopback instance.
- The repository integration test sent 24 concurrent requests for one ticket. One request persisted a hold and 23 returned unavailable. Inventory reconciled to one held and zero available.
- Twelve parallel matching requests returned the same hold ID. A changed quantity using the same key was rejected. The hold deadline was exactly 15 minutes after creation. Eight parallel expiry calls released it once, a replay returned the expired hold, and a new request could reserve the released units.
- The standalone SQL proof separately observed 1 winner from 32 final-ticket requests, 9 units held from a 10-unit pool under 16 concurrent three-ticket requests, rollback on client disconnect before commit and 1 accepted conditional redemption from 16 concurrent updates. The last result is a SQL proof, not an implemented scanner.
- Vitest reported 15 passed and 2 existing Redis integration tests skipped without a Redis test URL. To run the booking tests again, migrate a fresh loopback database named `naada_booking_test` and set `BOOKING_TEST_DATABASE_URL` for `pnpm --filter @naada/api test`.
