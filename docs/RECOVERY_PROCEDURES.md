# Recovery procedures

NR-004 and NR-005 operational design. Approval and drills are pending.

1. Record incident time, affected dependency and last trustworthy checkpoint. Pause affected checkout, refund and admission mutations when their authoritative prerequisites cannot be checked. Keep safe status and support paths available within resource budgets.
2. Drain requests and worker leases on shutdown with a deadline. Resume from MySQL state, not queue presence. Reclaim expired leases, reconcile provider attempts recorded as unknown, and replay durable inbox/outbox commands under business idempotency keys.
3. If restoring, fence earlier writers, restore encrypted backup and available logs to an isolated database and validate migrations, checksums and invariants. Hold public writes, job dispatch and scanning during replay and reconciliation.
4. Compare recovered data with provider inquiries and statements across the entire potential loss window. Verify inventory reservations and admission records with the event operator. Create exceptions for irrecoverable or conflicting facts. Resume in a controlled sequence after Finance, Operations and Engineering sign off.
5. Monitor backlog age, unknown payment count, expired hold drift, duplicate provider effects, dead-letter depth, deadlocks, lock latency, pool pressure, replica or backup lag, and invariant violations. Alert on any violated inventory invariant or unmatched financial effect. Set processing-age and escalation thresholds with operations before launch.

Use expand/contract migrations and compatibility tests across mixed app versions. Test shutdown and rollback against in-flight operations. Define RPO/RTO with the organizer and infrastructure owner. Proposed review targets are a 5-minute database RPO and 60-minute service RTO, measured separately from the time required to reconcile external financial effects. Do not publish them as guarantees before restore and failover drills demonstrate them.
